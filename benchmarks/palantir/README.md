# Palantir

bixverse 0.6.1 against Palantir 1.4.6, from the same 50 PCs to pseudotime: neighbours, diffusion map, 1,200 waypoints, 30 neighbours, end states found by each tool. PCA is not timed.

Data: CD34+ bone marrow, replicates 1 and 3 (Setty et al. 2019), downloaded by the script.

Run on 2026-12-23: AMD Ryzen AI 7 450, 28.5 GiB RAM, Ubuntu 26.04.1, Python 3.13.17. 8 threads on 8 physical cores. Five timed repeats after one untimed run.

```sh
taskset -c 0-7 uv run palantir_bench.py --threads 8
```

## Run 1

| cells | tool | median s | fastest to slowest | peak GB | end states | pseudotime Spearman |
|---|---|---|---|---|---|---|
| 5,780 | bixverse | 0.33 | 0.33 to 0.34 | 0.22 | 2 | |
| 5,780 | palantir | 1.20 | 1.16 to 1.28 | 0.65 | 2, 3 | 0.999 |
| 12,046 | bixverse | 0.64 | 0.63 to 0.65 | 0.35 | 5 | |
| 12,046 | palantir | 2.86 | 2.83 to 2.91 | 2.07 | 5 | 0.999 |

## Run 2, shown on the site

| cells | tool | median s | fastest to slowest | peak GB | end states | pseudotime Spearman |
|---|---|---|---|---|---|---|
| 5,780 | bixverse | 0.34 | 0.33 to 0.34 | 0.22 | 2 | |
| 5,780 | palantir | 1.21 | 1.18 to 1.23 | 0.65 | 2 | 0.999 |
| 12,046 | bixverse | 0.65 | 0.64 to 0.67 | 0.36 | 5 | |
| 12,046 | palantir | 2.70 | 2.63 to 2.70 | 0.91 | 5 | 0.999 |

Palantir's peak memory on 12,046 cells differs between the runs, so the site gives no memory figures. The script counts end states; it does not compare which cells they are, or the fate probabilities.
