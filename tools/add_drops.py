#!/usr/bin/env python3
"""One-shot helper for adding a dungeon group + drops to assets/js/data.js.

This encapsulates the maintainer's established workflow (see CONTRIBUTING.md and
the skill at .dsh/skills/jx3-add-drops/SKILL.md): add a new group directly to
data.js with sequential ids, resolve mergedId/iconId from the JX3Box API, update
meta counts and README counts, refresh item-lookup.js, and validate the result.

It never touches manual-data.js and never commits/pushes.

Usage:
    python tools/add_drops.py --spec <spec.json> [--no-refresh]

Spec JSON (all strings are UTF-8):
    {
      "version": "苍生铸世",            # section id (v10) or exact title
      "title": "浮屠寂庐",              # new group title
      "mode": "raid",                  # raid=团队本, party=小队本, ""=待分类
      "items": [
        {"name": "离殇", "part": "背部", "boss": "东方未暝",
         "star": true, "variant": false,
         "mergedId": "8_46208", "iconId": 28948}
      ]
    }

For each item, mergedId/iconId may be supplied explicitly. When omitted, they
are resolved from the JX3Box item_merged API by strict name match. If a name has
more than one exact candidate, the script stops with a clear message listing the
candidates; add the chosen mergedId to the spec and rerun.

Exit codes: 0 success, 1 error (no files were written on a validation error).
"""
from __future__ import annotations

import argparse
import json
import re
import socket
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "js" / "data.js"
README = ROOT / "README.md"
LOOKUP_SCRIPT = ROOT / "tools" / "prepare_new_items.py"
API = "https://node.jx3box.com/item_merged"

# Field order matches data_format.py so a following format pass is a no-op.
ITEM_FIELDS = ("id", "mergedId", "name", "star", "variant", "note", "boss", "part", "iconId")


def api_json(url: str) -> dict:
    last = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (JX3-LootBook)"})
            with urllib.request.urlopen(req, timeout=25) as response:
                return json.loads(response.read().decode("utf-8"))
        except (urllib.error.URLError, socket.timeout, json.JSONDecodeError) as exc:
            last = exc
            if attempt < 2:
                time.sleep(0.5 * (attempt + 1))
    raise last


def strict_candidates(name: str) -> list[dict]:
    url = f"{API}/name/{urllib.parse.quote(name, safe='')}?strict=1&per=50&page=1"
    data = api_json(url)
    seen: set[str] = set()
    out = []
    for hit in data.get("list", []):
        if hit.get("Name") != name:
            continue
        merged = hit.get("id")
        if not merged or merged in seen:
            continue
        seen.add(merged)
        out.append({
            "mergedId": merged,
            "uiId": hit.get("UiID"),
            "source": hit.get("Source"),
            "iconId": hit.get("IconID"),
        })
    return out


def icon_by_id(merged: str) -> int | None:
    url = f"{API}/id/{merged}?per=50&page=1"
    data = api_json(url)
    for item in data.get("list", []):
        if item.get("id") == merged:
            return item.get("IconID")
    return None


def load_data() -> dict:
    script = (
        "const fs=require('fs'),vm=require('vm');"
        "const ctx={window:{}};vm.createContext(ctx);"
        f"vm.runInContext(fs.readFileSync({json.dumps(str(DATA))},'utf8'),ctx);"
        "process.stdout.write(JSON.stringify(ctx.window.LOOT_DATA));"
    )
    return json.loads(subprocess.check_output(["node", "-e", script], cwd=ROOT).decode("utf-8"))


def write_data(data: dict) -> None:
    """Use the repo's canonical writer so formatting stays one-item-per-line."""
    sys.path.insert(0, str(ROOT / "tools"))
    import data_format
    data_format.write(DATA, data)


def all_items(data: dict) -> list[dict]:
    return [i for s in data["sections"] for g in s["groups"] for i in g["items"]]


def find_section(data: dict, ref: str) -> dict:
    for section in data["sections"]:
        if section["id"].lower() == ref.lower() or section["title"] == ref:
            return section
    raise SystemExit(
        f"找不到版本：{ref!r}。已有版本："
        + ", ".join(f"{s['id']}={s['title']}" for s in data["sections"])
    )


def next_group_id(section: dict) -> str:
    prefix = f"{section['id']}-g"
    used = {g["id"] for g in section["groups"]}
    n = 1
    while f"{prefix}{n}" in used:
        n += 1
    return f"{prefix}{n}"


