# /// script
# requires-python = ">=3.12,<3.14"
# dependencies = ["bixverse==0.6.1", "palantir==1.4.6", "scanpy==1.12.6", "scikit-learn"]
# ///
"""Palantir against bixverse, from the same 50 PCs to pseudotime and fates.

uv run palantir_bench.py [--threads 8] [--runs 5]

Data: CD34+ bone marrow, replicates 1 and 3 (Setty et al. 2019), downloaded to ./data.
Each tool runs in its own process on the same number of threads, one untimed run first.
bixverse is called at its array layer, so both tools start from the PCA in memory.
"""
import argparse, json, os, platform, resource, subprocess, sys, time, urllib.request
from importlib.metadata import version
from pathlib import Path
from statistics import median

URL = "https://s3.amazonaws.com/dp-lab-data-public/palantir/human_cd34_bm_{}.h5ad"
DATA = Path("data")


def prepare(name):
    out = DATA / f"{name}.npz"
    if out.exists():
        return
    import anndata as ad, numpy as np
    from sklearn.decomposition import PCA
    raw = DATA / f"{name}.h5ad"
    if not raw.exists():
        part = raw.with_suffix(".part")
        urllib.request.urlretrieve(URL.format(name), part)
        part.rename(raw)
    a = ad.read_h5ad(raw)
    pca = PCA(50, svd_solver="randomized", random_state=0).fit_transform(np.asarray(a.X, np.float32))
    np.savez(out, pca=np.ascontiguousarray(pca, np.float32), early=int(np.argmin(a.obs.palantir_pseudotime)))


def worker(tool, name, threads, runs):
    import numpy as np
    d = np.load(DATA / f"{name}.npz")
    x, early = d["pca"], int(d["early"])
    if tool == "palantir":
        import palantir, pandas as pd

        def run():
            df = pd.DataFrame(x.astype(np.float64), index=[f"c{i}" for i in range(len(x))])
            dm = palantir.utils.run_diffusion_maps(df, n_components=10, knn=30)
            ms = palantir.utils.determine_multiscale_space(dm)
            r = palantir.core.run_palantir(ms, f"c{early}", num_waypoints=1200, knn=30, n_jobs=threads, use_early_cell_as_start=True)
            return r.pseudotime.to_numpy(), r.branch_probs.shape[1]
    else:
        from bixverse._bixverse import knn_with_dist, palantir as bv_palantir
        from bixverse.params import KnnParams, PalantirParams, to_rust

        def run():
            # 29 neighbours without the cell itself are the 30 with it that Palantir asks for
            idx, dist = knn_with_dist(x, to_rust(KnnParams(k=29, knn_method="kmknn")), verbose=0)
            r = bv_palantir(idx, dist, early, None, to_rust(PalantirParams(knn=30, num_waypoints=1200)), verbose=0)
            return r["pseudotime"], len(r["terminal_states"])
    run()
    secs, ends = [], []
    for _ in range(runs):
        t = time.perf_counter()
        pt, n = run()
        secs.append(time.perf_counter() - t)
        ends.append(n)
    np.save(DATA / f"{name}-{tool}.npy", pt)
    peak = resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / (1e9 if sys.platform == "darwin" else 1e6)
    print("RESULT" + json.dumps({"cells": len(x), "secs": secs, "ends": ends, "peak": peak}))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--threads", type=int, default=8)
    p.add_argument("--runs", type=int, default=5)
    p.add_argument("--worker", nargs=2)
    a = p.parse_args()
    if a.worker and a.worker[0] == "prepare":
        prepare(a.worker[1])
        sys.exit()
    if a.worker:
        worker(*a.worker, a.threads, a.runs)
        sys.exit()
    import numpy as np
    from scipy.stats import spearmanr
    DATA.mkdir(exist_ok=True)
    env = os.environ | {k: str(a.threads) for k in ("OMP_NUM_THREADS", "OPENBLAS_NUM_THREADS", "RAYON_NUM_THREADS", "NUMBA_NUM_THREADS")}
    print(f"bixverse {version('bixverse')}, Palantir {version('palantir')}, {a.threads} threads, {platform.platform()}, {time.strftime('%Y-%m-%d')}\n")
    print("| cells | tool | median s | fastest to slowest | peak GB | end states | pseudotime Spearman |\n|---|---|---|---|---|---|---|")
    for name in ("rep1", "rep3"):
        # in its own process: a child starts with the peak memory of its parent
        subprocess.run([sys.executable, __file__, "--worker", "prepare", name], check=True)
        for tool in ("bixverse", "palantir"):
            done = subprocess.run([sys.executable, __file__, "--worker", tool, name, "--threads", str(a.threads), "--runs", str(a.runs)], env=env, capture_output=True, text=True)
            line = next((l for l in done.stdout.splitlines() if l.startswith("RESULT")), None)
            if done.returncode or not line:
                sys.exit(done.stdout + done.stderr)
            r = json.loads(line[6:])
            rho = "" if tool == "bixverse" else f"{spearmanr(np.load(DATA / f'{name}-bixverse.npy'), np.load(DATA / f'{name}-palantir.npy'))[0]:.3f}"
            print(f"| {r['cells']:,} | {tool} | {median(r['secs']):.2f} | {min(r['secs']):.2f} to {max(r['secs']):.2f} | {r['peak']:.2f} | {', '.join(map(str, sorted(set(r['ends']))))} | {rho} |", flush=True)
