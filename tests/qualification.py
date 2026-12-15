"""Check all Section 4.1.1 entries independently via the normal quantile."""
from pathlib import Path
import json
import math
from statistics import NormalDist

table = json.loads((Path(__file__).parents[1] / "index.html").read_text().split("const lookup=")[1].split(";")[0])


def inverse_erf(x):
    return NormalDist().inv_cdf((1 + x) / 2) / math.sqrt(2)


count = 0
for size in range(2, 65):
    for rank in range(1, size + 1):
        ratio = (size - 2 * rank + 2) / (1.07 * size)
        expected = math.ceil(9 + 7 * inverse_erf(ratio) / inverse_erf(1 / 1.07) - 1e-10)
        actual = table[str(size)][rank - 1]
        if actual != expected:
            raise AssertionError((size, rank, expected, actual))
        count += 1
print(f"PASS {count} qualification scores")
