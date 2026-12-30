# Unseen Tracks

Small neural networks learn to drive by evolution on randomly generated circuits, and then drive
circuits they have **never seen**.

**Demo:** https://theegea.github.io/race-cars/ (or open `index.html` in a browser). It is a single self-contained file (no server, no network
requests), works on a phone, has light and dark themes and an English / Spanish switch.

1. **Train live.** Evolution runs in your browser (in a Web Worker), from random weights, from a
   half-trained brain or from the GPU champion. Two goals: **beat the clock** on one circuit (lap
   times, record, ghost car of the record lap, racing line) or **learn to drive any circuit**. Change
   population, mutation size and speed, save and load brains, swap circuits.
2. **Unseen tracks.** The GPU champion, or your own live brain, on the test circuits, plus a button
   that reruns the whole test in your browser.
3. **Draw your own** circuit and release a car on it, or train on it.
4. **The GPU story.** A replay of the big training run, from crashing to lapping quickly.

On the track: trails coloured by speed (red when braking), tyre and crash marks, a highlighted
leader and an optional camera that follows it.

## Results

The champion is picked with a validation set. The test tracks are not used to train or to choose it.
One lap, standing start, 50 s limit.

| Test set | Trained mostly to finish | Trained to finish, then be quick |
|---|---|---|
| New tracks from the same generators as training (300) | 300 laps, mean 9.73 s | 298 laps (99.3 %), mean 9.63 s |
| Tracks from a generator never used in training (200) | 194 laps, mean 9.38 s | 192 laps (96.0 %), mean 9.31 s |

The gain is small and costs a few laps. Comparing only the tracks both champions complete, the new one
is 0.11 s faster on familiar tracks (1.1 %, faster on 261 of 298) and 0.07 s on unfamiliar ones
(0.7 %, 141 of 187). The earlier champion already got a small bonus for finishing sooner, and driving
the centre line flat out would take about 9.2 s and 8.8 s, so there was not much time left to win.

Training took 35 minutes on an NVIDIA RTX 4070 Ti SUPER (800 generations).

These figures describe circuits similar to these generators. A drawing with very tight or
overlapping stretches can still beat the car.

## How it works, in plain words

**The car** measures the distance to the wall in 9 directions and knows its own speed. Those 10
numbers go into a small network (10 → 16 → 16 → 2). Each layer does `z = a @ W + b` and then
`tanh`, except the last one. The two outputs are steering and throttle. At high speed the car
cannot turn as sharply, so it has to brake before tight bends.

**There is no right answer to copy.** Nobody knows what the steering should be at each instant, so
there is no loss to backpropagate. We only know how far each car got. So the network is trained with
an **evolution strategy**:

1. start with one set of weights;
2. make 1024 copies, each with slightly different random changes;
3. let every copy drive 24 circuits and score how far it gets (and how fast, if it finishes);
4. move the original weights towards the changes that scored best;
5. repeat, with a new batch of circuits every time.

**The score: first finish, then be quick.** A car that does not finish scores the fraction of the lap
it covered (less than 1). A car that finishes scores 2 plus twice its average speed as a fraction of
the top speed, so any finish beats any crash, and among finishers the faster one wins.

**Why it generalises.** The car never sees a map, only what is around it. And the circuits keep
changing (3000 of them, two generators, random widths, both directions, random starting point), so
memorising one does not help. The only thing that scores is knowing how to drive.

## The live training in the browser

It is a lighter version of the same idea, with 60 to 100 cars instead of 24,576: every car drives the
current circuit, the best quarter of the brains are averaged (better ones weigh more), and noise is
added to that average to make the next generation. The score is the same as on the GPU.

- **Beat the clock:** the circuit stays. The record lap is kept (its car keeps racing as one of the
  population) and replayed as a ghost. The brain becomes a specialist of that circuit, so its
  practice exam on other circuits can get worse.
- **Any circuit:** a new circuit appears when some car completes the lap. The brain that does best on
  8 separate practice circuits is the one kept for saving and testing.

Measured in headless Chrome on a laptop, from random weights, 100 cars:

- **Beat the clock**, three runs on different circuits: first lap 17.1, 20.6 and 18.1 s; after 150
  generations (about 40 s in Turbo) the record was 9.7, 9.8 and 9.8 s.
- **Any circuit**, three runs, 60 generations (about 16 s in Turbo): 275, 290 and 185 of the 300 test
  tracks completed, and 155, 160 and 100 of the 200 from the unfamiliar generator. The first completed
  lap came at generation 13 to 16.

It depends on luck: a run with a different seed can be clearly better or worse than these.

## Files

| File | What it does |
|---|---|
| `tracks.py` | random circuit generators |
| `sim.py` | physics, sensors and network, thousands of cars at once (PyTorch) |
| `train.py` | evolution strategy, writes `results/run.json` |
| `evaluate.py` | final test in double precision, writes `results/test.json` |
| `web/sim.js` | the same simulator in JavaScript |
| `web/trainer.js` | live evolution, runs in a Web Worker |
| `web/render.js` | circuit, cars, trails, ghost, camera and clock |
| `results/before.json` | test figures of the earlier champion, for comparison |
| `web/template.html`, `web/app.js` | the page |
| `build.py` | packs everything into `index.html` |
| `check_js.py` | compares JavaScript with Python using headless Chrome |

## Reproduce

```bash
pip install -r requirements.txt   # a CUDA build of torch is strongly recommended
python train.py
python evaluate.py
python build.py
python check_js.py   # needs Chrome or Chromium
```

The trained results are included, so `build.py` and `check_js.py` run without a GPU (or torch).

## Python and JavaScript agree

`check_js.py` replays 20 cars step by step (5560 steps) and runs all 500 test tracks in the browser:
every track ends with exactly the same result as in Python. The step-by-step positions differ by less
than 0.0001 units (the circuit is 1000 wide): rounding differences of 1e-12 that grow while the car
drives, the largest being 2e-5.
