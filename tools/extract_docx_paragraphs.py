from __future__ import annotations

import json
import sys
from pathlib import Path

from docx import Document


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python tools/extract_docx_paragraphs.py <path-to-docx> [out.json]")
        return 2

    docx_path = Path(sys.argv[1]).expanduser().resolve()
    out_path = (
        Path(sys.argv[2]).expanduser().resolve()
        if len(sys.argv) >= 3
        else docx_path.with_suffix(".paragraphs.json")
    )

    doc = Document(str(docx_path))
    paras: list[dict[str, str]] = []

    for p in doc.paragraphs:
        text = (p.text or "").strip()
        style = ""
        try:
            style = (p.style.name or "").strip()
        except Exception:
            style = ""
        if not text:
            continue
        paras.append({"text": text, "style": style})

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps({"source": str(docx_path), "paragraphs": paras}, indent=2), encoding="utf-8")
    print(f"Wrote {len(paras)} paragraphs to {out_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
