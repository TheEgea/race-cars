"""Pack the page, the simulator and the trained results into a single index.html.

    python build.py
"""
import json
from pathlib import Path

HERE = Path(__file__).parent


def main():
    run = json.loads((HERE / "results/run.json").read_text())
    test = json.loads((HERE / "results/test.json").read_text())
    data = {k: run[k] for k in ("champion", "history", "snapshots", "stages", "demo", "device", "seconds", "best_gen")}
    data["args"] = {k: run["args"][k] for k in ("population", "gens")}
    data["test"] = test
    data["before"] = json.loads((HERE / "results/before.json").read_text())
    html = (HERE / "web/template.html").read_text()
    for mark, text in (("/*DATA*/null", json.dumps(data, separators=(",", ":"))),
                       ("/*SIM*/", (HERE / "web/sim.js").read_text()),
                       ("/*TRAINER*/", (HERE / "web/trainer.js").read_text()),
                       ("/*RENDER*/", (HERE / "web/render.js").read_text()),
                       ("/*APP*/", (HERE / "web/app.js").read_text())):
        assert html.count(mark) == 1, mark
        html = html.replace(mark, text)
    (HERE / "index.html").write_text(html)
    print(f"index.html: {len(html.encode()) / 1e6:.2f} MB")


if __name__ == "__main__":
    main()