def resolve_item(raw: dict) -> dict:
    name = str(raw.get("name", "")).strip()
    if not name:
        raise SystemExit(f"条目缺少 name：{raw}")
    merged = str(raw.get("mergedId", "") or "").strip()
    icon = raw.get("iconId")

    if not merged or not isinstance(merged, str) or "_" not in merged:
        candidates = strict_candidates(name)
        if len(candidates) == 1:
            merged = candidates[0]["mergedId"]
            if icon is None:
                icon = candidates[0]["iconId"]
        elif len(candidates) > 1:
            listing = "; ".join(
                f"{c['mergedId']} (来源 {c['source']}, UiID {c['uiId']}, 图标 {c['iconId']})"
                for c in candidates
            )
            raise SystemExit(
                f"「{name}」有 {len(candidates)} 个同名合表候选，需人工选择：{listing}。"
                "请在 spec 该项填入 mergedId（必要时同时填 iconId）后重跑。"
            )
        else:
            print(f"警告：JX3Box 未找到「{name}」的同名条目，将留空 mergedId 供页面手动填写")
            merged = ""

    if merged and icon is None:
        icon = icon_by_id(merged)
    if icon is not None:
        try:
            icon = int(icon)
        except (TypeError, ValueError):
            icon = None

    return {
        "name": name,
        "part": str(raw.get("part", "") or ""),
        "boss": str(raw.get("boss", "") or ""),
        "star": bool(raw.get("star", False)),
        "variant": bool(raw.get("variant", False)),
        "note": str(raw.get("note", "") or ""),
        "mergedId": merged,
        "iconId": icon,
    }


def update_readme(items_total: int, sections_total: int) -> None:
    text = README.read_text(encoding="utf-8")
    original = text
    text, n1 = re.subn(r"主数据源（\d+ 条", f"主数据源（{items_total} 条", text)
    text, n2 = re.subn(r"\d+ 个章节、\d+ 个条目", f"{sections_total} 个章节、{items_total} 个条目", text)
    if text != original:
        README.write_text(text, encoding="utf-8")
    print(f"README 计数更新：data.js {n1} 处，功能条目 {n2} 处 → {items_total} 条 / {sections_total} 章节")


def validate(section_ref: str, title: str, gid: str, names: list[str]) -> None:
    subprocess.run(["node", "--check", str(DATA)], cwd=ROOT, check=True)
    fresh = load_data()
    items = all_items(fresh)
    counts = fresh["meta"]["counts"]
    ids = [i["id"] for i in items]
    if len(ids) != len(set(ids)):
        raise SystemExit("校验失败：data.js 中存在重复 item id")
    if counts["items"] != len(items):
        raise SystemExit(f"校验失败：meta.items={counts['items']} 与实际 {len(items)} 不一致")
    if counts["starred"] != sum(1 for i in items if i.get("star")):
        raise SystemExit("校验失败：meta.starred 不一致")
    if counts["variants"] != sum(1 for i in items if i.get("variant")):
        raise SystemExit("校验失败：meta.variants 不一致")
    section = find_section(fresh, section_ref)
    group = next((g for g in section["groups"] if g["id"] == gid and g["title"] == title), None)
    if group is None:
        raise SystemExit(f"校验失败：新副本组 {gid} 不存在")
    group_names = [i["name"] for i in group["items"]]
    missing = [n for n in names if n not in group_names]
    if missing:
        raise SystemExit(f"校验失败：副本组 {gid} 缺少掉落 {missing}")
    print(f"校验通过：node --check / {len(items)} 条 / id 唯一 / 新组 {gid} 含 {len(group['items'])} 件")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--spec", required=True, help="JSON spec 文件路径")
    parser.add_argument("--no-refresh", action="store_true", help="跳过 item-lookup.js 刷新（联网慢时用）")
    args = parser.parse_args()

    spec = json.loads(Path(args.spec).read_text(encoding="utf-8"))
    data = load_data()
    section = find_section(data, str(spec["version"]))
    title = str(spec["title"]).strip()
    if not title:
        raise SystemExit("spec 缺少 title")
    if any(g["title"] == title for g in section["groups"]):
        raise SystemExit(f"版本 {section['title']} 下已存在副本「{title}」，请改用 CONTRIBUTING.md 的新增方式或换名")

    gid = next_group_id(section)
    next_id = max((i.get("id", 0) for i in all_items(data)), default=0) + 1

    resolved = [resolve_item(r) for r in spec["items"]]
    items = []
    for item in resolved:
        record = {"id": next_id}
        record.update({k: item[k] for k in ITEM_FIELDS if k != "id"})
        items.append(record)
        print(f"  新增 id {next_id}: {item['name']} / {item['part']} / {item['boss']} "
              f"→ {item['mergedId'] or '(留空)'} 图标 {item['iconId']}")
        next_id += 1

    group = {"id": gid, "title": title, "items": items}
    mode = str(spec.get("mode", "") or "")
    if mode in ("raid", "party"):
        group["mode"] = mode
    section["groups"].append(group)

    items_all = all_items(data)
    counts = data["meta"]["counts"]
    counts["items"] = len(items_all)
    counts["starred"] = sum(1 for i in items_all if i.get("star"))
    counts["variants"] = sum(1 for i in items_all if i.get("variant"))
    counts["sections"] = len(data["sections"])
    data["meta"]["generated"] = time.strftime("%Y-%m-%d %H:%M", time.localtime())

    write_data(data)
    update_readme(counts["items"], counts["sections"])
    validate(str(spec["version"]), title, gid, [i["name"] for i in resolved])

    if not args.no_refresh:
        print("刷新 item-lookup.js ...")
        subprocess.run([sys.executable, str(LOOKUP_SCRIPT)], cwd=ROOT, check=True)

    print(f"\n完成：向 {section['title']} 新增副本组 {gid}「{title}」，{len(items)} 件掉落。")
    print("未提交、未 push。请 git diff 复核后自行提交。")


if __name__ == "__main__":
    sys.exit(main())
