(() => {
  const TEXT = {
    en: {
      lead: "Each car has a tiny neural network that reads 9 distances to the walls and its speed, and decides how to steer and accelerate. Watch them learn by evolution, right here, and then try them on circuits they have never seen.",
      tabTrain: "1 · Train live", tabNew: "2 · Unseen tracks", tabDraw: "3 · Draw your own", tabStory: "4 · The GPU story",
      speed: "Speed", start: "Start evolving", resume: "Resume", pause: "Pause", restart: "Restart",
      newTrack: "New random circuit", goDraw: "Draw a circuit", goTest: "Test on an unseen circuit",
      driver: "Driver", gpuChamp: "GPU champion", yours: "Your live brain (generation {g})", trainHere: "Train on this circuit",
      random: "Random track", again: "Run again", release: "Release the car", clear: "Clear", example: "Example", width: "Road width", play: "Play the evolution",
      liveChart: "Progress, generation by generation", legBest: "best car (part of a lap)", legFinish: "cars completing the lap", legExam: "practice exam: 8 other circuits",
      setup: "Evolution settings", startFrom: "Start from", fromRandom: "Scratch (random weights)", fromStage: "Half-trained on GPU (generation {g})",
      fromChamp: "GPU champion", fromSaved: "My saved brain", fromFile: "Brain from file",
      popSize: "Cars per generation", mutation: "Mutation size", goal: "Goal", goalTime: "Beat the clock on this circuit", goalGeneral: "Learn to drive any circuit",
      follow: "Follow the leader", trailSlow: "trail: slow", trailFast: "fast", trailBrake: "braking",
      timeChart: "Lap time, generation by generation", legLap: "best lap of the generation", legFirst: "first lap", legChamp: "GPU champion here",
      hudRecord: "record {s}", hudNoLap: "no lap yet", hudFirst: "{d} vs first lap", hudChamp: "GPU champ {s}", newRecord: "New record  {d} s",
      vsFirst: "Since first lap", champTime: "GPU champion", firstTime: "First lap time",
      brain: "Brain", save: "Save here", load: "Load saved", download: "Download file", upload: "Open file",
      saved: "Saved in this browser.", loaded: "Brain loaded. Evolution restarted from it.", nothing: "Nothing saved yet.",
      badFile: "That file is not a brain from this demo.", noStore: "This browser does not allow saving. Use the file.",
      gener: "Generation", examStat: "Saved brain's exam", record: "Circuit record", first: "First lap", firstVal: "gen {g} · {s} s",
      trainIdle: "Press start. Every car has its own network; the ones that get furthest pull the next generation towards them.",
      trainMsg: "The orange car is the leader. Change circuit whenever you like: the brains are kept.",
      trainTurbo: "Turbo: evolving as fast as this device can, drawing only a few frames.",
      chartTitle: "Laps completed on validation tracks, by generation", chartTime: "Mean lap time on those tracks",
      examTitle: "Full test, here in your browser", examRun: "Run the whole test", netTitle: "Inside the leader's head",
      groupUnseen: "New tracks, familiar style", groupNovel: "A style never used in training",
      gen: "Generation", driving: "Still driving", finished: "Completed the lap", furthest: "Best progress",
      track: "Track", time: "Lap time", vel: "Speed now", lap: "Lap progress",
      evoMsg: "GPU training, generation {g}: 40 of its cars on one of the training tracks.",
      evoIdle: "A replay of the big training run: press play to watch 40 cars go from crashing to finishing the lap.",
      running: "The GPU champion never trained on this circuit.",
      done: "Lap completed in {s} s.", crashed: "Crashed after {p}% of the lap.", stuck: "Stopped making progress at {p}% of the lap.",
      drawMsg: "Draw a closed circuit with your mouse or finger, in one stroke. The loop closes by itself; sharp corners get rounded.",
      drawShort: "That stroke is too small to be a circuit. Draw a bigger loop.",
      drawReady: "Track ready. Release the car, or train on it.",
      drawDone: "It completed your circuit in {s} s.", drawOverlap: "Stretches that cross or touch behave like a bridge.",
      examInfo: "GPU champion in Python: {a}/{b} laps, mean {t} s. Before it was trained for speed: {x}/{b}, {y} s.",
      examProgress: "Running… {i}/{n}", examResult: "Browser: {a}/{n} laps completed.", examRef: " Python: {b}/{n}.",
      sensors: "sensors + speed", steer: "steer", gas: "throttle",
      foot: "Everything on this page runs in your browser, with no server. The live evolution is a small evolution strategy: the best quarter of each generation is averaged, and noise is added to get the next one. The GPU champion uses the same 10-16-16-2 network ({w} weights), trained with an evolution strategy that rewards finishing first and speed second: {p} variations per generation, {g} generations, {m} minutes on an {d}. It was picked on validation tracks; the test tracks were only used at the end."
    },
    es: {
      lead: "Cada coche lleva una red neuronal diminuta que lee 9 distancias a las paredes y su velocidad, y decide cuánto girar y acelerar. Míralos aprender por evolución, aquí mismo, y pruébalos después en circuitos que nunca han visto.",
      tabTrain: "1 · Entrena en vivo", tabNew: "2 · Circuitos nuevos", tabDraw: "3 · Dibuja el tuyo", tabStory: "4 · La historia en GPU",
      speed: "Velocidad", start: "Empezar a evolucionar", resume: "Seguir", pause: "Pausa", restart: "Reiniciar",
      newTrack: "Circuito al azar nuevo", goDraw: "Dibujar un circuito", goTest: "Probar en un circuito nunca visto",
      driver: "Conduce", gpuChamp: "Campeón de la GPU", yours: "Tu cerebro en vivo (generación {g})", trainHere: "Entrenar en este circuito",
      random: "Circuito al azar", again: "Repetir", release: "Soltar el coche", clear: "Borrar", example: "Ejemplo", width: "Ancho de pista", play: "Ver la evolución",
      liveChart: "Avance, generación a generación", legBest: "mejor coche (parte de la vuelta)", legFinish: "coches que dan la vuelta", legExam: "examen de práctica: 8 circuitos aparte",
      setup: "Ajustes de la evolución", startFrom: "Empezar desde", fromRandom: "Cero (pesos al azar)", fromStage: "A medio entrenar en GPU (generación {g})",
      fromChamp: "Campeón de la GPU", fromSaved: "Mi cerebro guardado", fromFile: "Cerebro de un fichero",
      popSize: "Coches por generación", mutation: "Tamaño de la mutación", goal: "Objetivo", goalTime: "Batir el crono en este circuito", goalGeneral: "Aprender a conducir cualquier circuito",
      follow: "Seguir al líder", trailSlow: "estela: lento", trailFast: "rápido", trailBrake: "frenando",
      timeChart: "Tiempo de vuelta, generación a generación", legLap: "mejor vuelta de la generación", legFirst: "primera vuelta", legChamp: "campeón GPU aquí",
      hudRecord: "récord {s}", hudNoLap: "aún sin vuelta", hudFirst: "{d} vs primera vuelta", hudChamp: "campeón GPU {s}", newRecord: "Nuevo récord  {d} s",
      vsFirst: "Desde la primera vuelta", champTime: "Campeón de la GPU", firstTime: "Tiempo de la 1.ª vuelta",
      brain: "Cerebro", save: "Guardar aquí", load: "Cargar guardado", download: "Descargar fichero", upload: "Abrir fichero",
      saved: "Guardado en este navegador.", loaded: "Cerebro cargado. La evolución empieza desde él.", nothing: "Aún no hay nada guardado.",
      badFile: "Ese fichero no es un cerebro de esta demo.", noStore: "Este navegador no deja guardar. Usa el fichero.",
      gener: "Generación", examStat: "Examen del cerebro", record: "Récord del circuito", first: "Primera vuelta", firstVal: "gen {g} · {s} s",
      trainIdle: "Pulsa empezar. Cada coche tiene su propia red; los que llegan más lejos tiran de la siguiente generación hacia ellos.",
      trainMsg: "El coche naranja va en cabeza. Cambia de circuito cuando quieras: los cerebros se conservan.",
      trainTurbo: "Turbo: evoluciona tan rápido como pueda este equipo, dibujando solo algunos fotogramas.",
      chartTitle: "Vueltas completadas en validación, por generación", chartTime: "Tiempo medio de vuelta en esos circuitos",
      examTitle: "Examen completo, en tu navegador", examRun: "Hacer todo el examen", netTitle: "Dentro de la cabeza del líder",
      groupUnseen: "Circuitos nuevos, estilo conocido", groupNovel: "Un estilo nunca usado al entrenar",
      gen: "Generación", driving: "Siguen en pista", finished: "Han dado la vuelta", furthest: "Mejor avance",
      track: "Circuito", time: "Tiempo de vuelta", vel: "Velocidad actual", lap: "Vuelta recorrida",
      evoMsg: "Entrenamiento en GPU, generación {g}: 40 de sus coches en un circuito de entrenamiento.",
      evoIdle: "Repetición del entrenamiento grande: pulsa para ver a 40 coches pasar de estrellarse a dar la vuelta.",
      running: "El campeón de la GPU nunca entrenó en este circuito.",
      done: "Vuelta completada en {s} s.", crashed: "Se ha estrellado al {p}% de la vuelta.", stuck: "Ha dejado de avanzar al {p}% de la vuelta.",
      drawMsg: "Dibuja un circuito cerrado con el ratón o el dedo, de un solo trazo. Se cierra solo y las esquinas muy cerradas se redondean.",
      drawShort: "Ese trazo es demasiado pequeño para ser un circuito. Dibuja un bucle más grande.",
      drawReady: "Circuito listo. Suelta el coche o entrena en él.",
      drawDone: "Ha completado tu circuito en {s} s.", drawOverlap: "Los tramos que se cruzan o se tocan funcionan como un puente.",
      examInfo: "Campeón de la GPU en Python: {a}/{b} vueltas, media {t} s. Antes de entrenarlo para ir rápido: {x}/{b}, {y} s.",
      examProgress: "Corriendo… {i}/{n}", examResult: "Navegador: {a}/{n} vueltas completadas.", examRef: " Python: {b}/{n}.",
      sensors: "sensores + velocidad", steer: "giro", gas: "acelerador",
      foot: "Todo en esta página corre en tu navegador, sin servidor. La evolución en vivo es una pequeña estrategia evolutiva: se promedia la mejor cuarta parte de cada generación y se le añade ruido para hacer la siguiente. El campeón de la GPU usa la misma red 10-16-16-2 ({w} pesos), entrenada con una estrategia evolutiva que premia primero terminar y después ir rápido: {p} variaciones por generación, {g} generaciones, {m} minutos en una {d}. Se eligió con circuitos de validación; los del examen solo se usaron al final."
    }
  };

  const $ = id => document.getElementById(id);
  const canvas = $("track"), renderer = createRenderer(canvas);
  const champion = SIM.weights(DATA.champion);
  const demoTrack = SIM.makeTrack(DATA.demo.c, DATA.demo.w);
  const snapshots = DATA.snapshots.map(s => ({ gen: s.gen, all: SIM.weights(s.weights), n: s.n }));
  const hash = new URLSearchParams(location.hash.slice(1));
  const KEY = "unseenTracks.brain";

  const state = {
    tab: hash.get("tab") || "train", lang: hash.get("lang") || "en", theme: hash.get("theme"),
    speed: +(hash.get("speed") || 3),
    snap: Math.min(+(hash.get("snap") || 0), snapshots.length - 1), playing: false, wait: 0,
    group: "unseen", index: +(hash.get("n") || 0),
    cars: [], track: null, stroke: null, drawn: null, driver: "champ", seed: .3, follow: !!hash.get("follow"), ghost: null
  };
  // live evolution (the work happens in a Web Worker, see trainer.js)
  const live = {
    frame: null, track: null, history: [], playing: false, started: false, speed: +(hash.get("live") || 5),
    initial: null, brain: null, fileBrain: null, gen: 0, t: 0, record: null, path: null, firstLap: null, champTime: null,
    goal: hash.get("goal") || "time", first: null, seconds: 0, since: null
  };

  let dirty = true;
  const t = (key, vars = {}) => TEXT[state.lang][key].replace(/\{(\w)\}/g, (_, k) => vars[k]);
  const num = x => x.toLocaleString(state.lang, { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const pct = x => Math.max(0, Math.min(100, Math.floor(x * 100))) + "%";
  const driverBrain = () => state.driver === "live" && live.brain ? live.brain : champion;
  let colours = {};
  function readColours() {
    const s = getComputedStyle(document.documentElement);
    for (const k of ["grass", "road", "edge", "centre", "accent", "accent-ink", "cool", "car", "ink", "muted", "line", "ok", "panel", "speck", "runoff", "skid"])
      colours[k.replace("-ink", "Ink")] = s.getPropertyValue("--" + k).trim();
  }
  function setTheme(name) {
    state.theme = name;
    document.documentElement.dataset.theme = name;
    readColours(); renderer.setColours(colours); drawChart(); drawLive(); drawTimes();
  }

  // ---------- what the canvas shows ----------
  const leader = () => state.cars.reduce((best, c) => !best || c.final > best.final ||
    (c.lap >= 0 && best.lap >= 0 && c.lap < best.lap) ? c : best, null);
  const viewOf = c => ({ x: c.x, y: c.y, h: c.h, v: c.v, gas: c.gas, steer: c.steer, state: c.alive ? 0 : c.lap >= 0 ? 2 : 1 });
  const signed = x => (x > 0 ? "+" : "−") + num(Math.abs(x));
  const lapSeconds = path => path.length / 4 * SIM.DT;

  // the GPU champion's lap on a circuit (null if it does not finish it)
  function champLap(track) {
    const car = new SIM.Car(track, champion), path = [];
    while (car.alive && car.t < EVO.MAX_STEPS) { car.step(); path.push(car.x, car.y, car.h, car.v); }
    return car.lap >= 0 ? Float32Array.from(path) : null;
  }

  function render() {
    const view = { follow: state.follow, cars: [], lead: 0 };
    if (state.tab === "train") {
      renderer.setTrack(live.track);
      const f = live.frame;
      if (f) {
        for (let i = 0; i < f.size; i++) {
          const [x, y, h, s, v, gas, steer] = f.cars.subarray(i * 7, i * 7 + 7);
          view.cars.push({ x, y, h, v, gas, steer, state: s });
        }
        view.lead = f.lead;
        view.sensors = f.car.dist;
      }
      if (live.path) { view.line = live.path; view.ghost = { path: live.path, step: live.t - 1 }; }
      const lines = [{ text: live.record === null ? t("hudNoLap") : t("hudRecord", { s: num(live.record) + " s" }) }];
      if (live.record !== null && live.firstLap > live.record) lines.push({ text: t("hudFirst", { d: signed(live.record - live.firstLap) + " s" }), good: true });
      if (live.champTime) lines.push({ text: t("hudChamp", { s: num(live.champTime) + " s" }) });
      view.info = { time: live.t * SIM.DT, lines };
    } else {
      renderer.setTrack(state.track);
      const hero = state.tab === "story" ? leader() : state.cars[0];
      view.cars = state.cars.map(viewOf);
      view.lead = Math.max(0, state.cars.indexOf(hero));
      if (state.tab !== "story" && hero) {
        view.sensors = hero.dist;
        const lines = [];
        if (state.ghost) {
          view.ghost = { path: state.ghost, step: hero.t - 1 };
          lines.push({ text: t("hudChamp", { s: num(lapSeconds(state.ghost)) + " s" }) });
        }
        view.info = { time: (hero.lap >= 0 ? hero.lap + 1 : hero.t) * SIM.DT, lines };
      }
      if (state.tab === "draw") view.stroke = state.stroke;
    }
    renderer.draw(view);
  }

  // ---------- charts ----------
  function axes(g) {
    g.clearRect(0, 0, 560, 260);
    g.font = "20px system-ui"; g.lineWidth = 1;
    for (const v of [0, .5, 1]) {
      const y = 214 - 190 * v;
      g.strokeStyle = colours.line; g.beginPath(); g.moveTo(60, y); g.lineTo(540, y); g.stroke();
      g.fillStyle = colours.muted; g.textAlign = "right"; g.fillText(v * 100 + "%", 52, y + 7);
    }
  }
  function line(g, points, colour) {
    g.strokeStyle = g.fillStyle = colour; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath();
    points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
    g.stroke();
    if (points.length === 1) { g.beginPath(); g.arc(points[0][0], points[0][1], 5, 0, 7); g.fill(); }
  }
  function drawChart() {
    const g = $("chart").getContext("2d"), h = DATA.history, last = h[h.length - 1].gen;
    const x = gen => 60 + 480 * gen / last, y = v => 214 - 190 * v;
    axes(g);
    g.textAlign = "left"; g.fillText("0", 60, 246);
    g.textAlign = "right"; g.fillText(String(last), 540, 246);
    line(g, h.map(p => [x(p.gen), y(p.validation)]), colours.accent);
    g.strokeStyle = colours.ink; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x(snapshots[state.snap].gen), 14); g.lineTo(x(snapshots[state.snap].gen), 214); g.stroke();
    drawChartTime(x);
  }
  function drawChartTime(x) {
    const g = $("chartTime").getContext("2d");
    // only once most cars finish: before that the average covers a handful of lucky laps
    const h = DATA.history.filter(p => p.seconds && p.validation > .9);
    g.clearRect(0, 0, 560, 260);
    if (!h.length) return;
    const lo = Math.floor(Math.min(...h.map(p => p.seconds)) * 2) / 2, hi = Math.ceil(Math.max(...h.map(p => p.seconds)) * 2) / 2;
    const y = v => 214 - 190 * (v - lo) / (hi - lo || 1);
    g.font = "20px system-ui"; g.lineWidth = 1;
    for (const v of [lo, hi]) {
      g.strokeStyle = colours.line; g.beginPath(); g.moveTo(60, y(v)); g.lineTo(540, y(v)); g.stroke();
      g.fillStyle = colours.muted; g.textAlign = "right"; g.fillText(v + " s", 54, y(v) + 7);
    }
    g.textAlign = "left"; g.fillText("0", 60, 246);
    g.textAlign = "right"; g.fillText(String(DATA.history[DATA.history.length - 1].gen), 540, 246);
    line(g, h.map(p => [x(p.gen), y(p.seconds)]), colours.accent);
  }
  function drawLive() {
    const g = $("live").getContext("2d"), h = live.history.slice(-200);
    const x = i => 60 + 480 * (h.length < 2 ? 0 : i / (h.length - 1)), y = v => 214 - 190 * v;
    axes(g);
    if (!h.length) return;
    g.textAlign = "left"; g.fillText(String(h[0].gen), 60, 246);
    g.textAlign = "right"; g.fillText(String(h[h.length - 1].gen), 540, 246);
    g.strokeStyle = colours.muted; g.lineWidth = 2; g.setLineDash([4, 6]);
    h.forEach((p, i) => { if (p.change) { g.beginPath(); g.moveTo(x(i), 20); g.lineTo(x(i), 214); g.stroke(); } });
    g.setLineDash([]);
    line(g, h.map((p, i) => [x(i), y(p.progress)]), colours.accent);
    line(g, h.map((p, i) => [x(i), y(p.finished)]), colours.cool);
    line(g, h.map((p, i) => [x(i), y(p.exam)]), colours.ok);
  }

  function drawTimes() {
    const g = $("times").getContext("2d");
    g.clearRect(0, 0, 560, 260);
    const h = live.history.slice(live.since0 || 0).slice(-200);
    const laps = h.map(p => p.lapSteps ? p.lapSteps * SIM.DT : null);
    const refs = [[live.firstLap, colours.muted], [live.champTime, colours.cool]].filter(r => r[0]);
    const all = [...laps, ...refs.map(r => r[0])].filter(Boolean);
    if (!all.length) return;
    const lo = Math.floor(Math.min(...all) - .5), hi = Math.ceil(Math.min(Math.max(...all), 2.2 * Math.min(...all)) + .5);
    const x = i => 60 + 480 * (h.length < 2 ? 0 : i / (h.length - 1)), y = v => 214 - 190 * Math.min(1, (v - lo) / (hi - lo));
    g.font = "20px system-ui"; g.lineWidth = 1;
    for (const v of [lo, (lo + hi) / 2, hi]) {
      g.strokeStyle = colours.line; g.beginPath(); g.moveTo(60, y(v)); g.lineTo(540, y(v)); g.stroke();
      g.fillStyle = colours.muted; g.textAlign = "right"; g.fillText(Math.round(v * 10) / 10 + " s", 54, y(v) + 7);
    }
    g.setLineDash([8, 6]); g.lineWidth = 3;
    for (const [v, colour] of refs) { g.strokeStyle = colour; g.beginPath(); g.moveTo(60, y(v)); g.lineTo(540, y(v)); g.stroke(); }
    g.setLineDash([]);
    const points = laps.map((v, i) => v && [x(i), y(v)]).filter(Boolean);
    if (points.length) line(g, points, colours.accent);
    if (h.length) {
      g.fillStyle = colours.muted; g.textAlign = "left"; g.fillText(String(h[0].gen), 60, 246);
      g.textAlign = "right"; g.fillText(String(h[h.length - 1].gen), 540, 246);
    }
  }

  function drawNet() {
    const g = $("net").getContext("2d");
    g.clearRect(0, 0, 560, 420);
    const train = state.tab === "train";
    const car = train ? live.frame && live.frame.car : state.cars[0];
    const params = SIM.unpack(train ? (live.frame ? live.frame.brain : champion) : driverBrain());
    const sizes = SIM.LAYERS, X = l => 40 + l * 150;
    const Y = (l, i) => 24 + (i + .5) * 360 / sizes[l];
    const acts = car && car.acts;
    params.forEach(({ W, outputs, inputs }, l) => {
      for (let i = 0; i < inputs; i++) for (let j = 0; j < outputs; j++) {
        const s = (acts ? acts[l][i] : 0) * W[i * outputs + j];
        const alpha = Math.min(.8, Math.abs(s) * .35);
        if (alpha < .05) continue;
        g.strokeStyle = s > 0 ? colours.accent : colours.cool; g.globalAlpha = alpha; g.lineWidth = 2;
        g.beginPath(); g.moveTo(X(l), Y(l, i)); g.lineTo(X(l + 1), Y(l + 1, j)); g.stroke();
      }
    });
    sizes.forEach((n, l) => {
      for (let i = 0; i < n; i++) {
        let v = acts ? acts[l][i] : 0;
        if (l === 3) v = Math.tanh(v);
        g.globalAlpha = 1; g.fillStyle = colours.panel; g.beginPath(); g.arc(X(l), Y(l, i), 9, 0, 7); g.fill();
        g.globalAlpha = Math.min(1, Math.abs(v)); g.fillStyle = v > 0 ? colours.accent : colours.cool; g.fill();
        g.globalAlpha = 1; g.strokeStyle = colours.muted; g.lineWidth = 1.5; g.stroke();
      }
    });
    g.fillStyle = colours.muted; g.font = "20px system-ui";
    g.textAlign = "left"; g.fillText(t("sensors"), 8, 412);
    g.textAlign = "right"; g.fillText(t("steer"), 540, Y(3, 0) - 20); g.fillText(t("gas"), 540, Y(3, 1) + 32);
  }

  // ---------- panel ----------
  function stats(items) {
    $("stats").innerHTML = items.map(([label, value]) => `<div class="stat"><small>${label}</small><b>${value}</b></div>`).join("");
  }
  function updatePanel() {
    const c = state.cars[0];
    if (state.tab === "train") {
      const f = live.frame;
      const secs = x => x ? num(x) + " s" : "–";
      const common = [[t("gener"), f ? f.gen : 0], [t("driving"), f ? f.alive + "/" + f.size : "–"],
        [t("finished"), f ? f.finished : 0], [t("furthest"), pct(f ? f.car.final : 0)],
        [t("first"), live.first ? t("firstVal", { g: live.first.gen, s: Math.round(live.first.seconds) }) : "–"],
        [t("examStat"), live.history.length ? Math.round(8 * Math.max(...live.history.map(p => p.exam))) + "/8" : "–"]];
      stats(live.goal === "general" ? common : [[t("record"), secs(live.record)],
        [t("vsFirst"), live.record === null ? "–" : live.firstLap > live.record ? signed(live.record - live.firstLap) + " s · " + Math.round(100 * (1 - live.record / live.firstLap)) + "%" : "0 s"],
        [t("firstTime"), secs(live.firstLap)], [t("champTime"), secs(live.champTime)], ...common]);
      drawNet();
    } else if (state.tab === "story") {
      const lead = leader();
      stats([[t("gen"), snapshots[state.snap].gen], [t("driving"), state.cars.filter(c => c.alive).length + "/" + state.cars.length],
        [t("finished"), state.cars.filter(c => c.lap >= 0).length], [t("furthest"), pct(lead ? lead.final : 0)]]);
    } else {
      const first = state.tab === "new" ? [t("track"), (state.index + 1) + "/" + DATA.test[state.group].count] : [t("width"), $("width").value];
      stats([first, [t("lap"), pct(c ? c.final : 0)],
        [t("time"), c ? num((c.lap >= 0 ? c.lap + 1 : c.t) * SIM.DT) + " s" : "–"], [t("vel"), c ? Math.round(c.v) : "–"]]);
      drawNet();
    }
  }

  function message() {
    const c = state.cars[0];
    let text = "";
    if (state.tab === "train") text = !live.started ? t("trainIdle") : live.speed === 0 ? t("trainTurbo") : t("trainMsg");
    else if (state.tab === "story") text = state.playing || state.cars.some(c => c.t) ? t("evoMsg", { g: snapshots[state.snap].gen }) : t("evoIdle");
    else if (c && !c.alive) {
      if (c.lap >= 0) text = t(state.tab === "draw" ? "drawDone" : "done", { s: num((c.lap + 1) * SIM.DT) });
      else text = t(c.crashed ? "crashed" : "stuck", { p: Math.max(0, Math.floor(c.final * 100)) });
    } else if (state.tab === "new") text = state.driver === "champ" ? t("running") : "";
    else if (!state.track) text = state.tooShort ? t("drawShort") : t("drawMsg");
    else text = c ? t("drawOverlap") : t("drawReady");
    if ($("msg").textContent !== text) $("msg").textContent = text;
  }

  // ---------- live evolution ----------
  function startEngine() {
    try {
      const source = $("sim-src").textContent + $("trainer-src").textContent +
        "const handle = EVO.engine(m => postMessage(m)); onmessage = e => handle(e.data);";
      const worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
      worker.onmessage = e => onFrame(e.data);
      return m => worker.postMessage(m);
    } catch (_) {                                   // no workers: run on the page itself
      const handle = EVO.engine(m => setTimeout(() => onFrame(m)));
      return m => handle(m);
    }
  }
  const sendEvo = startEngine();
  const elapsed = () => live.seconds + (live.since === null ? 0 : (performance.now() - live.since) / 1000);
  const sigma = () => 0.01 * Math.pow(50, +$("sigma").value / 100);
  const running = () => live.playing && state.tab === "train" && !document.hidden;

  // tells the worker whether to run, and keeps the training clock
  function sync() {
    const on = running();
    if (on && live.since === null) live.since = performance.now();
    if (!on && live.since !== null) { live.seconds = elapsed(); live.since = null; }
    sendEvo({ type: "run", running: on, speed: live.speed });
    $("run").textContent = t(live.playing ? "pause" : live.started ? "resume" : "start");
  }
  function resetEvolution(brain) {
    live.playing = false;
    sync();
    Object.assign(live, { frame: null, history: [], first: null, seconds: 0, since: null, started: false, gen: 0, initial: brain, brain });
    clearTimes();
    renderer.reset();
    $("run").textContent = t("start");
    const track = live.track || (live.track = demoTrack);
    sendEvo({ type: "reset", track: { c: track.c, w: track.w }, options: {
      size: +$("pop").value, sigma: sigma(), brain, goal: live.goal, seed: +(hash.get("seed") || Math.floor(Math.random() * 1e9)) } });
  }
  // the record, the ghost and the time chart belong to one circuit
  function clearTimes() {
    Object.assign(live, { record: null, path: null, firstLap: null, since0: live.history.length, champTime: null, t: 0 });
    const path = live.track && champLap(live.track);
    if (path) live.champTime = lapSeconds(path);
  }
  function markChange() {
    if (live.history.length) live.history[live.history.length - 1].change = true;
  }
  function setLiveTrack(track) {
    live.track = track;
    markChange();
    clearTimes();
    live.frame = null;
    sendEvo({ type: "track", track: { c: track.c, w: track.w } });
  }
  const sameTrack = (a, b) => a && a.w === b.w && a.c.length === b.c.length && a.c[0][0] === b.c[0][0] && a.c[0][1] === b.c[0][1];
  function onFrame(m) {
    if (live.frame && m.gen !== live.gen) renderer.newRound();
    live.frame = m;
    live.gen = m.gen;
    live.t = m.t;
    for (const e of m.events) {
      live.history.push(e);
      if (e.lapSteps) {
        if (!live.first) live.first = { gen: e.gen, seconds: elapsed() };
      }
    }
    if (m.track && !sameTrack(live.track, m.track)) {       // the worker changed circuit on its own
      live.track = SIM.makeTrack(m.track.c, m.track.w);
      clearTimes();
    }
    if (m.record !== undefined && m.record) {
      const seconds = m.record.steps * SIM.DT;
      if (live.record !== null && seconds < live.record) renderer.celebrate(t("newRecord", { d: signed(seconds - live.record) }));
      live.record = seconds;
      live.firstLap = m.record.first * SIM.DT;
      live.path = m.record.path;
    }
    live.brain = m.best || live.initial || m.brain;
    if (m.events.length) { drawLive(); drawTimes(); }
    if (state.tab === "train") dirty = true;
  }

  // ---------- saved brains ----------
  function parseBrain(text) {
    try {
      const o = JSON.parse(text);
      if (o.layers.join() !== SIM.LAYERS.join() || o.weights.length !== SIM.NUM_WEIGHTS || !o.weights.every(Number.isFinite)) return null;
      return Float64Array.from(o.weights);
    } catch (_) { return null; }
  }
  const brainText = () => JSON.stringify({ layers: SIM.LAYERS, generation: live.gen, weights: Array.from(live.brain || champion) });
  function stored() {
    try { return parseBrain(localStorage.getItem(KEY)); } catch (_) { return null; }
  }
  function startOptions() {
    const sel = $("start"), value = sel.value || hash.get("from") || "random";
    sel.innerHTML = "";
    sel.add(new Option(t("fromRandom"), "random"));
    DATA.stages.forEach((s, i) => sel.add(new Option(t("fromStage", { g: s.gen }), "stage" + i)));
    sel.add(new Option(t("fromChamp"), "champ"));
    if (stored()) sel.add(new Option(t("fromSaved"), "saved"));
    if (live.fileBrain) sel.add(new Option(t("fromFile"), "file"));
    sel.value = value;
  }
  function chosenBrain() {
    const v = $("start").value;
    if (v === "champ") return champion;
    if (v === "saved") return stored();
    if (v === "file") return live.fileBrain;
    if (v.startsWith("stage")) return SIM.weights(DATA.stages[+v.slice(5)].weights);
    return null;
  }
  function restart() {
    resetEvolution(chosenBrain());
    $("brainMsg").textContent = "";
    drawLive(); refresh();
  }
  function useBrain(value) {
    startOptions();
    $("start").value = value;
    restart();
    $("brainMsg").textContent = t("loaded");
  }

  // ---------- modes ----------
  function loadSnapshot(k) {
    state.snap = Math.max(0, Math.min(snapshots.length - 1, k));
    const s = snapshots[state.snap], size = SIM.NUM_WEIGHTS;
    state.track = demoTrack;
    state.cars = Array.from({ length: s.n }, (_, i) => new SIM.Car(demoTrack, s.all.subarray(i * size, (i + 1) * size)));
    state.wait = 0;
    renderer.reset();
    $("evoGen").value = state.snap;
    drawChart();
  }
  const testTrack = (group, i) => {
    const d = DATA.test[group].tracks[i];
    return SIM.makeTrack(SIM.points(d.c), d.w);
  };
  function loadTest(i) {
    const count = DATA.test[state.group].count;
    state.index = ((i % count) + count) % count;
    state.track = testTrack(state.group, state.index);
    state.cars = [new SIM.Car(state.track, driverBrain())];
    state.ghost = state.driver === "live" ? champLap(state.track) : null;
    renderer.reset();
  }
  function drivers() {
    const sel = $("driver");
    sel.innerHTML = "";
    sel.add(new Option(t("gpuChamp"), "champ"));
    if (live.started || live.initial) sel.add(new Option(t("yours", { g: live.gen }), "live"));
    else state.driver = "champ";
    sel.value = state.driver;
  }
  function setTab(tab) {
    state.tab = tab;
    state.ghost = null;
    renderer.reset();
    $("timeBox").hidden = live.goal !== "time";
    document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === tab));
    document.querySelectorAll("[data-for]").forEach(e => e.hidden = !e.dataset.for.split(" ").includes(tab));
    canvas.classList.toggle("drawing", tab === "draw");
    state.playing = false;
    sync();
    drivers();
    if (tab === "train") { state.cars = []; drawLive(); }
    else if (tab === "story") loadSnapshot(state.snap);
    else if (tab === "new") loadTest(state.index);
    else { state.track = state.drawn; state.cars = []; state.stroke = null; }
    $("release").disabled = $("trainHere").disabled = !state.drawn;
    refresh();
  }

  function setLang(lang) {
    state.lang = lang;
    document.documentElement.lang = lang;
    $("lang").textContent = lang === "en" ? "ES" : "EN";
    $("lang").setAttribute("aria-label", lang === "en" ? "Cambiar a español" : "Switch to English");
    document.querySelectorAll("[data-t]").forEach(e => {
      e.textContent = t(e.dataset.t, {
        w: SIM.NUM_WEIGHTS, p: DATA.args.population, g: DATA.args.gens, m: Math.round(DATA.seconds / 60), d: DATA.device.replace("NVIDIA GeForce ", "")
      });
    });
    const sel = $("group");
    sel.innerHTML = "";
    for (const [k, label] of [["unseen", "groupUnseen"], ["novel", "groupNovel"]])
      sel.add(new Option(t(label), k, false, k === state.group));
    startOptions();
    goalOptions();
    drivers();
    examInfo();
    $("examOut").textContent = $("brainMsg").textContent = "";
    $("run").textContent = t(live.playing ? "pause" : live.started ? "resume" : "start");
    drawLive(); drawTimes();
    refresh();
  }
  function examInfo() {
    const a = DATA.test[state.group], old = DATA.before[state.group];
    $("examInfo").textContent = t("examInfo", { a: a.completed, b: a.count, t: num(a.mean_seconds), x: old.completed, y: num(old.mean_seconds) });
  }
  function goalOptions() {
    const sel = $("goal");
    sel.innerHTML = "";
    sel.add(new Option(t("goalTime"), "time"));
    sel.add(new Option(t("goalGeneral"), "general"));
    sel.value = live.goal;
  }

  function refresh() {
    $("evoPlay").textContent = t(state.playing ? "pause" : "play");
    render(); updatePanel(); message(); drawChart();
  }

  // ---------- animation (the training tab is driven by the worker instead) ----------
  let last = null, owed = 0, panelAt = 0;
  function frame(now) {
    const dt = last === null ? 0 : Math.min(.1, (now - last) / 1000);
    last = now;
    owed += dt * state.speed / SIM.DT;
    const steps = Math.floor(owed);
    owed -= steps;
    const moving = state.tab === "story" ? state.playing : state.tab !== "train" && state.cars.some(c => c.alive);
    if (moving && steps > 0) {
      for (let k = 0; k < steps; k++) for (const c of state.cars) if (c.t < EVO.MAX_STEPS) c.step();
      if (state.tab === "story" && state.cars.every(c => !c.alive || c.t >= EVO.MAX_STEPS)) {
        state.wait += dt;
        if (state.wait > 1.4) {
          if (state.snap < snapshots.length - 1) loadSnapshot(state.snap + 1);
          else { state.playing = false; $("evoPlay").textContent = t("play"); }
        }
      }
      dirty = true;
    }
    // one repaint per screen refresh at most, however many messages arrived
    if (dirty || renderer.busy() || state.follow) {
      render();
      // the numbers and the network diagram do not need 60 updates a second
      if (dirty && now - panelAt > 120) { updatePanel(); message(); panelAt = now; dirty = false; }
    }
    requestAnimationFrame(frame);
  }

  // ---------- events ----------
  document.querySelectorAll("nav button").forEach(b => b.onclick = () => setTab(b.dataset.tab));
  $("lang").onclick = () => setLang(state.lang === "en" ? "es" : "en");
  $("theme").onclick = () => { setTheme(state.theme === "dark" ? "light" : "dark"); refresh(); };
  document.addEventListener("visibilitychange", sync);

  const speeds = document.querySelectorAll("[data-speed]");
  const setSpeed = s => { state.speed = s; speeds.forEach(b => b.setAttribute("aria-pressed", +b.dataset.speed === s)); };
  speeds.forEach(b => b.onclick = () => setSpeed(+b.dataset.speed));
  const liveSpeeds = document.querySelectorAll("[data-live]");
  const setLiveSpeed = s => { live.speed = s; liveSpeeds.forEach(b => b.setAttribute("aria-pressed", +b.dataset.live === s)); };
  liveSpeeds.forEach(b => b.onclick = () => { setLiveSpeed(+b.dataset.live); sync(); message(); });

  $("run").onclick = () => { live.playing = !live.playing; if (live.playing) live.started = true; sync(); message(); };
  $("restart").onclick = restart;
  $("start").onchange = restart;
  const sliders = () => { $("popOut").textContent = $("pop").value; $("sigmaOut").textContent = sigma().toFixed(3); };
  $("pop").oninput = () => { sliders(); sendEvo({ type: "params", size: +$("pop").value }); };
  $("sigma").oninput = () => { sliders(); sendEvo({ type: "params", sigma: sigma() }); };
  $("goal").onchange = e => {
    live.goal = e.target.value;
    $("timeBox").hidden = live.goal !== "time";
    sendEvo({ type: "params", goal: live.goal });
    updatePanel(); message();
  };
  $("follow").onclick = () => { state.follow = !state.follow; $("follow").setAttribute("aria-pressed", state.follow); dirty = true; };
  $("newTrack").onclick = () => setLiveTrack(EVO.randomTrack());
  $("goDraw").onclick = () => setTab("draw");
  $("goTest").onclick = () => {
    if (live.started || live.initial) state.driver = "live";
    state.index = Math.floor(Math.random() * DATA.test[state.group].count);
    setTab("new");
  };

  $("save").onclick = () => {
    try { localStorage.setItem(KEY, brainText()); $("brainMsg").textContent = t("saved"); }
    catch (_) { $("brainMsg").textContent = t("noStore"); }
    startOptions();
  };
  $("load").onclick = () => { if (stored()) useBrain("saved"); else $("brainMsg").textContent = t("nothing"); };
  $("download").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([brainText()], { type: "application/json" }));
    a.download = "brain-generation-" + live.gen + ".json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("upload").onclick = () => $("file").click();
  $("file").onchange = async e => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const brain = parseBrain(await file.text());
    if (!brain) { $("brainMsg").textContent = t("badFile"); return; }
    live.fileBrain = brain;
    useBrain("file");
  };

  $("evoGen").max = snapshots.length - 1;
  $("evoGen").oninput = e => { loadSnapshot(+e.target.value); refresh(); };
  $("evoPrev").onclick = () => { loadSnapshot(state.snap - 1); refresh(); };
  $("evoNext").onclick = () => { loadSnapshot(state.snap + 1); refresh(); };
  $("evoPlay").onclick = () => {
    const over = state.cars.every(c => !c.alive);
    if (!state.playing && over) loadSnapshot(state.snap === snapshots.length - 1 ? 0 : state.snap);
    state.playing = !state.playing;
    refresh();
  };

  $("driver").onchange = e => {
    state.driver = e.target.value;
    $("examOut").textContent = "";
    if (state.tab === "new") loadTest(state.index); else state.cars = [];
    refresh();
  };
  $("group").onchange = e => { state.group = e.target.value; loadTest(0); examInfo(); $("examOut").textContent = ""; refresh(); };
  $("prev").onclick = () => { loadTest(state.index - 1); refresh(); };
  $("next").onclick = () => { loadTest(state.index + 1); refresh(); };
  $("again").onclick = () => { loadTest(state.index); refresh(); };
  $("random").onclick = () => { loadTest(Math.floor(Math.random() * DATA.test[state.group].count)); refresh(); };

  $("exam").onclick = () => {
    const group = state.group, brain = driverBrain(), n = DATA.test[group].count;
    let i = 0, ok = 0;
    $("exam").disabled = true;
    (function chunk() {
      const stop = performance.now() + 60;
      while (i < n && performance.now() < stop) {
        const car = new SIM.Car(testTrack(group, i++), brain);
        while (car.alive && car.t < EVO.MAX_STEPS) car.step();
        ok += car.lap >= 0;
      }
      $("examOut").textContent = i < n ? t("examProgress", { i, n })
        : t("examResult", { a: ok, n }) + (brain === champion ? t("examRef", { b: DATA.test[group].completed, n }) : "");
      if (i < n) setTimeout(chunk); else $("exam").disabled = false;
    })();
  };

  // drawing your own track
  let pointer = null;
  const at = e => {
    const r = canvas.getBoundingClientRect();
    return [Math.max(0, Math.min(1000, (e.clientX - r.left) * 1000 / r.width)), Math.max(0, Math.min(700, (e.clientY - r.top) * 700 / r.height))];
  };
  function useStroke(stroke) {
    const w = +$("width").value;
    const inside = stroke.map(([x, y]) => [Math.max(w + 3, Math.min(997 - w, x)), Math.max(w + 3, Math.min(697 - w, y))]);
    state.drawn = SIM.fromStroke(inside, w);
    state.lastStroke = stroke;
    state.tooShort = !state.drawn;
    state.track = state.drawn; state.stroke = null; state.cars = [];
    $("release").disabled = $("trainHere").disabled = !state.drawn;
    refresh();
  }
  canvas.addEventListener("pointerdown", e => {
    if (state.tab !== "draw" || pointer !== null) return;
    pointer = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    state.stroke = [at(e)]; state.track = null; state.cars = []; state.tooShort = false;
    refresh();
  });
  canvas.addEventListener("pointermove", e => {
    if (e.pointerId !== pointer) return;
    const p = at(e), q = state.stroke[state.stroke.length - 1];
    if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 4) { state.stroke.push(p); render(); }
  });
  const lift = e => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    useStroke(state.stroke);
  };
  canvas.addEventListener("pointerup", lift);
  canvas.addEventListener("pointercancel", lift);
  $("release").onclick = () => { state.track = state.drawn; state.cars = [new SIM.Car(state.drawn, driverBrain())]; refresh(); };
  $("trainHere").onclick = () => { live.goal = $("goal").value = "time"; sendEvo({ type: "params", goal: "time" }); setLiveTrack(state.drawn); setTab("train"); };
  $("clear").onclick = () => { state.drawn = state.track = state.stroke = state.lastStroke = null; state.cars = []; state.tooShort = false; $("release").disabled = $("trainHere").disabled = true; refresh(); };
  $("width").oninput = () => { if (state.lastStroke) useStroke(state.lastStroke); else refresh(); };
  $("example").onclick = () => {
    state.seed = Math.random();
    const k = 3 + Math.floor(state.seed * 3);
    useStroke(Array.from({ length: 160 }, (_, i) => {
      // a kidney shape with a few wiggles, different every time
      const a = i / 160 * 2 * Math.PI;
      const r = 1 + .22 * Math.cos(2 * a + state.seed * 6) + .13 * Math.sin(k * a);
      return [500 + 330 * r * Math.cos(a), 350 + 220 * r * Math.sin(a)];
    }));
  };

  $("pop").value = +(hash.get("pop") || (matchMedia("(max-width: 700px)").matches ? 60 : 100));
  sliders();
  $("follow").setAttribute("aria-pressed", state.follow);
  setSpeed(state.speed);
  setLiveSpeed(live.speed);
  setTheme(state.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  resetEvolution(null);
  setLang(state.lang);
  restart();                 // honours #from=… and fills the panel
  setTab(state.tab);
  if (hash.get("play")) $(state.tab === "train" ? "run" : "evoPlay").click();
  requestAnimationFrame(frame);
})();
