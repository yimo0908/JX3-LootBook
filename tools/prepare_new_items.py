#!/usr/bin/env python3
"""Resolve merged IDs for manually added items and refresh the local lookup index.

Run after editing assets/js/manual-data.js:

    python tools/prepare_new_items.py

For each item without a valid mergedId:
- a single exact API match is filled in automatically;
- conflicting or missing matches are reported and left for manual entry in
  manual-data.js (or in the page via the "填写合表ID" button).

The script also rewrites assets/js/item-lookup.js from the current data files.
"""
from __future__ import annotations

import json
import subprocess
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "js" / "data.js"
MANUAL = ROOT / "assets" / "js" / "manual-data.js"
LOOKUP = ROOT / "assets" / "js" / "item-lookup.js"
API = "https://node.jx3box.com/item_merged"


def load_js_json(path: Path, global_name: str) -> object:
    script = (
        "const fs=require('fs'),vm=require('vm');"
        "const ctx={window:{}};vm.createContext(ctx);"
        f"vm.runInContext(fs.readFileSync({json.dumps(str(path))},'utf8'),ctx);"
        f"process.stdout.write(JSON.stringify(ctx.window.{global_name}));"
    )
    out = subprocess.check_output(["node", "-e", script], cwd=ROOT)
    return json.loads(out.decode("utf-8"))


def api_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (JX3-LootBook)"})
    with urllib.request.urlopen(req, timeout=25) as response:
        return json.loads(response.read().decode("utf-8"))


def name_url(name: str) -> str:
    return f"{API}/name/{urllib.parse.quote(name, safe='')}?strict=1&per=50&page=1"


def id_url(ids: list[str]) -> str:
    return f"{API}/id/{','.join(ids)}?per=50&page=1"


def exact_hits(name: str) -> list[dict]:
    data = api_json(name_url(name))
    return [x for x in data.get("list", []) if x.get("Name") == name]


def icon_map(ids: list[str]) -> dict[str, int | None]:
    result: dict[str, int | None] = {}
    unique = sorted({i for i in ids if i})
    for start in range(0, len(unique), 50):
        chunk = unique[start:start + 50]
        data = api_json(id_url(chunk))
        for item in data.get("list", []):
            result[item["id"]] = item.get("IconID")
    return result


def main() -> None:
    base = load_js_json(DATA, "LOOT_DATA")
    manual = load_js_json(MANUAL, "MANUAL_LOOT_DATA")
    if not isinstance(manual, list):
        raise SystemExit("manual-data.js 中的 MANUAL_LOOT_DATA 必须是数组")

    base_items = [i for s in base["sections"] for g in s["groups"] for i in g["items"]]
    names = sorted({i["name"] for i in base_items} | {e.get("item", {}).get("name", "") for e in manual} - {""})
    print(f"查询 {len(names)} 个物品名称...")

    candidates: dict[str, list[dict]] = {}
    for name in names:
        hits = exact_hits(name)
        seen: set[str] = set()
        unique = []
        for hit in hits:
            merged = hit.get("id")
            if merged and merged not in seen:
                seen.add(merged)
                unique.append({
                    "mergedId": merged,
                    "uiId": hit.get("UiID"),
                    "source": hit.get("Source"),
                })
        if unique:
            candidates[name] = unique

    icons = icon_map([c["mergedId"] for group in candidates.values() for c in group])
    for entry in manual:
        item = entry.get("item") or {}
        name = item.get("name", "")
        merged = entry.get("mergedId") or item.get("mergedId")
        if not merged or not isinstance(merged, str) or "_" not in merged:
            found = candidates.get(name, [])
            if len(found) == 1:
                item["mergedId"] = found[0]["mergedId"]
                item["iconId"] = icons.get(found[0]["mergedId"])
                print(f"自动填写：{name} → {item['mergedId']}")
            elif len(found) > 1:
                print(f"冲突需手动填写：{name} → {', '.join(c['mergedId'] for c in found)}")
            else:
                print(f"未找到，需手动填写：{name}")
        else:
            item["mergedId"] = merged
            if not item.get("iconId"):
                item["iconId"] = icons.get(merged)
        entry["item"] = item

    # Preserve the hand-written header comment above the assignment.
    text = MANUAL.read_text(encoding="utf-8")
    # 只切真实赋值语句，避免匹配到文件头注释里的示例。
    prefix = text.split("\nwindow.MANUAL_LOOT_DATA =", 1)[0] + "\n"
    payload = json.dumps(manual, ensure_ascii=False, indent=2)
    MANUAL.write_text(prefix + "window.MANUAL_LOOT_DATA = " + payload + ";\n", encoding="utf-8")

    index = {"items": candidates, "icons": icons}
    lookup = (
        "/*\n"
        " * 物品名称 → JX3Box 合表ID 候选索引（由 tools/prepare_new_items.py 自动生成）。\n"
        " * 用于新增物品时自动匹配合表ID；同名多条时列出候选供人工选择。\n"
        " * 请勿手动修改。\n"
        " */\n"
        "window.ITEM_LOOKUP = " + json.dumps(index, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    LOOKUP.write_text(lookup, encoding="utf-8")
    print(f"已更新 {MANUAL.relative_to(ROOT)} 和 {LOOKUP.relative_to(ROOT)}")


if __name__ == "__main__":
    sys.exit(main())
