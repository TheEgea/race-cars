"""Physics, sensors and network, batched: thousands of cars at once.

web/sim.js does exactly the same arithmetic, one car at a time. If you change
something here, change it there and run check_js.py again.
"""
import math

import numpy as np
import torch

from tracks import walls

ANGLES = [-90, -60, -35, -15, 0, 15, 35, 60, 90]    # sensor directions, degrees
RANGE = 220.0
DT = 1.0 / 30
VMAX = 260.0
ACCEL = 220.0
BRAKE = 420.0
DRAG = 0.25
MAX_CURVATURE = 1.0 / 30     # 1 / tightest turning radius
GRIP = 520.0                 # max lateral acceleration: the faster, the wider the turn
CAR_RADIUS = 7.0
BEHIND, AHEAD = 20, 36       # wall segments each car looks at
LAYERS = [len(ANGLES) + 1, 16, 16, 2]


def num_weights(layers=LAYERS):
    return sum(a * b + b for a, b in zip(layers, layers[1:]))


def unpack(theta, layers=LAYERS):
    """(N, weights) -> list of (W, b) per layer, one network per row."""
    params, i = [], 0
    for a, b in zip(layers, layers[1:]):
        W = theta[:, i:i + a * b].reshape(-1, a, b)
        i += a * b
        bias = theta[:, i:i + b].reshape(-1, 1, b)
        i += b
        params.append((W, bias))
    return params


def forward(params, X):
    """Plain multilayer perceptron: tanh on every layer except the last one."""
    acts = [X]
    for W, b in params:
        z = acts[-1] @ W + b
        a = torch.tanh(z)
        acts.append(a)
    acts[-1] = z
    return acts


class Tracks:
    """Several tracks stored in padded tensors of the same length."""

    def __init__(self, items, device, dtype):
        m = max(len(t["c"]) for t in items)
        C = np.zeros((len(items), m, 2))
        L, R = C.copy(), C.copy()
        for k, t in enumerate(items):
            n = len(t["c"])
            C[k, :n] = t["c"]
            L[k, :n], R[k, :n] = walls(t["c"], t["w"])
        tensor = lambda x: torch.tensor(x, device=device, dtype=dtype)
        self.C, self.L, self.R = tensor(C), tensor(L), tensor(R)
        self.n = torch.tensor([len(t["c"]) for t in items], device=device)
        self.w = tensor([t["w"] for t in items])
        ds = []
        for t in items:
            d = np.roll(t["c"], -1, 0) - t["c"]
            ds.append(float(np.sum(np.sqrt(d[:, 0] ** 2 + d[:, 1] ** 2)) / len(d)))
        self.ds = tensor(ds)
        self.device, self.dtype = device, dtype


