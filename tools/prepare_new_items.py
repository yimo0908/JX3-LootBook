#!/usr/bin/env python3
"""Resolve merged IDs for manually added items and refresh the local lookup index.

Run after editing assets/js/manual-data.js:

    python tools/prepare_new_items.py

For each item without a valid mergedId:
- a single exact API match is filled in automatically;
- conflicting or missing matches are reported and left for manual entry in
  manual-data.js (or in the page via the "填写合表ID" button).

The script also rewrites assets/js/item-lookup.js from the current data files.

Speed: by default the existing item-lookup.js is reused as a cache, so only
names that are not yet indexed are queried. Adding one or two items therefore
takes about a second. Requests are sent concurrently (MAX_WORKERS at once).
Use --refresh to re-query every name from scratch, e.g. when the upstream
catalogue changed or the index needs a full rebuild.
"""
from __future__ import annotations

import argparse
import json
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "js" / "data.js"
MANUAL = ROOT / "assets" / "js" / "manual-data.js"
LOOKUP = ROOT / "assets" / "js" / "item-lookup.js"
API = "https://node.jx3box.com/item_merged"
MAX_WORKERS = 8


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
    """GET JSON with a short retry for transient network errors."""
    last_error = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (JX3-LootBook)"})
            with urllib.request.urlopen(req, timeout=25) as response:
                return json.loads(response.read().decode("utf-8"))
        except (urllib.error.URLError, socket.timeout, json.JSONDecodeError) as exc:
            last_error = exc
            if attempt < 2:
                time.sleep(0.5 * (attempt + 1))
    raise last_error


def name_url(name: str) -> str:
    return f"{API}/name/{urllib.parse.quote(name, safe='')}?strict=1&per=50&page=1"


def id_url(ids: list[str]) -> str:
    return f"{API}/id/{','.join(ids)}?per=50&page=1"


def exact_hits(name: str) -> list[dict]:
    data = api_json(name_url(name))
    return [x for x in data.get("list", []) if x.get("Name") == name]


def resolve_name(name: str) -> tuple[str, list[dict]]:
    """Return (name, unique candidates) for one item name."""
    seen: set[str] = set()
    unique = []
    for hit in exact_hits(name):
        merged = hit.get("id")
        if merged and merged not in seen:
            seen.add(merged)
            unique.append({
                "mergedId": merged,
                "uiId": hit.get("UiID"),
                "source": hit.get("Source"),
            })
    return name, unique


def resolve_icons(chunk: list[str]) -> dict[str, int | None]:
    """Return {mergedId: IconID} for one batch of merged IDs."""
    data = api_json(id_url(chunk))
    return {item["id"]: item.get("IconID") for item in data.get("list", [])}


def load_existing_index() -> tuple[dict, dict]:
    """Load cached candidates/icons from item-lookup.js; tolerate a missing or broken file."""
    if not LOOKUP.exists():
        return {}, {}
    try:
        index = load_js_json(LOOKUP, "ITEM_LOOKUP")
        return index.get("items", {}), index.get("icons", {})
    except Exception:
        return {}, {}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--refresh", action="store_true",
        help="忽略现有索引缓存，重新查询所有名称并全量重建 item-lookup.js",
    )
    args = parser.parse_args()

    base = load_js_json(DATA, "LOOT_DATA")
    manual = load_js_json(MANUAL, "MANUAL_LOOT_DATA")
    if not isinstance(manual, list):
        raise SystemExit("manual-data.js 中的 MANUAL_LOOT_DATA 必须是数组")

    base_items = [i for s in base["sections"] for g in s["groups"] for i in g["items"]]
    names = sorted({i["name"] for i in base_items} | {e.get("item", {}).get("name", "") for e in manual} - {""})

    # Reuse the on-disk index as a cache; only query names we don't know yet.
    candidates, icons = ({}, {}) if args.refresh else load_existing_index()
    todo_names = [n for n in names if n not in candidates]
    mode = "全量（--refresh）" if args.refresh else "增量"
    print(f"物品名称 {len(names)} 个，需查询 {len(todo_names)} 个（{mode}）...")

    if todo_names:
        with ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
            for name, unique in pool.map(resolve_name, todo_names):
                # 缓存空结果，避免下次增量时重复查询「接口无同名」的名称。
                candidates[name] = unique
        print(f"名称查询完成，候选索引共 {len(candidates)} 条")

    # Collect merged IDs that still need an icon (indexed ones are reused).
    needed: set[str] = set()
    for group in candidates.values():
        for candidate in group:
            merged = candidate["mergedId"]
            if merged and merged not in icons:
                needed.add(merged)
    for entry in manual:
        merged = entry.get("mergedId") or (entry.get("item") or {}).get("mergedId")
        if merged and isinstance(merged, str) and merged not in icons:
            needed.add(merged)

    unique_ids = sorted(needed)
    chunks = [unique_ids[i:i + 50] for i in range(0, len(unique_ids), 50)]
    if chunks:
        with ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
            for result in pool.map(resolve_icons, chunks):
                icons.update(result)
        print(f"图标查询完成，补查 {len(unique_ids)} 个")

    # Fill in mergedId / iconId for manual entries.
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
