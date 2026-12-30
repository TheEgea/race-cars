"""Final test of the champion on tracks it has never seen, in float64.

    python evaluate.py

Writes results/test.json (the test tracks and the result on each one) and
results/reference.json (step-by-step traces used by check_js.py).
"""
import argparse
import base64
import json

import numpy as np
import torch

import sim
import tracks
from train import SEED_TEST, CHECK_STEPS

# name -> (seed offset, how many, generator families)
GROUPS = {"unseen": (0, 300, ["waves", "blobs"]),     # new tracks, same generators as training
          "novel": (1, 200, ["points"])}              # a generator never used in training


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="results")
    a = ap.parse_args()
    dev = "cuda" if torch.cuda.is_available() else "cpu"
    with open(f"{a.out}/run.json") as f:
        run = json.load(f)
    champ = np.frombuffer(base64.b64decode(run["champion"]), "<f4").astype(np.float64)
    theta = torch.tensor(champ, device=dev)

    out, reference = {}, {"traces": []}
    for name, (offset, count, families) in GROUPS.items():
        items = tracks.batch(SEED_TEST + offset, count, families)
        circ = sim.Tracks(items, dev, torch.float64)
        progress, lap, _ = sim.run(circ, theta.expand(count, -1), torch.arange(count, device=dev), CHECK_STEPS)
        lap, progress = lap.cpu().tolist(), progress.cpu().tolist()
        done = [x for x in lap if x >= 0]
        seconds = float(np.mean(done) + 1) * sim.DT if done else None
        print(f"{name}: {len(done)}/{count} laps completed ({len(done) / count:.1%}), mean lap {seconds}")
        out[name] = {"count": count, "completed": len(done), "mean_seconds": seconds, "tracks": [
            {"w": t["w"], "lap": l, "progress": round(p, 4), "family": t["family"],
             "c": base64.b64encode((t["c"] * 32).astype("<i2").tobytes()).decode()}
            for t, l, p in zip(items, lap, progress)]}

        cpu = sim.Tracks(items[:10], "cpu", torch.float64)
        _, l10, frames = sim.run(cpu, theta.cpu().expand(10, -1), torch.arange(10), CHECK_STEPS, trace=True)
        for k in range(10):
            end = int(l10[k]) + 1 if l10[k] >= 0 else 60      # crashed cars: first 2 seconds
            reference["traces"].append({"group": name, "index": k, "steps": frames[:end, k].tolist()})

    with open(f"{a.out}/test.json", "w") as f:
        json.dump(out, f, separators=(",", ":"))
    with open(f"{a.out}/reference.json", "w") as f:
        json.dump(reference, f, separators=(",", ":"))


if __name__ == "__main__":
    main()
