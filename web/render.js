// Everything that is painted on the track canvas: circuit, cars, trails, tyre marks, ghost,
// camera, clock and record banner. It only looks at the simulation, it never changes it.
function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  const W = 1000, H = 700, SCALE = Math.max(innerWidth, innerHeight) < 1000 ? 1.5 : 2;   // lighter on phones
  const layer = () => {
    const c = document.createElement("canvas");
    c.width = W * SCALE; c.height = H * SCALE;
    const g = c.getContext("2d");
    g.scale(SCALE, SCALE);
    return [c, g];
  };
  const [road, rg] = layer(), [marks, mg] = layer();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let colours = {}, track = null, trails = [], stopped = [], particles = [], banner = null, lastClock = 0;
  const camera = { x: W / 2, y: H / 2, z: 1 };

  const speedColour = (v, gas) => gas < -0.15 && v > 20 ? "#ff3b47" : `hsl(${Math.round(215 - 185 * v / SIM.VMAX)} 90% 52%)`;

  function outline(g, pts, close = true) {
    g.beginPath();
    pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    if (close) g.closePath();
  }

  // ---------- the circuit, painted once per track ----------
  function paintRoad() {
    rg.clearRect(0, 0, W, H);
    rg.fillStyle = colours.grass; rg.fillRect(0, 0, W, H);
    const rand = EVO.rng(7);
    rg.fillStyle = colours.speck;
    for (let i = 0; i < 2600; i++) rg.fillRect(rand() * W, rand() * H, 2.2, 2.2);
    if (!track) return;
    const { c, L, R, w, n } = track;
    rg.lineJoin = rg.lineCap = "round";
    outline(rg, c);
    rg.strokeStyle = colours.runoff; rg.lineWidth = 2 * w + 20; rg.stroke();
    rg.strokeStyle = colours.edge; rg.lineWidth = 2 * w + 5; rg.stroke();
    rg.strokeStyle = colours.road; rg.lineWidth = 2 * w; rg.stroke();
    rg.setLineDash([10, 14]); rg.strokeStyle = colours.centre; rg.lineWidth = 2; rg.stroke(); rg.setLineDash([]);

    // kerbs: red and white blocks along the inside of the bends (both sides if sharp)
    const turn = i => {
      const a = c[(i - 3 + n) % n], b = c[i], d = c[(i + 3) % n];
      const u = [b[0] - a[0], b[1] - a[1]], v = [d[0] - b[0], d[1] - b[1]];
      return Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1]);
    };
    rg.lineCap = "butt"; rg.lineWidth = 6;
    for (let i = 0; i < n; i++) {
      const bend = turn(i);
      if (Math.abs(bend) < 0.3) continue;
      const sides = Math.abs(bend) > 0.75 ? [L, R] : [bend > 0 ? L : R];
      for (const wall of sides) {
        outline(rg, [wall[i], wall[(i + 1) % n]], false);
        rg.strokeStyle = i % 2 ? "#e23b3b" : "#f7f4ea"; rg.stroke();
      }
    }
    // start: chequered line, two posts, grid boxes and a direction arrow
    const [a, b] = [c[0], c[1]];
    rg.save(); rg.translate(a[0], a[1]); rg.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
    const side = 2 * w / 10;
    for (let k = 0; k < 10; k++) for (let m = 0; m < 3; m++) {
      rg.fillStyle = (k + m) % 2 ? "#15181d" : "#f7f4ea";
      rg.fillRect(-9 + m * 6, -w + k * side, 6, side);
    }
    for (const y of [-w - 7, w + 7]) {
      rg.fillStyle = colours.accent; rg.beginPath(); rg.arc(0, y, 6, 0, 7); rg.fill();
      rg.strokeStyle = "#f7f4ea"; rg.lineWidth = 2; rg.stroke();
    }
    rg.strokeStyle = colours.centre; rg.lineWidth = 2;
    for (const [x, y] of [[-24, -9], [-42, 9]]) { rg.beginPath(); rg.moveTo(x - 8, y - 7); rg.lineTo(x, y - 7); rg.lineTo(x, y + 7); rg.lineTo(x - 8, y + 7); rg.stroke(); }
    rg.fillStyle = colours.accent;
    rg.beginPath(); rg.moveTo(36, 0); rg.lineTo(22, -8); rg.lineTo(22, 8); rg.fill();
    rg.restore();
  }

  const reset = () => { mg.clearRect(0, 0, W, H); trails = []; stopped = []; };

  // ---------- effects ----------
  function skid(car, prev) {
    const slip = Math.abs(car.steer) * Math.min(car.v / 30, 520 / Math.max(car.v, 1)) * car.v / 520;
    if (car.v < 160 || (slip < 0.8 && car.gas > -0.5)) return;
    const nx = -Math.sin(car.h) * 4, ny = Math.cos(car.h) * 4;
    mg.strokeStyle = colours.skid; mg.lineWidth = 2.4;
    mg.beginPath();
    for (const k of [-1, 1]) { mg.moveTo(prev.x + k * nx, prev.y + k * ny); mg.lineTo(car.x + k * nx, car.y + k * ny); }
    mg.stroke();
  }
  function crash(car) {
    mg.strokeStyle = colours.skid; mg.lineWidth = 2;
    mg.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = car.h + k * 1.05;
      mg.moveTo(car.x + 3 * Math.cos(a), car.y + 3 * Math.sin(a));
      mg.lineTo(car.x + (8 + 3 * (k % 2)) * Math.cos(a), car.y + (8 + 3 * (k % 2)) * Math.sin(a));
    }
    mg.stroke();
    if (!calm && particles.length < 120) for (let k = 0; k < 4; k++)
      particles.push({ x: car.x, y: car.y, vx: Math.random() * 120 - 60, vy: Math.random() * 120 - 60, life: .5, colour: "#ffb03a", size: 3 });
  }

  // follows every car from one frame to the next
  function track_(cars, lead) {
    cars.forEach((car, i) => {
      const trail = trails[i] || (trails[i] = []), prev = trail[trail.length - 1];
      if (prev && Math.hypot(car.x - prev.x, car.y - prev.y) > 90) { trail.length = 0; stopped[i] = false; }
      else if (prev && car.state === 0 && (i === lead || i % 7 === 0)) skid(car, prev);   // a few cars are enough
      if (car.state === 1 && !stopped[i]) { stopped[i] = true; if (trail.length) crash(car); }
      if (car.state === 0) stopped[i] = false;
      const last = trail[trail.length - 1];
      if (!last || Math.hypot(car.x - last.x, car.y - last.y) > 3) trail.push({ x: car.x, y: car.y, v: car.v, gas: car.gas });
      else if (car.state !== 0) trail.shift();
      while (trail.length > (i === lead ? 70 : 10)) trail.shift();
    });
    trails.length = cars.length;
  }

  function drawTrail(trail, strong) {
    ctx.lineCap = "round";
    for (let k = 1; k < trail.length; k++) {
      const a = trail[k - 1], b = trail[k];
      ctx.globalAlpha = (k / trail.length) * (strong ? .95 : .3);
      ctx.strokeStyle = speedColour(b.v, b.gas); ctx.lineWidth = strong ? 5 : 2.5;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawCar(car, body, { alpha = 1, leader = false, ghost = false } = {}) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(car.x, car.y);
    if (car.state === 1) {
      ctx.strokeStyle = body; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(5, 5); ctx.moveTo(5, -5); ctx.lineTo(-5, 5); ctx.stroke();
      ctx.restore(); return;
    }
    if (leader) {
      ctx.fillStyle = colours.accent; ctx.globalAlpha = .22; ctx.beginPath(); ctx.arc(0, 0, 19, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.scale(1.2, 1.2);
    }
    ctx.rotate(car.h);
    if (leader) {
      ctx.fillStyle = "rgba(255,230,140,.22)";
      ctx.beginPath(); ctx.moveTo(9, -3); ctx.lineTo(46, -14); ctx.lineTo(46, 14); ctx.lineTo(9, 3); ctx.fill();
    }
    if (!ghost) {
      ctx.fillStyle = "#15181d";                       // wheels
      for (const [x, y] of [[-7, -8], [-7, 5], [4, -7], [4, 4]]) ctx.fillRect(x, y, 5, 3);
    }
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(11, -2); ctx.lineTo(11, 2); ctx.lineTo(2, 5); ctx.lineTo(-9, 6); ctx.lineTo(-9, -6); ctx.lineTo(2, -5); ctx.closePath(); ctx.fill();
    if (ghost) { ctx.strokeStyle = colours.ink; ctx.lineWidth = 1.5; ctx.stroke(); }
    else {
      ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.fillRect(-2, -2.5, 4, 5);
      if (car.gas < -0.15) { ctx.fillStyle = "#ff3b47"; ctx.fillRect(-12, -6, 3, 4); ctx.fillRect(-12, 2, 3, 4); }
    }
    ctx.restore();
  }

  function drawSensors(car) {
    ctx.strokeStyle = ctx.fillStyle = colours.cool; ctx.lineWidth = 1.2; ctx.globalAlpha = .55;
    SIM.ANGLES.forEach((a, r) => {
      const x = car.x + car.dist[r] * Math.cos(car.h + a), y = car.y + car.dist[r] * Math.sin(car.h + a);
      ctx.beginPath(); ctx.moveTo(car.x, car.y); ctx.lineTo(x, y); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  const clock = seconds => `${Math.floor(seconds / 60)}:${(seconds % 60).toFixed(2).padStart(5, "0")}`;

  function hud(info) {
    const k = Math.min(1.6, Math.max(1, 620 / (canvas.clientWidth || W))), big = 32 * k, small = 16 * k;
    ctx.font = `600 ${small}px ui-monospace, Menlo, Consolas, monospace`;
    const lines = info.lines || [];
    ctx.font = `700 ${big}px ui-monospace, Menlo, Consolas, monospace`;
    let width = ctx.measureText(clock(info.time)).width;
    ctx.font = `600 ${small}px ui-monospace, Menlo, Consolas, monospace`;
    for (const l of lines) width = Math.max(width, ctx.measureText(l.text).width);
    ctx.fillStyle = "rgba(14,18,24,.66)";
    ctx.beginPath(); ctx.roundRect(10, 10, width + 24 * k, big + 14 * k + lines.length * small * 1.35, 10); ctx.fill();
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillStyle = "#fff"; ctx.font = `700 ${big}px ui-monospace, Menlo, Consolas, monospace`;
    ctx.fillText(clock(info.time), 10 + 12 * k, 10 + 8 * k);
    ctx.font = `600 ${small}px ui-monospace, Menlo, Consolas, monospace`;
    lines.forEach((l, i) => { ctx.fillStyle = l.good ? "#5ee08f" : "#c8d0dc"; ctx.fillText(l.text, 10 + 12 * k, 10 + 8 * k + big + 2 + i * small * 1.35); });
    ctx.textBaseline = "alphabetic";
  }

  function miniMap(cars, lead) {
    const s = .2, x = W - W * s - 10, y = 10;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "rgba(14,18,24,.72)"; ctx.fillRect(0, 0, W * s, H * s);
    ctx.scale(s, s);
    outline(ctx, track.c); ctx.strokeStyle = "#8a94a6"; ctx.lineWidth = 2 * track.w; ctx.lineJoin = "round"; ctx.stroke();
    for (let i = 0; i < cars.length; i++) {
      ctx.fillStyle = i === lead ? colours.accent : "#fff";
      ctx.beginPath(); ctx.arc(cars[i].x, cars[i].y, i === lead ? 26 : 9, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  return {
    clock,
    setColours(c) { colours = c; paintRoad(); },
    setTrack(t) { if (t !== track) { track = t; reset(); paintRoad(); particles = []; banner = null; } },
    // tyre marks fade from one generation to the next
    newRound() {
      mg.save(); mg.globalCompositeOperation = "destination-out"; mg.fillStyle = "rgba(0,0,0,.45)"; mg.fillRect(0, 0, W, H); mg.restore();
      trails = []; stopped = [];
    },
    reset,
    celebrate(text) {
      banner = { text, life: 2.2 };
      if (calm || !track) return;
      const [x, y] = track.c[0];
      for (let k = 0; k < 40; k++) particles.push({ x, y, vx: Math.random() * 220 - 110, vy: Math.random() * 220 - 150,
        life: .8 + Math.random() * .6, colour: `hsl(${Math.random() * 360} 85% 60%)`, size: 4 });
    },
    busy: () => particles.length > 0 || banner !== null,

    // view: {cars, lead, sensors, ghost: {path, step} | null, line: path | null, follow, info, stroke}
    draw(view) {
      const now = performance.now(), dt = Math.min(.05, (now - lastClock) / 1000);
      lastClock = now;
      const cars = view.cars || [], lead = view.lead || 0, hero = cars[lead];
      track_(cars, lead);

      const follow = view.follow && hero && track;
      const goal = follow ? { x: hero.x, y: hero.y, z: 2.3 } : { x: W / 2, y: H / 2, z: 1 };
      for (const k of ["x", "y", "z"]) camera[k] += (goal[k] - camera[k]) * (calm ? 1 : .14);
      const z = camera.z;
      const cx = Math.max(W / 2 / z, Math.min(W - W / 2 / z, camera.x)), cy = Math.max(H / 2 / z, Math.min(H - H / 2 / z, camera.y));

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.setTransform(z, 0, 0, z, W / 2 - cx * z, H / 2 - cy * z);
      ctx.drawImage(road, 0, 0, W, H);
      ctx.drawImage(marks, 0, 0, W, H);

      if (view.line) {                                  // racing line of the record lap, coloured by speed
        const p = view.line;
        ctx.globalAlpha = .5; ctx.lineWidth = 2.5; ctx.lineCap = "butt";
        for (let k = 4; k < p.length; k += 4) {
          ctx.strokeStyle = speedColour(p[k + 3], p[k + 3] < p[k - 1] - 3 ? -1 : 0);
          ctx.beginPath(); ctx.moveTo(p[k - 4], p[k - 3]); ctx.lineTo(p[k], p[k + 1]); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      if (view.stroke) { outline(ctx, view.stroke, false); ctx.strokeStyle = colours.accent; ctx.lineWidth = 4; ctx.lineJoin = "round"; ctx.stroke(); }

      for (let i = 0; i < cars.length; i++) if (i !== lead && cars[i].state === 0) drawTrail(trails[i], false);
      for (let i = 0; i < cars.length; i++) if (i !== lead && cars[i].state !== 2) drawCar(cars[i], colours.car, { alpha: cars[i].state === 1 ? .18 : cars.length > 1 ? .62 : 1 });
      if (view.ghost && view.ghost.path) {
        const p = view.ghost.path, k = 4 * Math.max(0, Math.min(p.length / 4 - 1, view.ghost.step));
        drawCar({ x: p[k], y: p[k + 1], h: p[k + 2], state: 0 }, "rgba(255,255,255,.55)", { alpha: .8, ghost: true });
      }
      if (hero) {
        drawTrail(trails[lead], true);
        if (view.sensors && hero.state === 0) drawSensors({ ...hero, dist: view.sensors });
        drawCar(hero, colours.accent, { leader: true });
      }
      particles = particles.filter(p => (p.life -= dt) > 0);
      for (const p of particles) {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt;
        ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.colour; ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (follow) miniMap(cars, lead);
      if (view.info) hud(view.info);
      if (banner) {
        banner.life -= dt;
        const k = Math.min(2, Math.max(1, 620 / (canvas.clientWidth || W)));
        ctx.globalAlpha = Math.max(0, Math.min(1, banner.life * 2));
        ctx.font = `800 ${28 * k}px system-ui, sans-serif`; ctx.textAlign = "center";
        const width = ctx.measureText(banner.text).width + 40;
        ctx.fillStyle = colours.accent; ctx.beginPath(); ctx.roundRect((W - width) / 2, H - 70 * k, width, 46 * k, 12); ctx.fill();
        ctx.fillStyle = colours.accentInk; ctx.fillText(banner.text, W / 2, H - 70 * k + 33 * k);
        ctx.globalAlpha = 1; ctx.textAlign = "left";
        if (banner.life <= 0) banner = null;
      }
    }
  };
}
