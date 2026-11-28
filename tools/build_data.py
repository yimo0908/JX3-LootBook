#!/usr/bin/env python3
"""Convert 秘境特殊掉落.xlsx into a static JS data file for the GitHub Pages site.

Usage:
    python tools/build_data.py

Reads the workbook next to the project root and writes assets/js/data.js.
The generated file defines a global `LOOT_DATA` object, so it works when the
page is opened directly from disk (file://) as well as on GitHub Pages.
"""

from __future__ import annotations

import json
from copy import deepcopy
from datetime import datetime
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "秘境特殊掉落.xlsx"
OUTPUT = ROOT / "assets" / "js" / "data.js"

# Main table columns (1-based): A version, B dungeon, C boss, D part,
# E special drop, F variant. Columns G/H are helper flags and are ignored.
MAIN_COLS = {"version": 1, "dungeon": 2, "boss": 3, "part": 4, "name": 5, "variant": 6}
# Side table columns: J version, K dungeon, L boss, M accessory.
SIDE_COLS = {"version": 10, "dungeon": 11, "boss": 12, "name": 13}


def clean(value) -> str:
    """Normalize a cell value into a display string."""
    if value is None:
        return ""
    return str(value).strip()


def is_note(value: str) -> bool:
    """Distinguish prose notes in the variant column from actual variant items."""
    return value.startswith("（") or value.startswith("(")


def main_rows(ws) -> list[dict]:
    """Read the main table with forward-filled version/dungeon/boss columns."""
    carried = {"version": "", "dungeon": "", "boss": ""}
    rows = []
    for r in range(2, ws.max_row + 1):
        cells = {key: clean(ws.cell(row=r, column=col).value) for key, col in MAIN_COLS.items()}
        for key in carried:
            if cells[key]:
                carried[key] = cells[key]
            else:
                cells[key] = carried[key]
        if not cells["name"]:
            continue
        rows.append({"row": r, **cells})
    return rows


def side_rows(ws) -> list[dict]:
    """Read the 忆兮·十周年出品 side table with forward-filled context."""
    carried = {"version": "", "dungeon": "", "boss": ""}
    rows = []
    for r in range(2, ws.max_row + 1):
        cells = {key: clean(ws.cell(row=r, column=col).value) for key, col in SIDE_COLS.items()}
        for key in carried:
            if cells[key]:
                carried[key] = cells[key]
            else:
                cells[key] = carried[key]
        if not cells["name"]:
            continue
        rows.append({"row": r, **cells})
    return rows


def build_items(rows: list[dict], start_id: int, side: bool = False) -> tuple[list[dict], int]:
    """Expand each source row into one or two independently checkable items."""
    items = []
    next_id = start_id
    for row in rows:
        base_name = row["name"]
        variant = "" if side else row["variant"]
        note = ""
        if variant and is_note(variant):
            note = variant.replace("\n", " ")
            variant = ""

        common = {
            "boss": row["boss"],
            "part": row["part"] if not side else "",
        }
        items.append(
            {
                "id": next_id,
                "name": base_name,
                "star": "★" in base_name,
                "variant": False,
                "note": note,
                **common,
            }
        )
        next_id += 1

        if variant:
            items.append(
                {
                    "id": next_id,
                    "name": variant,
                    "star": "★" in variant,
                    "variant": True,
                    "note": f"改款 · 对应 {base_name}",
                    **common,
                }
            )
            next_id += 1
    return items, next_id


def group_rows(rows: list[dict], items: list[dict]) -> list[dict]:
    """Group expanded items by (version, dungeon) while preserving source order.

    A new group starts whenever the version or dungeon changes, so repeated
    dungeon names in different versions stay separate.
    """
    groups = []
    idx = 0
    for row in rows:
        variant = row.get("variant", "")
        count = 1 + (0 if variant == "" or is_note(variant) else 1)
        if not groups or groups[-1]["title"] != row["dungeon"]:
            groups.append({"title": row["dungeon"], "items": []})
        groups[-1]["items"].extend(deepcopy(items[idx : idx + count]))
        idx += count
    assert idx == len(items), (idx, len(items))
    return groups


def main() -> None:
    wb = openpyxl.load_workbook(SOURCE, data_only=True)
    ws = wb["挂件表"]

    mrows = main_rows(ws)
    srows = side_rows(ws)
    mitems, next_id = build_items(mrows, 1)
    sitems, _ = build_items(srows, next_id, side=True)

    sgroups = group_rows(srows, sitems)

    # Build sections with version context directly from source rows.
    sections = []
    row_ptr = 0
    item_ptr = 0
    sec_idx = 0
    while row_ptr < len(mrows):
        version = mrows[row_ptr]["version"]
        dungeon = mrows[row_ptr]["dungeon"]
        sec_idx += 1
        section = {
            "id": f"v{sec_idx}",
            "title": version,
            "kind": "version",
            "groups": [],
        }
        while row_ptr < len(mrows) and mrows[row_ptr]["version"] == version:
            # Consume all source rows belonging to the current dungeon run.
            group_items = []
            while row_ptr < len(mrows) and mrows[row_ptr]["version"] == version and mrows[row_ptr]["dungeon"] == dungeon:
                row = mrows[row_ptr]
                variant = row.get("variant", "")
                count = 1 + (0 if variant == "" or is_note(variant) else 1)
                group_items.extend(deepcopy(mitems[item_ptr : item_ptr + count]))
                item_ptr += count
                row_ptr += 1
            section["groups"].append(
                {
                    "id": f"v{sec_idx}-g{len(section['groups']) + 1}",
                    "title": dungeon,
                    "items": group_items,
                }
            )
            if row_ptr < len(mrows) and mrows[row_ptr]["version"] == version:
                dungeon = mrows[row_ptr]["dungeon"]
        sections.append(section)

    assert item_ptr == len(mitems), (item_ptr, len(mitems))

    sections.append(
        {
            "id": "anniv",
            "title": "忆兮·十周年出品",
            "kind": "anniversary",
            "groups": [
                {
                    "id": "anniv-g1",
                    "title": g["title"],
                    "items": g["items"],
                }
                for g in sgroups
            ],
        }
    )

    all_items = mitems + sitems
    data = {
        "meta": {
            "title": "秘境特殊掉落",
            "subtitle": "剑网3 · 挂件图鉴",
            "source": SOURCE.name,
            "generated": datetime.now().strftime("%Y-%m-%d %H:%M"),
            "counts": {
                "sourceRowsMain": len(mrows),
                "sourceRowsSide": len(srows),
                "items": len(all_items),
                "variants": sum(1 for i in all_items if i["variant"]),
                "starred": sum(1 for i in all_items if i["star"]),
                "sections": len(sections),
            },
        },
        "sections": sections,
    }

    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(
        "/* Generated by tools/build_data.py — do not edit by hand. */\n"
        f"window.LOOT_DATA = {payload};\n",
        encoding="utf-8",
    )

    counts = data["meta"]["counts"]
    print(f"Wrote {OUTPUT.relative_to(ROOT)}")
    print(
        "Rows(main/side): {sourceRowsMain}/{sourceRowsSide}, "
        "items: {items}, variants: {variants}, starred: {starred}, sections: {sections}".format(**counts)
    )


if __name__ == "__main__":
    main()
