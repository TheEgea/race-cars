// Live evolution in the browser. Runs inside a Web Worker (needs SIM, from sim.js).
const EVO = (() => {
  const MAX_STEPS = 1500, PATIENCE = 15;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const gauss = rand => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());

  // A random closed circuit: a circle deformed by waves.
  function randomTrack(rand = Math.random) {
    for (;;) {
      const w = 24 + Math.floor(rand() * 10), waves = [];
      for (let k = 2; k < 7; k++) waves.push([k, rand() * 0.6 / k, rand() * 2 * Math.PI]);
      const flip = rand() < 0.5 ? -1 : 1;
      let pts = Array.from({ length: 300 }, (_, i) => {
        const a = flip * i / 300 * 2 * Math.PI;
        const r = Math.max(0.3, waves.reduce((s, [k, amp, ph]) => s + amp * Math.cos(k * a + ph), 1));
        return [r * Math.cos(a), r * Math.sin(a)];
      });
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const m = w + 14;
      pts = pts.map(([x, y]) => [m + (x - x0) / (x1 - x0) * (1000 - 2 * m), m + (y - y0) / (y1 - y0) * (700 - 2 * m)]);
      const track = SIM.fromStroke(pts, w);
      if (track) return track;
    }
  }

  // x, y, heading, speed at every step of one lap: the ghost and the racing line
  function lapPath(track, brain) {
    const car = new SIM.Car(track, brain), path = [];
    while (car.alive && car.t < MAX_STEPS) { car.step(); path.push(car.x, car.y, car.h, car.v); }
    return Float32Array.from(path);
  }

  // A few circuits nobody trains on, to decide which brain to keep.
  let exam = null;
  const examTracks = () => exam || (exam = (r => Array.from({ length: 8 }, () => randomTrack(r)))(rng(424242)));

  // Evolution with recombination: every generation is "parent + noise", and the next parent
  // is the weighted average of the best quarter. Averaging is what keeps the brain general.
  class Population {
    // brain: Float64Array to start from, or null to start from random weights
    constructor({ size, sigma, brain, track, seed, goal = "time" }) {
      this.goal = goal;
      this.clearRecord();
      this.rand = rng(seed);
      this.size = size; this.sigma = sigma; this.track = track;
      this.gen = 0; this.stale = 0;
      this.best = brain ? brain.slice() : null;         // the brain you save or test
      this.bestScore = brain ? this.check(brain).score : -1;
      this.parent = brain ? brain.slice() : Float64Array.from({ length: SIM.NUM_WEIGHTS }, () => 0.3 * gauss(this.rand));
      this.offspring();
      this.spawn();
    }

    // drives one brain round the practice exam
    check(brain) {
      let score = 0, laps = 0;
      for (const track of examTracks()) {
        const car = new SIM.Car(track, brain);
        while (car.alive && car.t < MAX_STEPS) car.step();
        score += this.score(car); laps += car.lap >= 0;
      }
      return { score, laps };
    }

    offspring() {
      this.genomes = Array.from({ length: this.size }, (_, i) =>
        i === 0 ? this.parent.slice() : this.parent.map(v => v + this.sigma * gauss(this.rand)));
      // chasing a time: the record holder keeps racing, so the best lap never gets lost
      if (this.goal === "time" && this.record) this.genomes[1] = this.record.genome.slice();
    }

    clearRecord() { this.record = null; this.first = null; }

    // the brain worth keeping: the fastest on this circuit, or the best all-rounder
    keep() { return this.goal === "time" && this.record ? this.record.genome : this.best; }

    spawn() {
      this.cars = this.genomes.map(g => new SIM.Car(this.track, g));
      this.t = 0;
    }

    // same circuit for everyone; the brains are kept
    setTrack(track) { this.track = track; this.stale = 0; this.clearRecord(); this.spawn(); }

    // Same as train.py: first finish (below 1 if not), then be quick (2 + twice the average speed).
    score(car) {
      if (car.lap < 0) return Math.max(0, Math.min(1, car.final));
      return 2 + 2 * car.track.n * car.track.ds / ((car.lap + 1) * SIM.DT * SIM.VMAX);
    }

    leader() {
      let out = 0, top = -1;
      this.cars.forEach((c, i) => {
        const s = this.score(c) + (c.alive ? 1e-9 : 0);
        if (s > top) { top = s; out = i; }
      });
      return out;
    }

    // one step for every car; returns a summary when the generation is over
    step() {
      let alive = 0;
      for (const c of this.cars) { c.step(); if (c.alive) alive++; }
      this.t++;
      return alive && this.t < MAX_STEPS ? null : this.evolve();
    }

    evolve() {
      const order = this.cars.map((c, i) => [this.score(c), i]).sort((a, b) => b[0] - a[0]);
      const finished = this.cars.filter(c => c.lap >= 0);
      const summary = {
        gen: this.gen,
        progress: Math.max(0, Math.min(1, this.cars[order[0][1]].final)),
        finished: finished.length / this.cars.length,
        lapSteps: finished.length ? Math.min(...finished.map(c => c.lap)) + 1 : null
      };
      const winner = order[0][1];
      if (finished.length) {
        const steps = summary.lapSteps;
        if (this.first === null) this.first = steps;
        if (!this.record || steps < this.record.steps) this.record = { steps, genome: this.genomes[winner].slice(), path: lapPath(this.track, this.genomes[winner]) };
      }
      const top = order.slice(0, Math.max(2, Math.round(order.length / 4)));
      const raw = top.map((_, r) => Math.log(top.length + 0.5) - Math.log(r + 1));
      const total = raw.reduce((a, b) => a + b, 0);
      const parent = new Float64Array(SIM.NUM_WEIGHTS);
      top.forEach(([, i], r) => this.genomes[i].forEach((v, j) => parent[j] += raw[r] / total * v));
      this.parent = parent;
      const result = this.check(parent);
      if (result.score > this.bestScore) { this.bestScore = result.score; this.best = parent.slice(); }
      summary.exam = result.laps / examTracks().length;
      this.gen++; this.stale++;
      this.offspring();
      this.spawn();
      return summary;
    }
  }

  // The loop that drives a Population and reports to the page through `post`.
  function engine(post) {
    let pop = null, running = false, speed = 1, sentRecord = null, owed = 0, last = 0, lastPost = 0, trackSent = null, events = [], timer = null;
    const now = () => performance.now();

    function report() {
      const lead = pop.leader(), car = pop.cars[lead];
      const cars = new Float32Array(pop.cars.length * 7);
      pop.cars.forEach((c, i) => cars.set([c.x, c.y, c.h, c.alive ? 0 : c.lap >= 0 ? 2 : 1, c.v, c.gas, c.steer], i * 7));
      const msg = {
        type: "frame", gen: pop.gen, t: pop.t, size: pop.cars.length,
        alive: pop.cars.filter(c => c.alive).length, finished: pop.cars.filter(c => c.lap >= 0).length,
        lead, cars, events,
        car: { x: car.x, y: car.y, h: car.h, v: car.v, final: car.final, lap: car.lap, alive: car.alive, crashed: car.crashed, dist: car.dist, acts: car.acts },
        brain: pop.genomes[lead].slice(), best: pop.keep() && pop.keep().slice()
      };
      if (trackSent !== pop.track) { trackSent = pop.track; msg.track = { c: pop.track.c, w: pop.track.w }; }
      if (sentRecord !== pop.record) {
        sentRecord = pop.record;
        msg.record = pop.record && { steps: pop.record.steps, first: pop.first, path: pop.record.path };
      }
      events = [];
      post(msg);
      lastPost = now();
    }

    function tick() {
      timer = null;
      if (!running || !pop) return;
      const start = now(), elapsed = Math.min(0.1, (start - last) / 1000);
      last = start;
      const max = speed === 0;
      owed = max ? Infinity : owed + elapsed * speed / SIM.DT;
      while (owed >= 1 && now() - start < (max ? 60 : 30)) {
        const summary = pop.step();
        owed -= 1;
        if (summary) {
          events.push(summary);
          if (pop.goal === "general" && (summary.finished > 0 || pop.stale >= PATIENCE)) pop.setTrack(randomTrack());
          if (!max) { owed = 0; break; }
        }
      }
      if (!max && owed > 30) owed = 0;          // slow device: do not pile up work
      if (now() - lastPost > (max ? 150 : 30)) report();
      timer = setTimeout(tick, max ? 0 : 12);
    }

    return message => {
      if (message.type === "reset") {
        const t = message.track;
        pop = new Population({ ...message.options, track: SIM.makeTrack(t.c, t.w) });
        trackSent = null; sentRecord = null; events = []; owed = 0;
        report();
      } else if (message.type === "track") {
        pop.setTrack(SIM.makeTrack(message.track.c, message.track.w));
        report();
      } else if (message.type === "params") {
        if (message.sigma !== undefined) pop.sigma = message.sigma;
        if (message.goal !== undefined) pop.goal = message.goal;
        if (message.size !== undefined) {
          pop.size = message.size;                 // takes effect on the next generation
        }
      } else if (message.type === "run") {
        ({ running, speed } = message);
        last = now(); owed = 0;
        if (running && !timer) tick();
        if (!running && pop) report();
      }
    };
  }

  return { rng, randomTrack, lapPath, Population, engine, MAX_STEPS };
})();
