"""Give public media and shared styles stable URLs until their bytes change."""
from functools import lru_cache
from hashlib import sha256
from pathlib import Path

_ROOT = Path(__file__).resolve().parents[1]


@lru_cache(maxsize=None)
def versioned(path):
    if not path.startswith(('/assets/', '/saw/assets/')) or '..' in path.split('/'):
        raise ValueError(f'Expected a local web asset: {path}')
    checksum = sha256((_ROOT / path[1:]).read_bytes()).hexdigest()[:12]
    return f'{path}?v={checksum}'
