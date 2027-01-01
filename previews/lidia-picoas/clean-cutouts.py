"""Remove only isolated, small edge fragments from Lidia's generated sheet cutouts.
Never modify room photography, hero images, or the source asset library.
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import label, find_objects

root = Path(sys.argv[1])
manifest = Path(__file__).with_name("assets.txt")
names = {name for row in manifest.read_text().splitlines() for name in row.split()[1:] if name != "-"}
changed = 0
for name in sorted(names):
    path = root / (name + ".webp")
    if not path.exists():
        continue
    with Image.open(path) as source:
        if "A" not in source.getbands():
            continue
        a = np.array(source.convert("RGBA"))
    height, width = a.shape[:2]
    alpha = a[:, :, 3]
    if np.count_nonzero(alpha < 12) < width * height * 0.02:
        continue
    labels, count = label(alpha > 12, structure=np.ones((3, 3), dtype=np.uint8))
    if count < 2:
        continue
    sizes = np.bincount(labels.ravel())
    sizes[0] = 0
    main = int(sizes.argmax())
    if not sizes[main]:
        continue
    slices = find_objects(labels)
    my, mx = slices[main - 1]
    remove = []
    for k, bounds in enumerate(slices, start=1):
        if k == main or bounds is None or sizes[k] > sizes[main] * 0.08:
            continue
        y, x = bounds
        edge = x.start <= width * 0.045 or y.start <= height * 0.045 or x.stop >= width * 0.955 or y.stop >= height * 0.955
        gap_x = max(mx.start - x.stop, x.start - mx.stop, 0)
        gap_y = max(my.start - y.stop, y.start - my.stop, 0)
        outside = gap_x > width * 0.025 or gap_y > height * 0.025
        if edge and outside:
            remove.append(k)
    if not remove:
        continue
    mask = np.isin(labels, remove)
    if mask.sum() > np.count_nonzero(alpha > 12) * 0.08:
        continue
    a[mask] = 0
    Image.fromarray(a, "RGBA").save(path, "WEBP", quality=88, method=4)
    changed += 1
    print(f"{name}: removed {len(remove)} isolated edge component(s)")
print(f"Lidia cutout cleanup: {changed} assets modified")

# The prawn plate source has a visible neighbouring-object sliver on its
# rightmost edge (inspected at source resolution). Clear this narrow strip
# explicitly, independently of the generic fragment heuristic. The bowl's
# right edge ends before the strip; preserve the full plate and antennae.
path = root / "tiger-prawns.webp"
with Image.open(path) as source:
    a = np.array(source.convert("RGBA"))
height, width = a.shape[:2]
cut = int(round(width * 0.959))
a[:, cut:] = 0
Image.fromarray(a, "RGBA").save(path, "WEBP", quality=90, method=4)
with Image.open(path) as cleaned:
    assert np.asarray(cleaned.convert("RGBA"))[:, cut:, 3].max() == 0
print("tiger-prawns: inspected right-edge sliver cleared")
