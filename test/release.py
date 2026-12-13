"""Check the exact set of files and contents for a published SkinCreator release."""
from hashlib import sha256
from pathlib import Path
import json
import sys


def fingerprint(site):
    entries = {}
    for path in sorted(site.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Unexpected symlink: {path}")
        if path.is_file():
            entries[path.relative_to(site).as_posix()] = sha256(path.read_bytes()).hexdigest()
    data = json.dumps(entries, sort_keys=True, separators=(",", ":")).encode()
    return {"files": len(entries), "sha256": sha256(data).hexdigest()}


def verify(site):
    version = json.loads(Path("package.json").read_text())["version"]
    expected = json.loads(Path("reports/release.json").read_text())[version]
    actual = fingerprint(site.resolve(strict=True))
    if actual != expected:
        raise ValueError(f"{version} file mismatch: {actual} expected {expected}")
    print(version, actual, flush=True)
    return actual


if __name__ == "__main__":
    verify(Path(sys.argv[1] if len(sys.argv) > 1 else "dist"))
