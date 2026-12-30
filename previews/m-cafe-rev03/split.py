from pathlib import Path
from math import isqrt
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image

root = Path(__file__).resolve().parent
batch, source, *keys = sys.argv[1:]
size = isqrt(len(keys))
assert size in (2, 3) and size * size == len(keys) == len(set(keys))
with Image.open(source) as image:
    alpha = np.asarray(image.getchannel('A'))
    assert alpha.min() == 0 and alpha.max() >= 250


def seams(projection, radius_ratio):
    length = len(projection)
    cells = [0]
    for position in range(1, size):
        center = length * position / size
        radius = length * radius_ratio
        cells.append(min(range(round(center - radius), round(center + radius)),
                         key=lambda index: (int(projection[index]), abs(index - center))))
    return cells + [length]


def boxes(primary):
    mask = alpha > 30
    transposed = primary == 'columns'
    if transposed:
        mask = mask.T
    major = seams(mask.sum(axis=1), .085)
    found = {}
    for a in range(size):
        start, end = major[a:a + 2]
        minor = seams(mask[start:end, :].sum(axis=0), .095)
        for b in range(size):
            left, right = minor[b:b + 2]
            row, col = (b, a) if transposed else (a, b)
            found[row * size + col] = (start, left, end, right) if transposed else (left, start, right, end)
    return found


def edge_score(cells):
    count = 0
    for left, top, right, bottom in cells.values():
        zone = alpha[top:bottom, left:right] > 45
        count += zone[0].sum() + zone[-1].sum() + zone[:, 0].sum() + zone[:, -1].sum()
    return int(count)


cells = min((boxes('rows'), boxes('columns')), key=edge_score)
assert edge_score(cells) < 70, (batch, edge_score(cells))
for index, key in enumerate(keys):
    x1, y1, x2, y2 = cells[index]
    yy, xx = np.where(alpha[y1:y2, x1:x2] > 24)
    assert len(xx) > 1000, key
    left, top = max(x1, x1 + int(xx.min()) - 6), max(y1, y1 + int(yy.min()) - 6)
    right, bottom = min(x2, x1 + int(xx.max()) + 7), min(y2, y1 + int(yy.max()) + 7)
    target = root / 'site/media' / f'{key}.webp'
    subprocess.run(['magick', source, '-crop', f'{right-left}x{bottom-top}+{left}+{top}', '+repage',
                    '-channel', 'A', '-fx', 'u<=8/255?0:u', '+channel', '-bordercolor', 'none', '-border', '5',
                    '-resize', '620x620>', '-strip', '-quality', '87', '-define', 'webp:alpha-quality=96', str(target)], check=True)
    with Image.open(target) as item:
        assert item.mode == 'RGBA' and item.getchannel('A').getextrema()[0] == 0, key
shutil.copyfile(source, root / 'originais' / f'{batch}.png')
print(batch, len(keys), 'WebP, edge score', edge_score(cells))
