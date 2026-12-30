"""Train the cars with an evolution strategy.

    python train.py

Three groups of tracks that never mix:
  training    move the weights
  validation  only decide which network is the champion
  test        not touched here; evaluate.py uses them once, at the end
"""
import argparse
import base64
import json
import os
import time

import numpy as np
import torch

import sim
import tracks

SEED_TRAIN, SEED_VALID, SEED_TEST = 1000, 2000, 909090
SNAPSHOTS = [0, 3, 6, 9, 12, 14, 16, 18, 20, 25, 40, 100, 300]
STAGES = [12, 18]   # half-trained brains offered as starting points in the page
DEMO = 1          # training track shown in the "evolution" film
CHECK_STEPS = 1500


def pack(t):
    """Weights as base64 float32, so that Python and the browser read the same bits."""
    return base64.b64encode(t.detach().cpu().numpy().astype("<f4").tobytes()).decode()


def fitness(progress, lap, length):
    """First finish, then be quick.

    A car that does not finish scores the fraction of the lap it covered (below 1). A car that does
    scores 2 plus twice its average speed as a fraction of the top speed, so finishing always wins.
    """
    speed = length / ((lap.to(progress.dtype) + 1).clamp(min=1) * sim.DT * sim.VMAX)
    return torch.where(lap >= 0, 2 + 2 * speed, progress.clamp(0, 1))


def exam(circ, theta, steps=CHECK_STEPS):
    """One network against every track, with the official start."""
    n = len(circ.n)
    track = torch.arange(n, device=circ.device)
    return sim.run(circ, theta.expand(n, -1), track, steps)[:2]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="results")
    ap.add_argument("--gens", type=int, default=800)
    ap.add_argument("--population", type=int, default=1024)
    ap.add_argument("--per-gen", type=int, default=24, help="tracks per generation")
    ap.add_argument("--bank", type=int, default=3000)
    ap.add_argument("--steps", type=int, default=1000)
    ap.add_argument("--sigma", type=float, default=0.12)
    ap.add_argument("--lr", type=float, default=0.06)
    ap.add_argument("--seed", type=int, default=7)
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    torch.manual_seed(a.seed)
    rng = np.random.default_rng(a.seed)

    t0 = time.time()
    bank = tracks.batch(SEED_TRAIN, a.bank, ["waves", "blobs", "blobs"])
    valid = tracks.batch(SEED_VALID, 200, ["waves", "blobs"])
    print(f"tracks generated in {time.time() - t0:.0f} s", flush=True)
    c_bank = sim.Tracks(bank, dev, torch.float32)
    c_valid = sim.Tracks(valid, dev, torch.float32)
    demo = sim.Tracks(bank[DEMO:DEMO + 1], dev, torch.float32)

    D = sim.num_weights()
    centre = torch.randn(D, device=dev) * 0.3
    m1 = torch.zeros(D, device=dev)
    m2 = torch.zeros(D, device=dev)
    half = a.population // 2
    snapshots, history, stages = [], [], []
    best = -1.0
    lengths = c_bank.n * c_bank.ds
    valid_lengths = c_valid.n * c_valid.ds

    for gen in range(a.gens + 1):
        frac = gen / a.gens
        sigma = a.sigma * (0.25 ** frac)
        lr = a.lr * (0.15 ** frac)
        eps = torch.randn(half, D, device=dev)
        pop = torch.cat([centre + sigma * eps, centre - sigma * eps])

        chosen = torch.tensor(rng.choice(len(bank), a.per_gen, replace=False), device=dev)
        track = chosen.repeat(a.population)
        # Same start noise for the whole population, so the comparison is fair.
        noise = torch.rand(a.per_gen, 3, device=dev).repeat(a.population, 1)
        theta = pop.repeat_interleave(a.per_gen, 0)
        progress, lap, _ = sim.run(c_bank, theta, track, a.steps, noise=noise)
        fit = fitness(progress, lap, lengths[track]).reshape(a.population, a.per_gen).mean(1)

        if gen in STAGES:
            stages.append({"gen": gen, "weights": pack(centre)})

        if gen in SNAPSHOTS or gen == a.gens:
            # 40 real cars of this generation, on the film track.
            sample = pop[torch.linspace(0, a.population - 1, 40).long().to(dev)]
            _, l, _ = sim.run(demo, sample, torch.zeros(40, dtype=torch.long, device=dev), CHECK_STEPS)
            snapshots.append({"gen": gen, "n": 40, "weights": pack(sample)})
            print(f"  snapshot gen {gen}: {int((l >= 0).sum())}/40 finish the film track", flush=True)

        if gen % 10 == 0 or gen == a.gens:
            av, l = exam(c_valid, centre)
            rate = float((l >= 0).float().mean())
            score = float(fitness(av, l, valid_lengths).mean())
            seconds = float((l[l >= 0].float() + 1).mean()) * sim.DT if rate else None
            history.append({"gen": gen, "validation": rate, "score": score, "seconds": seconds})
            if score > best:          # a failed lap costs far more than any time gained
                best = score
                champion, best_gen, best_rate, best_seconds = centre.clone(), gen, rate, seconds
            print(f"gen {gen:4d}  fitness {fit.mean():.3f}/{fit.max():.3f}  validation laps {rate:.1%}"
                  f"  mean lap {seconds}  ({time.time() - t0:.0f} s)", flush=True)
        if gen == a.gens:
            break

        # Move the weights towards the variations that ranked best (rank, not raw score).
        rank = fit.argsort().argsort().float() / (a.population - 1) - 0.5
        grad = ((rank[:half] - rank[half:]) @ eps) / (half * sigma)
        grad -= 0.002 * centre
        m1 = 0.9 * m1 + 0.1 * grad
        m2 = 0.99 * m2 + 0.01 * grad * grad
        t = gen + 1
        centre = centre + lr * (m1 / (1 - 0.9 ** t)) / ((m2 / (1 - 0.99 ** t)).sqrt() + 1e-8)

    name = torch.cuda.get_device_name(0) if dev == "cuda" else "CPU"
    with open(f"{a.out}/run.json", "w") as f:
        json.dump({"args": vars(a), "layers": sim.LAYERS, "best_gen": best_gen, "validation": best_rate, "validation_seconds": best_seconds,
                   "champion": pack(champion), "history": history, "snapshots": snapshots, "stages": stages,
                   "demo": {"c": bank[DEMO]["c"].tolist(), "w": bank[DEMO]["w"]},
                   "seconds": time.time() - t0, "device": name}, f)
    print("done")


if __name__ == "__main__":
    main()
