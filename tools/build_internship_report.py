from __future__ import annotations

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH


@dataclass(frozen=True)
class Para:
    idx: int
    text: str
    style: str


def _load_paras(paragraphs_json: Path) -> list[Para]:
    data = json.loads(paragraphs_json.read_text(encoding="utf-8"))
    out: list[Para] = []
    for i, p in enumerate(data.get("paragraphs", [])):
        text = (p.get("text") or "").strip()
        style = (p.get("style") or "").strip()
        if not text:
            continue
        out.append(Para(idx=i, text=text, style=style))
    return out


def _add_centered(doc: Document, text: str, bold: bool = False) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.bold = bold


def _add_heading(doc: Document, text: str, level: int) -> None:
    doc.add_heading(text, level=level)


def _add_paras(doc: Document, paras: Iterable[Para], used: set[int]) -> None:
    for para in paras:
        if para.idx in used:
            continue
        # Preserve content verbatim; only normalize line breaks into separate paragraphs.
        chunks = [c.strip() for c in para.text.splitlines() if c.strip()]
        if not chunks:
            continue
        for chunk in chunks:
            doc.add_paragraph(chunk)
        used.add(para.idx)


def _find_by_heading(paras: list[Para], heading_regex: str) -> tuple[int | None, int | None]:
    pat = re.compile(heading_regex, re.IGNORECASE)
    hits = [i for i, p in enumerate(paras) if pat.fullmatch(p.text.strip())]
    if not hits:
        return None, None
    start = hits[0]
    end = hits[1] if len(hits) > 1 else None
    return start, end


def _find_by_heading_occurrence(
    paras: list[Para], heading_regex: str, occurrence: int
) -> tuple[int | None, int | None]:
    """
    Find the Nth occurrence (0-based) of a heading and return (start, next_start).
    """
    pat = re.compile(heading_regex, re.IGNORECASE)
    hits = [i for i, p in enumerate(paras) if pat.fullmatch(p.text.strip())]
    if len(hits) <= occurrence:
        return None, None
    start = hits[occurrence]
    end = hits[occurrence + 1] if len(hits) > occurrence + 1 else None
    return start, end


