"""Reconstruct the exact original standalone game from the repository parts."""
from pathlib import Path
import hashlib

root = Path(__file__).resolve().parent
data = b"".join((root / "game-parts" / f"part-{i:02d}.txt").read_bytes() for i in range(19))
assert hashlib.sha256(data).hexdigest() == "52a1373f2d26ad0854360d070fb35f16ba758fa4705fe38aeec8c33ef1daa436", "Game integrity check failed"
(root / "Slingshot-Siege-Standalone.html").write_bytes(data)
print("Verified standalone HTML written.")
