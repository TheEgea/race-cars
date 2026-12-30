"""Check that the browser simulator matches the Python one, using headless Chrome.

    python check_js.py

It replays results/reference.json step by step and runs every test track.
Needs only the standard library and a Chrome/Chromium on the PATH.
"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).parent

HARNESS = """
const champion = SIM.weights(RUN.champion);
const track = (g, i) => SIM.makeTrack(SIM.points(TEST[g].tracks[i].c), TEST[g].tracks[i].w);
let maxError = 0, steps = 0, mismatches = 0, total = 0;
for (const tr of REF.traces) {
  const car = new SIM.Car(track(tr.group, tr.index), champion);
  for (const [x, y, h, v] of tr.steps) {
    car.step(true);
    maxError = Math.max(maxError, Math.abs(car.x - x), Math.abs(car.y - y), Math.abs(car.h - h), Math.abs(car.v - v));
    steps++;
  }
}
const groups = {};
for (const g of Object.keys(TEST)) {
  let ok = 0;
  TEST[g].tracks.forEach((d, i) => {
    const car = new SIM.Car(track(g, i), champion);
    while (car.alive && car.t < 1500) car.step();
    ok += car.lap >= 0;
    mismatches += car.lap !== d.lap;
    total++;
  });
  groups[g] = [ok, TEST[g].completed, TEST[g].count];
}
document.body.textContent = "RESULT" + JSON.stringify({maxError, steps, traces: REF.traces.length, mismatches, total, groups}) + "END";
"""


def main():
    chrome = next(filter(None, map(shutil.which, ["google-chrome", "chromium", "chromium-browser", "chrome"])), None)
    if not chrome:
        sys.exit("Chrome not found")
    read = lambda name: (HERE / name).read_text()
    script = (f"const RUN={read('results/run.json')};const TEST={read('results/test.json')};"
              f"const REF={read('results/reference.json')};")
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "check.html"
        page.write_text(f"<meta charset=utf-8><body><script>{script}</script><script>{read('web/sim.js')}</script>"
                        f"<script>{HARNESS}</script>")
        dom = subprocess.run([chrome, "--headless=new", "--disable-gpu", f"--user-data-dir={tmp}/profile", "--dump-dom",
                              page.as_uri()], capture_output=True, text=True, timeout=600).stdout
    found = re.search(r"RESULT(\{.*?\})END", dom)
    if not found:
        sys.exit("The harness did not finish")
    r = json.loads(found.group(1))
    print(f"traces compared: {r['traces']} cars, {r['steps']} steps, largest difference {r['maxError']:.2e}")
    print(f"test tracks with a different result: {r['mismatches']}/{r['total']}")
    for name, (js, py, count) in r["groups"].items():
        print(f"  {name}: browser {js}/{count}, Python {py}/{count}")
    # Rounding differences (~1e-12) can grow while a car drives; a thousandth of a unit is the limit.
    if r["maxError"] > 1e-3 or r["mismatches"]:
        sys.exit("FAILED")
    print("OK")


if __name__ == "__main__":
    main()
