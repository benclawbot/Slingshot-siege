"""Reconstruct the verified, playable standalone game from its 19 parts."""
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EXPECTED = "9d724112ebbf3b391cab1757b2bbc08667c82dd944bd2d8729a31676b7e9a3a9"


def assemble(root=ROOT):
    data = b"".join((root / "game-parts" / f"part-{i:02d}.txt").read_bytes()
                    for i in range(19))
    if hashlib.sha256(data).hexdigest() != EXPECTED:
        raise SystemExit("Game integrity check failed; standalone HTML not written.")
    (root / "Slingshot-Siege-Standalone.html").write_bytes(data)
    print("Verified standalone HTML written.")


if __name__ == "__main__":
    assemble()
