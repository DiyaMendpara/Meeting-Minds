from __future__ import annotations

import shutil
import sys
from datetime import datetime
from pathlib import Path


def main() -> int:
    if len(sys.argv) != 3:
        print("Usage: python tools/replace_mmdocx.py <formatted.docx> <mmdocx.docx>")
        return 2

    formatted = Path(sys.argv[1]).expanduser().resolve()
    target = Path(sys.argv[2]).expanduser().resolve()

    if not formatted.exists():
        print(f"Formatted file not found: {formatted}")
        return 1
    if not target.exists():
        print(f"Target file not found: {target}")
        return 1

    ts = datetime.now().strftime("%Y%m%d-%H%M%S")
    backup = target.with_name(f"{target.stem}.backup-{ts}{target.suffix}")

    shutil.copy2(target, backup)
    shutil.copy2(formatted, target)

    print(f"Backed up original to: {backup}")
    print(f"Replaced target with formatted: {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

