"""Random track generator. A track is a closed centre line plus a half width.

The walls are the centre line shifted sideways; web/sim.js repeats that formula.
"""
import numpy as np

WIDTH, HEIGHT = 1000.0, 700.0
SPACING = 10.0          # separación aproximada entre puntos de la línea central
MARGIN = 12.0


def resample(p, spacing=SPACING):
    q = np.vstack([p, p[:1]])
    d = np.hypot(*np.diff(q, axis=0).T)
    s = np.concatenate([[0], np.cumsum(d)])
    n = max(8, int(round(s[-1] / spacing)))
    u = np.arange(n) * s[-1] / n
    return np.stack([np.interp(u, s, q[:, 0]), np.interp(u, s, q[:, 1])], 1)


def smooth(p, passes):
    for _ in range(passes):
        p = 0.25 * np.roll(p, 1, 0) + 0.5 * p + 0.25 * np.roll(p, -1, 0)
    return p


def min_radius(p, k=3):
    a, b, c = np.roll(p, k, 0), p, np.roll(p, -k, 0)
    ab = np.hypot(*(b - a).T)
    bc = np.hypot(*(c - b).T)
    ca = np.hypot(*(a - c).T)
    u, v = b - a, c - a
    area2 = np.abs(u[:, 0] * v[:, 1] - u[:, 1] * v[:, 0])
    return float(np.min(ab * bc * ca / np.maximum(2 * area2, 1e-9)))


def is_valid(p, w):
    """No bend tighter than the road width, and no two stretches overlapping."""
    if min_radius(p) < 1.15 * w:
        return False
    if p.min() < w + 2 or (p[:, 0].max() > WIDTH - w - 2) or (p[:, 1].max() > HEIGHT - w - 2):
        return False
    n = len(p)
    d = np.hypot(p[:, None, 0] - p[None, :, 0], p[:, None, 1] - p[None, :, 1])
    i = np.arange(n)
    c = np.abs(i[:, None] - i[None, :])
    far = np.minimum(c, n - c) * SPACING > 3.6 * w
    return not np.any(d[far] < 2 * w + 8)


def fit(p, w, rng):
    """Stretch the shape to fill the canvas."""
    m = w + MARGIN
    lo, hi = p.min(0), p.max(0)
    scale = (np.array([WIDTH, HEIGHT]) - 2 * m) / (hi - lo)
    scale = np.minimum(scale, scale.min() * 1.4) * rng.uniform(0.85, 1.0)
    q = (p - (lo + hi) / 2) * scale
    return q + [WIDTH / 2, HEIGHT / 2]


def _waves(rng):
    """A circle deformed by random waves."""
    t = np.linspace(0, 2 * np.pi, 400, endpoint=False)
    r = np.ones_like(t)
    for k in range(2, 8):
        r += rng.uniform(0, 0.55 / k) * np.cos(k * t + rng.uniform(0, 2 * np.pi))
    r = np.maximum(r, 0.25)
    return np.stack([r * np.cos(t) * 1.4, r * np.sin(t)], 1), 4


def _blobs(rng):
    """Outline of a blob of grid cells: gives hairpins, chicanes and notches."""
    nx, ny = 5, 4
    while True:
        cells = {(int(rng.integers(nx)), int(rng.integers(ny)))}
        target = int(rng.integers(5, 13))
        for _ in range(200):
            if len(cells) >= target:
                break
            items = sorted(cells)
            x, y = items[rng.integers(len(items))]
            dx, dy = [(1, 0), (-1, 0), (0, 1), (0, -1)][rng.integers(4)]
            if 0 <= x + dx < nx and 0 <= y + dy < ny:
                cells.add((x + dx, y + dy))
        edge = {}
        pinch = False
        for x, y in cells:
            for neighbour, a, b in (((x, y - 1), (x, y), (x + 1, y)), ((x + 1, y), (x + 1, y), (x + 1, y + 1)),
                                 ((x, y + 1), (x + 1, y + 1), (x, y + 1)), ((x - 1, y), (x, y + 1), (x, y))):
                if neighbour not in cells:
                    pinch |= a in edge          # two cells touching only at a corner
                    edge[a] = b
        if pinch:
            continue
        start = min(edge)
        path = [start]
        while edge[path[-1]] != start:
            path.append(edge[path[-1]])
        if len(path) != len(edge):            # the blob has a hole
            continue
        p = np.array(path, float) * [190, 165]
        p += rng.uniform(-28, 28, p.shape)
        return p, int(rng.integers(12, 40))


def _points(rng):
    """Family used ONLY in the test: scattered points joined by splines."""
    pts = rng.uniform([0, 0], [1000, 700], (int(rng.integers(12, 24)), 2))
    pts = sorted(map(tuple, pts))

    def half_hull(items):
        h = []
        for p in items:
            while len(h) > 1 and ((h[-1][0] - h[-2][0]) * (p[1] - h[-2][1])
                                  - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0])) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]

    hull = np.array(half_hull(pts) + half_hull(pts[::-1]))
    q = []
    for i in range(len(hull)):
        a, b = hull[i], hull[(i + 1) % len(hull)]
        d = b - a
        normal = np.array([-d[1], d[0]])
        q += [a, (a + b) / 2 + normal * rng.uniform(-0.15, 0.45)]
    q = np.array(q)
    n = len(q)
    t = np.linspace(0, 1, 30, endpoint=False)[:, None]
    curve = []
    for i in range(n):
        p0, p1, p2, p3 = (q[(i + k - 1) % n] for k in range(4))
        curve.append(0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2
                            + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return np.vstack(curve), 6


FAMILIES = {"waves": _waves, "blobs": _blobs, "points": _points}


def generate(rng, family):
    while True:
        raw, passes = FAMILIES[family](rng)
        w = float(np.round(rng.uniform(22, 36), 2))
        p = resample(fit(raw, w, rng))
        p = smooth(p, passes)
        for _ in range(12):
            p = resample(p)
            if min_radius(p) >= 1.15 * w:
                break
            p = smooth(p, 6)
        if not 110 <= len(p) <= 500 or not is_valid(p, w):
            continue
        if rng.random() < 0.5:                   # drive it the other way round
            p = p[::-1]
        p = np.roll(p, -int(rng.integers(len(p))), 0)
        return {"c": np.round(p * 32) / 32, "w": w, "family": family}


def batch(seed, count, families):
    rng = np.random.default_rng(seed)
    return [generate(rng, families[i % len(families)]) for i in range(count)]


def walls(c, w):
    t = np.roll(c, -1, 0) - np.roll(c, 1, 0)
    t = t / np.sqrt(t[:, 0] ** 2 + t[:, 1] ** 2)[:, None]
    normal = np.stack([-t[:, 1], t[:, 0]], 1)
    return c + w * normal, c - w * normal
