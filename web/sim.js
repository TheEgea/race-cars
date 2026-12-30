// The same physics, sensors and network as sim.py, one car at a time.
const SIM = (() => {
  const ANGLES = [-90, -60, -35, -15, 0, 15, 35, 60, 90].map(a => a * Math.PI / 180);
  const RANGE = 220, DT = 1 / 30, VMAX = 260, ACCEL = 220, BRAKE = 420, DRAG = 0.25;
  const MAX_CURVATURE = 1 / 30, GRIP = 520, CAR_RADIUS = 7, BEHIND = 20, AHEAD = 36;
  const LAYERS = [ANGLES.length + 1, 16, 16, 2];
  const NUM_WEIGHTS = LAYERS.slice(1).reduce((s, b, i) => s + LAYERS[i] * b + b, 0);

  function bytes(b64) {
    const bin = atob(b64), out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out.buffer;
  }
  const weights = b64 => Float64Array.from(new Float32Array(bytes(b64)));
  const points = b64 => {                       // int16 pairs, 1/32 of a unit
    const a = new Int16Array(bytes(b64)), p = [];
    for (let i = 0; i < a.length; i += 2) p.push([a[i] / 32, a[i + 1] / 32]);
    return p;
  };

  // flat weights -> list of {W, b, inputs, outputs}
  function unpack(theta) {
    const params = [];
    let i = 0;
    for (let l = 0; l + 1 < LAYERS.length; l++) {
      const a = LAYERS[l], b = LAYERS[l + 1];
      const W = theta.subarray(i, i += a * b);
      const bias = theta.subarray(i, i += b);
      params.push({ W, b: bias, inputs: a, outputs: b });
    }
    return params;
  }

  // Same forward as sim.py: tanh on every layer except the last one.
  function forward(params, X) {
    const acts = [X];
    let z;
    for (const { W, b, inputs, outputs } of params) {
      const prev = acts[acts.length - 1];
      z = new Float64Array(outputs);
      for (let j = 0; j < outputs; j++) {
        let s = b[j];
        for (let i = 0; i < inputs; i++) s += prev[i] * W[i * outputs + j];
        z[j] = s;
      }
      acts.push(z.map(Math.tanh));
    }
    acts[acts.length - 1] = z;
    return acts;
  }

  // centre line + half width -> walls (same formula as tracks.walls)
  function makeTrack(c, w) {
    const n = c.length, L = [], R = [];
    let total = 0;
    for (let i = 0; i < n; i++) {
      const next = c[(i + 1) % n], prev = c[(i - 1 + n) % n];
      let tx = next[0] - prev[0], ty = next[1] - prev[1];
      const len = Math.sqrt(tx * tx + ty * ty) || 1;
      tx /= len; ty /= len;
      L.push([c[i][0] - w * ty, c[i][1] + w * tx]);
      R.push([c[i][0] + w * ty, c[i][1] - w * tx]);
      const dx = next[0] - c[i][0], dy = next[1] - c[i][1];
      total += Math.sqrt(dx * dx + dy * dy);
    }
    return { c, w, n, L, R, ds: total / n };
  }

  const mod = (a, n) => ((a % n) + n) % n;

  class Car {
    constructor(track, theta) {
      this.track = track;
      this.params = unpack(theta);
      const [p0, p1] = [track.c[0], track.c[1]];
      this.x = p0[0]; this.y = p0[1];
      this.h = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
      this.v = 0; this.i = 0; this.sPrev = 0;
      this.progress = 0; this.mark = 0; this.final = 0;
      this.t = 0; this.lap = -1; this.alive = true; this.crashed = false;
      this.dist = new Float64Array(ANGLES.length).fill(RANGE);
      this.steer = 0; this.gas = 0; this.acts = null;
    }

    sense() {
      const { L, R, n } = this.track, { x, y, h, i } = this;
      for (let r = 0; r < ANGLES.length; r++) {
        const dx = Math.cos(h + ANGLES[r]), dy = Math.sin(h + ANGLES[r]);
        let best = RANGE;
        for (const wall of [L, R]) {
          for (let k = -BEHIND; k <= AHEAD; k++) {
            const j = mod(i + k, n), A = wall[j], B = wall[(j + 1) % n];
            const ex = B[0] - A[0], ey = B[1] - A[1], qx = A[0] - x, qy = A[1] - y;
            const den = dx * ey - dy * ex;
            if (den === 0) continue;
            const t = (qx * ey - qy * ex) / den, u = (qx * dy - qy * dx) / den;
            if (t >= 0 && u >= 0 && u <= 1 && t < best) best = t;
          }
        }
        this.dist[r] = best;
      }
    }

    // `force` keeps simulating a car that already stopped (only used to compare traces)
    step(force = false) {
      if (!this.alive && !force) return;
      const { c, n, ds, w } = this.track;
      // 1. sensors, 2. network
      this.sense();
      const input = new Float64Array(ANGLES.length + 1);
      for (let r = 0; r < ANGLES.length; r++) input[r] = this.dist[r] / RANGE;
      input[ANGLES.length] = this.v / VMAX;
      this.acts = forward(this.params, input);
      const z = this.acts[this.acts.length - 1];
      const steer = this.steer = Math.tanh(z[0]), gas = this.gas = Math.tanh(z[1]);
      // 3. physics
      const thrust = gas >= 0 ? gas * ACCEL : gas * BRAKE;
      const v = this.v = Math.min(VMAX, Math.max(0, this.v + DT * (thrust - DRAG * this.v)));
      const rate = Math.min(v * MAX_CURVATURE, GRIP / Math.max(v, 1));
      this.h = this.h + DT * steer * rate;
      this.x += (DT * v) * Math.cos(this.h);
      this.y += (DT * v) * Math.sin(this.h);
      // 4. closest centre-line segment
      let best = Infinity, bestI = 0, bestF = 0;
      for (let k = -3; k <= 5; k++) {
        const j = mod(this.i + k, n), a = c[j], b = c[(j + 1) % n];
        const abx = b[0] - a[0], aby = b[1] - a[1], apx = this.x - a[0], apy = this.y - a[1];
        const f = Math.min(1, Math.max(0, (apx * abx + apy * aby) / (abx * abx + aby * aby)));
        const ux = apx - f * abx, uy = apy - f * aby, d2 = ux * ux + uy * uy;
        if (d2 < best) { best = d2; bestI = j; bestF = f; }
      }
      this.i = bestI;
      const s = (bestI + bestF) * ds, length = n * ds;
      let delta = s - this.sPrev;
      if (delta > length / 2) delta -= length;
      if (delta < -length / 2) delta += length;
      this.progress += delta;
      this.sPrev = s;
      // 5. crashed, finished or stuck
      const lim = w - CAR_RADIUS;
      const crash = best > lim * lim;
      if (this.alive) {
        const done = this.progress >= length && !crash;
        this.final = this.progress / length;
        if (done) this.lap = this.t;
        if (crash) this.crashed = true;
        this.alive = !crash && !done && this.progress > -60;
      }
      if (this.t % 90 === 89) {
        this.alive = this.alive && this.progress >= this.mark + 30;
        this.mark = this.progress;
      }
      this.t++;
    }
  }

  // ---- turning a hand-drawn stroke into a track ----
  function resample(p, spacing = 10) {
    const q = [...p, p[0]], s = [0];
    for (let i = 1; i < q.length; i++) s.push(s[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
    const total = s[s.length - 1], n = Math.max(8, Math.round(total / spacing)), out = [];
    for (let k = 0, j = 0; k < n; k++) {
      const u = k * total / n;
      while (s[j + 1] < u) j++;
      const f = (u - s[j]) / ((s[j + 1] - s[j]) || 1);
      out.push([q[j][0] + f * (q[j + 1][0] - q[j][0]), q[j][1] + f * (q[j + 1][1] - q[j][1])]);
    }
    return out;
  }
  const smooth = (p, times) => {
    for (let t = 0; t < times; t++) {
      const n = p.length;
      p = p.map((q, i) => [0, 1].map(d => 0.25 * p[(i - 1 + n) % n][d] + 0.5 * q[d] + 0.25 * p[(i + 1) % n][d]));
    }
    return p;
  };
  function minRadius(p, k = 3) {
    const n = p.length;
    let out = Infinity;
    for (let i = 0; i < n; i++) {
      const a = p[(i - k + n) % n], b = p[i], c = p[(i + k) % n];
      const area2 = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
      const prod = Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.hypot(c[0] - b[0], c[1] - b[1]) * Math.hypot(a[0] - c[0], a[1] - c[1]);
      out = Math.min(out, prod / Math.max(2 * area2, 1e-9));
    }
    return out;
  }
  // Returns a track, or null if the stroke is too small to be a circuit.
  function fromStroke(stroke, w) {
    if (stroke.length < 8) return null;
    let length = 0;
    for (let i = 1; i < stroke.length; i++) length += Math.hypot(stroke[i][0] - stroke[i - 1][0], stroke[i][1] - stroke[i - 1][1]);
    if (length < 500) return null;
    let p = smooth(resample(stroke), 6);
    for (let k = 0; k < 80; k++) {
      p = resample(p);
      if (p.length < 40) return null;
      if (minRadius(p) >= 1.15 * w) break;
      p = smooth(p, 6);
    }
    if (minRadius(p) < 1.15 * w) return null;
    return makeTrack(p, w);
  }

  return { ANGLES, RANGE, DT, VMAX, LAYERS, NUM_WEIGHTS, weights, points, unpack, forward, makeTrack, fromStroke, Car };
})();
