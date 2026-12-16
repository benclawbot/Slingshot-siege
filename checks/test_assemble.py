"""Rebuilding corrupted parts must never replace a good standalone file."""
import hashlib
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

ROOT = Path(__file__).resolve().parents[1]


class Assembly(unittest.TestCase):
    def test_verified_then_tampered_with_and_without_asserts(self):
        with TemporaryDirectory() as directory:
            root = Path(directory)
            shutil.copy(ROOT / 'assemble.py', root)
            shutil.copytree(ROOT / 'game-parts', root / 'game-parts')
            parts = sorted((root / 'game-parts').glob('part-*.txt'))
            self.assertEqual(len(parts), 19)
            joined = b''.join(f.read_bytes() for f in parts)
            self.assertIn(hashlib.sha256(joined).hexdigest(), (ROOT / 'index.html').read_text())
            output = root / 'Slingshot-Siege-Standalone.html'
            for flags in ([], ['-O']):
                command = [sys.executable, *flags, str(root / 'assemble.py')]
                subprocess.run(command, check=True, capture_output=True)
                self.assertEqual(output.read_bytes(), joined)
                part = parts[6]
                original = part.read_bytes()
                part.write_bytes(bytes([original[0] ^ 1]) + original[1:])
                output.write_bytes(b'previous verified file')
                result = subprocess.run(command, capture_output=True)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn(b'integrity check failed', result.stderr)
                self.assertEqual(output.read_bytes(), b'previous verified file')
                part.write_bytes(original)


if __name__ == '__main__':
    unittest.main()