@torch.no_grad()
def run(tracks, theta, track, steps, noise=None, trace=False):
    """One car per row of `theta` (its network) and of `track` (its circuit).

    Returns (progress in laps, step at which the lap was completed or -1, trace).
    """
    dev, dtype = tracks.device, tracks.dtype
    N = len(track)
    ang = torch.tensor([a * math.pi / 180 for a in ANGLES], device=dev, dtype=dtype)
    n = tracks.n[track]
    w = tracks.w[track]
    ds = tracks.ds[track]
    length = n * ds

    # Start: at point 0, facing point 1, standing still. With `noise`, anywhere.
    if noise is None:
        i = torch.zeros(N, dtype=torch.long, device=dev)
    else:
        i = (noise[:, 0] * n).long() % n
    p0 = tracks.C[track, i]
    tg = tracks.C[track, (i + 1) % n] - p0
    h = torch.atan2(tg[:, 1], tg[:, 0])
    pos = p0.clone()
    if noise is not None:
        normal = torch.stack([-torch.sin(h), torch.cos(h)], 1)
        pos = pos + normal * ((noise[:, 1] - 0.5) * 0.6 * w)[:, None]
        h = h + (noise[:, 2] - 0.5) * 0.4
    v = torch.zeros(N, device=dev, dtype=dtype)
    s_prev = i * ds
    progress = torch.zeros(N, device=dev, dtype=dtype)
    mark = progress.clone()
    final = progress.clone()
    lap = torch.full((N,), -1, dtype=torch.long, device=dev)

    ids = torch.arange(N, device=dev)
    params = unpack(theta)
    window = torch.arange(-BEHIND, AHEAD + 1, device=dev)
    near = torch.arange(-3, 6, device=dev)
    frames = []
    alive = torch.ones(N, dtype=torch.bool, device=dev)

    for step in range(steps):
        # 1. Sensors: distance to the closest wall in each direction.
        j = (i[:, None] + window) % n[:, None]
        j2 = (j + 1) % n[:, None]
        t = track[:, None]
        A = torch.cat([tracks.L[t, j], tracks.R[t, j]], 1)
        e = torch.cat([tracks.L[t, j2], tracks.R[t, j2]], 1) - A
        q = A - pos[:, None, :]
        dirx = torch.cos(h[:, None] + ang)[:, :, None]
        diry = torch.sin(h[:, None] + ang)[:, :, None]
        ex, ey = e[:, None, :, 0], e[:, None, :, 1]
        qx, qy = q[:, None, :, 0], q[:, None, :, 1]
        den = dirx * ey - diry * ex
        parallel = den == 0
        den = torch.where(parallel, torch.ones_like(den), den)
        tt = (qx * ey - qy * ex) / den
        u = (qx * diry - qy * dirx) / den
        hit = (~parallel) & (tt >= 0) & (u >= 0) & (u <= 1)
        dist = torch.where(hit, tt, torch.full_like(tt, RANGE)).amin(2).clamp(max=RANGE)

        # 2. The network picks steering and throttle.
        x = torch.cat([dist / RANGE, (v / VMAX)[:, None]], 1)
        action = torch.tanh(forward(params, x[:, None, :])[-1][:, 0, :])
        steer, gas = action[:, 0], action[:, 1]

        # 3. Physics.
        thrust = torch.where(gas >= 0, gas * ACCEL, gas * BRAKE)
        v = (v + DT * (thrust - DRAG * v)).clamp(0, VMAX)
        rate = torch.minimum(v * MAX_CURVATURE, GRIP / v.clamp(min=1.0))
        h = h + DT * steer * rate
        pos = pos + (DT * v)[:, None] * torch.stack([torch.cos(h), torch.sin(h)], 1)

        # 4. Where is it? Closest centre-line segment.
        k = (i[:, None] + near) % n[:, None]
        a0 = tracks.C[t, k]
        ab = tracks.C[t, (k + 1) % n[:, None]] - a0
        ap = pos[:, None, :] - a0
        frac = ((ap * ab).sum(2) / (ab * ab).sum(2)).clamp(0, 1)
        dif = ap - frac[:, :, None] * ab
        d2 = (dif * dif).sum(2)
        m = d2.argmin(1, keepdim=True)
        i = k.gather(1, m)[:, 0]
        s = (i + frac.gather(1, m)[:, 0]) * ds
        delta = s - s_prev
        delta = torch.where(delta > length / 2, delta - length, delta)
        delta = torch.where(delta < -length / 2, delta + length, delta)
        progress = progress + delta
        s_prev = s

        # 5. Crashed? Finished? Stuck?
        lim = w - CAR_RADIUS
        crash = d2.gather(1, m)[:, 0] > lim * lim
        done = alive & (progress >= length) & ~crash
        final[ids[alive]] = (progress / length)[alive]
        lap[ids[done]] = step
        alive = alive & ~crash & ~done & (progress > -60)
        if step % 90 == 89:                       # stopped or spinning on the spot
            alive = alive & (progress >= mark + 30)
            mark = progress.clone()

        if trace:                                 # keep every car so rows stay in order
            frames.append(torch.stack([pos[:, 0], pos[:, 1], h, v], 1).cpu())
            continue
        if step % 15 == 14:                       # drop finished cars from the batch
            keep = alive.nonzero()[:, 0]
            if len(keep) == 0:
                break
            ids, track, n, w, ds, length, i, h, pos, v, s_prev, progress, mark, alive = (
                z[keep] for z in (ids, track, n, w, ds, length, i, h, pos, v, s_prev, progress, mark, alive))
            params = [(W[keep], b[keep]) for W, b in params]

    return final, lap, (torch.stack(frames) if trace else None)