def _slice_between(paras: list[Para], start_idx: int | None, end_idx: int | None) -> list[Para]:
    if start_idx is None:
        return []
    if end_idx is None:
        return paras[start_idx:]
    return paras[start_idx:end_idx]


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: python tools/build_internship_report.py <mmdocx.paragraphs.json> [out.docx]")
        return 2

    src = Path(sys.argv[1]).expanduser().resolve()
    out = (
        Path(sys.argv[2]).expanduser().resolve()
        if len(sys.argv) >= 3
        else src.parent / "Internship_Report_Formatted.docx"
    )

    paras = _load_paras(src)
    used: set[int] = set()

    doc = Document()

    # --- Front matter (template-driven) ---
    _add_centered(doc, "<<Internship Report Title>>", bold=True)
    doc.add_paragraph()
    _add_centered(doc, "Internship Report", bold=True)
    doc.add_paragraph()
    _add_centered(doc, "Submitted in partial fulfillment of the requirements", bold=False)
    _add_centered(doc, "For the degree of", bold=False)
    _add_centered(doc, "Master of Computer Application", bold=True)
    doc.add_paragraph()
    _add_centered(doc, "By", bold=True)
    _add_centered(doc, "[NAME OF STUDENT]", bold=False)
    _add_centered(doc, "[STUDENT ROLL NO.]", bold=False)
    doc.add_page_break()

    _add_heading(doc, "CERTIFICATE", 1)
    doc.add_paragraph(
        "This is to certify that the Internship project entitled \"[Project Title]\" submitted by "
        "[NAME OF STUDENT (ROLL NO.)] towards the partial fulfillment of the requirements for the "
        "degree of Master of Computer Application of Nirma University is the record of work carried "
        "out by him/her under my supervision and guidance. In my opinion, the submitted work has "
        "reached a level required for being accepted for examination."
    )
    doc.add_paragraph()
    doc.add_paragraph("[NAME OF FACULTY]")
    doc.add_paragraph("[DESIGNATION OF FACULTY]")
    doc.add_paragraph("Computer Science and Engineering Dept., Institute of Technology, Nirma University, Ahmedabad")
    doc.add_page_break()

    _add_heading(doc, "COMPANY CERTIFICATE", 1)
    doc.add_paragraph("The company certificate must be on company letter head with following mandatory information:")
    doc.add_paragraph("Student name")
    doc.add_paragraph("Student roll no")
    doc.add_paragraph("Project title")
    doc.add_paragraph("Project duration (in form of dates)")
    doc.add_paragraph("Name of external guide")
    doc.add_paragraph("Signature of external guide with company stamp / seal")
    doc.add_page_break()

    _add_heading(doc, "Statement of Originality", 1)
    doc.add_paragraph(
        "I, ______________ , Roll no: __________, give undertaking that the Internship Project entitled "
        "\"Project title\" submitted by me, towards the partial fulfilment of the requirements for the "
        "degree of Master of Computer Application of Institute of Technology, Nirma University, Ahmedabad, "
        "contains no material that has been awarded for any degree or diploma in any university or school "
        "in any territory to the best of my knowledge. It is the original work carried out by me and I "
        "give assurance that no attempt of plagiarism has been made. It contains no material that is "
        "previously published or written, except where reference has been made. I understand that in the "
        "event of any similarity found subsequently with any published work or any dissertation work "
        "elsewhere; it will result in severe disciplinary action."
    )
    doc.add_paragraph()
    doc.add_paragraph("Signature of Student")
    doc.add_paragraph("Date:")
    doc.add_paragraph("Place:")
    doc.add_paragraph("Endorsed by")
    doc.add_paragraph("Project Guide Name")
    doc.add_paragraph("(Signature of Guide)")
    doc.add_page_break()

    _add_heading(doc, "ACKNOWLEDGEMENT", 1)
    doc.add_paragraph(
        "[Write acknowledgement in your own words here. Include the names of the people (faculty, friends, "
        "guides, etc.) who contributed to the internship/project work.]"
    )
    doc.add_page_break()

    _add_heading(doc, "ABSTRACT / OUTLINE", 1)
    doc.add_paragraph(
        "[Write an abstract highlighting objective, scope, preliminary work carried out, and important findings.]"
    )
    doc.add_page_break()

    _add_heading(doc, "CONTENTS", 1)
    doc.add_paragraph("[To be auto-generated in MS Word using References → Table of Contents]")
    doc.add_page_break()

    _add_heading(doc, "LIST OF FIGURES", 1)
    doc.add_paragraph("[No diagrams included yet. This list can be generated once figures are added.]")
    doc.add_page_break()

    _add_heading(doc, "LIST OF TABLES", 1)
    doc.add_paragraph("[This list can be generated once tables are added.]")
    doc.add_page_break()

    # --- Chapter 1: Introduction (+ company + system + project profile per template) ---
    _add_heading(doc, "Chapter 1: Introduction", 1)

    # The draft contains "Introduction" in the Table of Contents and later as a real section.
    # Prefer the second occurrence if available.
    intro_start, intro_end = _find_by_heading_occurrence(paras, r"Introduction", occurrence=1)
    if intro_start is None:
        intro_start, intro_end = _find_by_heading(paras, r"Introduction")
    intro_slice = _slice_between(paras, intro_start, intro_end)
    _add_paras(doc, intro_slice, used)

    _add_heading(doc, "ABOUT THE COMPANY", 2)
    doc.add_paragraph(
        "[Add your internship company introduction here: company background, services/products, domain, size, "
        "and the unit/department you worked with. Existing draft content did not include company details, so "
        "this section is added as required by the format.]"
    )
    doc.add_paragraph("[Quality policy: ...]")
    doc.add_paragraph("[Communication: ...]")
    doc.add_paragraph("[Resources: ...]")

    _add_heading(doc, "THE SYSTEM", 2)
    doc.add_paragraph("[Definition of system: ...]")
    doc.add_paragraph("[Purpose and objectives: ...]")
    doc.add_paragraph("[About present system: ...]")
    doc.add_paragraph("[Proposed system: ...]")

    _add_heading(doc, "PROJECT PROFILE", 2)
    # Preserve the draft's cover metadata inside the report body (project profile),
    # so it doesn't end up only in the "leftovers" appendix.
    toc_start, _ = _find_by_heading(paras, r"Table of Contents")
    pre_toc = paras[: toc_start] if toc_start is not None else paras[:20]
    _add_paras(doc, pre_toc, used)
    doc.add_paragraph("[Project title: ...]")
    doc.add_paragraph("[Scope of project: ...]")
    doc.add_paragraph("[Project team: ...]")
    doc.add_paragraph("[Hardware/Software environment in company: ...]")
    doc.add_page_break()

    # --- Chapter 2: System Analysis (feasibility + requirement analysis) ---
    _add_heading(doc, "Chapter 2: System Analysis", 1)

    _add_heading(doc, "2.1 FEASIBILITY STUDY", 2)
    doc.add_paragraph("[2.1.1 Operational feasibility: ...]")
    doc.add_paragraph("[2.1.2 Technical feasibility: ...]")
    doc.add_paragraph("[2.1.3 Financial and Economical feasibility: ...]")
    doc.add_paragraph("[2.1.4 Handling Infeasible Projects: ...]")

    _add_heading(doc, "2.2 REQUIREMENT ANALYSIS", 2)
    # Pull in relevant existing paragraphs by common PRD headings.
    for heading in ["Users", "Functional Requirements", "Non-Functional Requirements"]:
        s, e = _find_by_heading(paras, re.escape(heading))
        _add_paras(doc, _slice_between(paras, s, e), used)

    _add_heading(doc, "2.3 CONTEXT DIAGRAM", 2)
    doc.add_paragraph("[Diagrams not created yet as requested. This section will be completed later.]")

    _add_heading(doc, "2.4 DATA FLOW DIAGRAMS", 2)
    doc.add_paragraph("[Diagrams not created yet as requested. This section will be completed later.]")
    doc.add_page_break()

    # --- Chapter 3: System Design ---
    _add_heading(doc, "Chapter 3: System Design", 1)
    for heading in ["Project Overview", "System Modules", "Data Model & Entities", "System Workflow", "Phase-wise Development Plan"]:
        s, e = _find_by_heading(paras, re.escape(heading))
        _add_paras(doc, _slice_between(paras, s, e), used)

    _add_heading(doc, "3.1 System Flow", 2)
    doc.add_paragraph("[System flow diagram will be added later. For now, refer to textual workflow above.]")

    _add_heading(doc, "3.2 Entity-Relationship Diagram", 2)
    doc.add_paragraph("[ER diagram not added yet as requested.]")

    _add_heading(doc, "3.3 Data Dictionary", 2)
    doc.add_paragraph("[Add data dictionary for major entities/collections here.]")
    doc.add_page_break()

    # --- Chapter 4: Result and Discussion ---
    _add_heading(doc, "Chapter 4: Result and Discussion", 1)
    doc.add_paragraph(
        "[Describe the developed system’s outputs and completed features (modules implemented, major screens, "
        "APIs, and AI task extraction outcomes). Avoid diagrams for now; screenshots/tables can be added later.]"
    )
    doc.add_paragraph("[Results: ...]")
    doc.add_paragraph("[Discussion: ...]")
    doc.add_page_break()

    # --- Chapter 5: User Manual ---
    _add_heading(doc, "Chapter 5: User Manual", 1)
    doc.add_paragraph("[Menu screens along with description: ...]")
    doc.add_paragraph("[Forms along with description: ...]")
    doc.add_paragraph("[Reports: ...]")
    doc.add_page_break()

    # --- Chapter 6: Testing ---
    _add_heading(doc, "Chapter 6: Testing", 1)
    # If the draft mentions testing, include it verbatim.
    s, e = _find_by_heading(paras, r"Phase 8: Testing & Deployment")
    _add_paras(doc, _slice_between(paras, s, e), used)
    doc.add_paragraph("[Add test cases, test data, and expected vs actual results here.]")
    doc.add_page_break()

    # --- Chapter 7: Future Enhancement ---
    _add_heading(doc, "Chapter 7: Future Enhancement", 1)
    s, e = _find_by_heading(paras, r"10\.\s*Future Enhancements")
    _add_paras(doc, _slice_between(paras, s, e), used)
    doc.add_page_break()

    # --- Appendices + References ---
    _add_heading(doc, "Appendices", 1)
    _add_heading(doc, "Tools used", 2)
    # Keep existing technology stack line(s) if present.
    tech_paras = [p for p in paras if "Technology Stack" in p.text]
    _add_paras(doc, tech_paras, used)
    doc.add_paragraph("[Add additional tools/libraries/services here.]")

    _add_heading(doc, "Additional Material", 2)
    doc.add_paragraph(
        "The following section contains any remaining content from the original draft that did not match a "
        "specific template heading. It is included to ensure no existing content is removed."
    )
    leftovers = [p for p in paras if p.idx not in used]
    _add_paras(doc, leftovers, used)
    doc.add_page_break()

    _add_heading(doc, "References", 1)
    doc.add_paragraph(
        "[List references as paper/article/book titles (avoid raw website URLs here). Put website URLs in an Appendix if needed.]"
    )

    out.parent.mkdir(parents=True, exist_ok=True)
    doc.save(str(out))
    print(f"Wrote formatted report to {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
