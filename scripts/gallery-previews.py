# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow"]
# ///
"""Prepare optional gallery assets with `uv run scripts/gallery-previews.py`."""

import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
STATIC = ROOT / 'static'
PREVIEWS = STATIC / 'images/news-bosch/previews'


def main() -> None:
    """Create missing previews for the local archive, leaving originals intact.

    No arguments or return value. For example, run after adding a new edition.
    To refresh a replaced painting, remove its corresponding preview first.
    """
    PREVIEWS.mkdir(exist_ok=True)
    for entry in json.loads((ROOT / 'src/lib/newsBosch.json').read_text()):
        target = PREVIEWS / f'{entry["date"]}.webp'
        if target.exists():
            continue
        source = STATIC / entry['image'].lstrip('/')
        with Image.open(source) as image:
            image.thumbnail((760, 760), Image.Resampling.LANCZOS)
            encoded = target.with_suffix('.tmp')
            image.save(encoded, format='WEBP', quality=79, method=3)
            encoded.replace(target)


if __name__ == '__main__':
    main()
