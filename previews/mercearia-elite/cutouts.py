"""Extract and validate the nine product photographs from each original sheet."""
from io import BytesIO

import numpy as np
from PIL import Image, ImageOps
from scipy.ndimage import binary_dilation, binary_fill_holes, label


def extract_sheet(original, ids, output, *, legacy=False, png_directory=None):
    if len(ids) != 9 or len(set(ids)) != 9:
        raise ValueError("A sheet must identify nine distinct menu items")
    with Image.open(BytesIO(original)) as image:
        if not image.has_transparency_data:
            raise ValueError("The original sheet has no transparency channel")
        pixels = np.array(image.convert("RGBA"))
    alpha = pixels[:, :, 3]
    for threshold in ([10] if legacy else [10, 64, 128, 180]):
        labels, _ = label(alpha > threshold, structure=np.ones((3, 3), dtype=bool))
        counts = np.bincount(labels.ravel())
        counts[0] = 0
        if np.count_nonzero(counts > alpha.size * .007) == 9:
            break
    else:
        raise ValueError("The original sheet does not contain nine separate products")
    components = []
    for component in np.argsort(counts)[-9:]:
        if not counts[component]:
            raise ValueError("The original sheet has fewer than nine separate products")
        ys, xs = np.nonzero(labels == component)
        left, top, right, bottom = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        components.append((component, left, top, right, bottom))
    components.sort(key=lambda box: (box[2] + box[4]) / 2)
    ordered = []
    for start in range(0, 9, 3):
        ordered.extend(sorted(components[start:start + 3], key=lambda box: box[1]))
    height, width = alpha.shape
    for index, (id_, (component, left, top, right, bottom)) in enumerate(zip(ids, ordered)):
        if not legacy:
            row, column = divmod(index, 3)
            center_x = (left + right) / 2
            center_y = (top + bottom) / 2
            if int(center_x * 3 / width) != column or int(center_y * 3 / height) != row:
                raise ValueError(f"{id_}: product is not centered in its assigned cell")
            if min(left, top, width - right, height - bottom) < 1:
                raise ValueError(f"{id_}: product touches the original canvas edge")
        if threshold > 10:
            left, top = max(0, left - 2), max(0, top - 2)
            right, bottom = min(width, right + 2), min(height, bottom + 2)
        crop = pixels[top:bottom, left:right].copy()
        local_labels = labels[top:bottom, left:right]
        mask = binary_fill_holes(local_labels == component)
        if threshold > 10:
            mask |= binary_dilation(mask, iterations=2) & (local_labels == 0)
        # Some transparent exports quantize opaque pixels to 252–254. Use the
        # solid interior plateau, keeping proportional coverage on soft edges.
        solid_alpha = int(round(np.percentile(crop[:, :, 3][mask], 90)))
        if solid_alpha < 230:
            raise ValueError(f"{id_}: foreground is unexpectedly translucent ({solid_alpha})")
        restored = np.rint(crop[:, :, 3].astype(np.float32) * (255 / solid_alpha))
        crop[:, :, 3] = np.where(mask, np.clip(restored, 0, 255), 0).astype(np.uint8)
        image = ImageOps.expand(Image.fromarray(crop), border=16, fill=(0, 0, 0, 0))
        validate_cutout(image, id_)
        if png_directory is not None:
            png_directory.mkdir(parents=True, exist_ok=True)
            image.save(png_directory / f"{id_}.png", optimize=True)
        product = output / f"{id_}.webp"
        image.save(product, quality=91, alpha_quality=100, method=5)
        with Image.open(product) as optimized:
            validate_cutout(optimized, id_)


def validate_cutout(image, id_):
    width, height = image.size
    alpha = image.getchannel("A")
    bounds = alpha.getbbox()
    if min(width, height) < 120 or max(width, height) > 1024:
        raise ValueError(f"{id_}: invalid cutout dimensions {image.size}")
    if alpha.getextrema() != (0, 255):
        raise ValueError(f"{id_}: expected transparent margins and opaque foreground")
    if min(bounds[0], bounds[1], width - bounds[2], height - bounds[3]) < 12:
        raise ValueError(f"{id_}: there is insufficient clear space around the product")
