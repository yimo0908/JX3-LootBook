#!/usr/bin/env python3
"""One-time content patch for the 2026-11-28 editorial corrections.

This is the last transformation tied to the original workbook layout.
After this point, data.js is the authoritative data source and new entries
should be added through the in-page maintenance panel (or manual-data.js).

Usage:
    python tools/apply_patches.py
"""

from __future__ import annotations

import json
from copy import deepcopy
from pathlib import Path

from data_format import write as write_data

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "js" / "data.js"


def load() -> dict:
    text = DATA.read_text(encoding="utf-8")
    return json.loads(text[text.index("=") + 1 :].strip().rstrip(";"))


def save(data: dict) -> None:
    write_data(DATA, data)


def sections(data):
    return {s["id"]: s for s in data["sections"]}


def groups(data):
    return {g["id"]: g for s in data["sections"] for g in s["groups"]}


def items(data):
    return {i["id"]: i for s in data["sections"] for g in s["groups"] for i in g["items"]}


def rename_group(data, gid, title):
    groups(data)[gid]["title"] = title


def merge_groups(data, target_gid, source_gids, title=None):
    """Move items from source groups into target, then drop the sources."""
    all_groups = groups(data)
    target = all_groups[target_gid]
    for sid in source_gids:
        source = all_groups[sid]
        target["items"].extend(deepcopy(source["items"]))
        for section in data["sections"]:
            section["groups"] = [g for g in section["groups"] if g["id"] != sid]
    if title:
        target["title"] = title


def set_note(data, item_id, note):
    items(data)[item_id]["note"] = note


def set_name(data, item_id, name):
    items(data)[item_id]["name"] = name


def set_boss(data, item_id, boss):
    items(data)[item_id]["boss"] = boss


def main():
    data = load()
    G = groups(data)
    I = items(data)
    S = sections(data)

    # 3. Dungeon name corrections
    for gid, title in {
        "v8-g1": "英雄不染窟",
        "v8-g2": "英雄风砂旧垒",
        "v8-g3": "英雄冰川宫宝库",
        "v8-g4": "英雄天龙寺",
        "v8-g6": "太极宫",
        "v8-g9": "弓月城",
    }.items():
        rename_group(data, gid, title)

    # 4. 一之窟: rename, boss rename, notes
    rename_group(data, "v8-g5", "一之窟")
    for iid in (319, 320, 321):
        set_boss(data, iid, "芭德")
    set_note(data, 319, "仅10人普通与25人英雄竞速")
    set_note(data, 320, "仅25人英雄竞速")
    set_note(data, 321, "仅25人英雄竞速")

    # 5. Merge 挑战空城殿·上 / 下
    merge_groups(data, "v8-g7", ["v8-g8"], "挑战空城殿")

    # 6. New entries under 通用
    MAX_ID = max(I)
    new_ids = {}
    for offset, name in enumerate(["小鹿仙", "兔每每", "礼吉小灵机", "咩椰", "萝卜叼"], start=1):
        iid = MAX_ID + offset
        new_ids[name] = iid
    S["v9"]["groups"].append(
        {
            "id": "v9-g2",
            "title": "10人当赛季本组队模式满人掉落",
            "items": [
                {"id": new_ids[name], "name": name, "star": True, "variant": False,
                 "note": "", "boss": "", "part": "腰部"}
                for name in new_ids
            ],
        }
    )

    # 7. Strip trailing ★ from names; keep the star flag for a single rendered badge
    for item in I.values():
        item["name"] = item["name"].replace("★", "").strip()

    # 8. Anniversary table restructuring
    anniv = S["anniv"]
    merged = {
        "id": "anniv-g1",
        "title": "普通秘境",
        "items": [],
    }
    prefix = {
        346: "普通荻花宫前山",
        347: "普通日轮山城",
        348: "普通日轮山城",
        349: "普通风雨稻香村",
        350: "普通风雨稻香村",
    }
    for item in anniv["groups"][0]["items"] + anniv["groups"][1]["items"] + anniv["groups"][2]["items"]:
        item = deepcopy(item)
        item["boss"] = f"{prefix[item['id']]}·{item['boss']}"
        merged["items"].append(item)
    hero = deepcopy(anniv["groups"][3])
    hero["id"] = "anniv-g2"
    hero["title"] = "英雄荻花前山、英雄日轮山城、英雄天子峰、英雄风雨稻香村"
    for item in hero["items"]:
        item["boss"] = "全首领"
    anniv["groups"] = [merged, hero]

    # 10. 荻花洞窟 熙熙
    set_name(data, 66, "熙熙")
    set_note(data, 66, "仅10人普通")

    # 11. Merge 10人英雄荻花圣殿 into 荻花圣殿
    merge_groups(data, "v2-g7", ["v2-g6"])
    set_note(data, 59, "仅10人英雄")

    # 12. 荻花圣殿 马具备注
    for iid in (61, 62, 63):
        set_note(data, iid, "仅10人普通与25人英雄")

    # 13. Remove all "改款 · 对应 XX" notes
    for item in I.values():
        if item["variant"] and item["note"].startswith("改款"):
            item["note"] = ""

    # 14. Merge 夜守孤城 variants
    for iid in (176,):
        set_name(data, iid, "神羽盔")
    merge_groups(data, "v3-g12", ["v3-g13", "v3-g14"], "夜守孤城")
    # Deduplicate identical entries after merge, keeping the first occurrence
    target = groups(data)["v3-g12"]
    seen = set()
    unique = []
    for item in target["items"]:
        key = (item["name"], item["boss"], item["part"], item["variant"])
        if key in seen:
            continue
        seen.add(key)
        unique.append(item)
    target["items"] = unique
    set_note(data, 169, "仅10人普通与25人英雄")
    set_note(data, 171, "仅10人普通与25人挑战")
    set_note(data, 170, "仅10人普通")
    set_note(data, 172, "仅10人普通")

    # 15. Merge 逐虎驱狼
    merge_groups(data, "v3-g15", ["v3-g16"], "逐虎驱狼")
    for iid in (177, 179, 181):
        set_note(data, iid, "仅10人普通与25人英雄")
    for iid in (183, 184, 186):
        set_note(data, iid, "仅10人普通与25人挑战")
    for iid in (178, 180, 182):
        set_note(data, iid, "仅10人普通")

    # 16. Merge 微山书院 / 英雄徽山书院
    merge_groups(data, "v4-g1", ["v4-g2"], "微山书院")

    # 17. 狼神殿 阿豪
    set_name(data, 206, "阿豪")
    set_note(data, 206, "仅10人普通")

    # 18. 千雷殿 擎风龙旗·鸿
    set_note(data, 210, "仅10人普通")

    # 19. 荒血路 / 靛羽风鸟
    rename_group(data, "v5-g4", "荒血路")
    set_name(data, 215, "靛羽风鸟")
    set_boss(data, 215, "靛羽风鸟")
    set_note(data, 215, "需前置任务，除挑战外难度皆可对话武长生开启隐藏boss")

    # 20. 青莲狱
    rename_group(data, "v5-g5", "青莲狱")
    set_note(data, 216, "仅10人普通和25人挑战")

    # 21. Merge 巨冥湾
    merge_groups(data, "v5-g6", ["v5-g7"], "巨冥湾")
    for iid in (219, 220, 221):
        set_boss(data, iid, "龙须")
        set_note(data, iid, "仅25人挑战竞速")

    # 22. Merge 敖龙岛 and split 石剑·溟灵
    merge_groups(data, "v5-g8", ["v5-g9"], "敖龙岛")
    split_id = 226
    new_id = MAX_ID + 10
    original = items(data)[split_id]
    original["name"] = "石剑·溟灵"
    original["part"] = "背部"
    original["boss"] = "竞速"
    original["note"] = "仅25人英雄"
    original["star"] = True
    title_item = deepcopy(original)
    title_item.update({"id": new_id, "name": "一剑定星辰", "part": "称号", "star": False})
    groups(data)["v5-g8"]["items"].append(title_item)

    # 23. Merge 范阳夜变 / 幻境范阳夜变
    merge_groups(data, "v5-g10", ["v5-g11"], "范阳夜变")
    set_name(data, 232, "夜泊蝶影")
    set_note(data, 232, "除25人普通难度")
    for iid in (233, 234, 235, 236, 237):
        set_boss(data, iid, "幻境迟驻")
    for iid in (238, 239, 240, 241, 242):
        set_boss(data, iid, "幻境安小逢")
    for iid, name in [(234, "鑫鑫"), (237, "弹指去来"), (241, "弹指去来"), (242, "天怒惊霆戟")]:
        set_name(data, iid, name)
        set_note(data, iid, "必掉")

    # 24 / 25. Quest item notes
    set_note(data, 243, "任务道具[染血的笔]")
    set_note(data, 214, "任务道具[张十五日记·一]")

    # 26. 西津渡
    set_name(data, 286, "焚金阙")
    set_note(data, 286, "仅10人普通与25人英雄")
    set_name(data, 287, "赤发狻猊")
    set_note(data, 287, "仅10人普通")

    # 7 (final pass): merged groups were deep-copied after the first pass,
    # so strip any remaining ★ from names once more.
    for item in items(data).values():
        item["name"] = item["name"].replace("★", "").strip()

    # 27. Sort 逐虎驱狼 items by boss: 安雨 → 白陶 → 史思明 (stable within boss).
    boss_order = {"安雨": 0, "白陶": 1, "史思明": 2}
    zhuhu = groups(data).get("v3-g15")
    if zhuhu:
        zhuhu["items"].sort(key=lambda i: boss_order.get(i["boss"], 99))

    # Refresh counters
    all_items = [i for s in data["sections"] for g in s["groups"] for i in g["items"]]
    data["meta"]["counts"].update(
        {
            "items": len(all_items),
            "variants": sum(1 for i in all_items if i["variant"]),
            "starred": sum(1 for i in all_items if i["star"]),
            "sections": len(data["sections"]),
        }
    )
    save(data)
    print(f"Patched data.js — {data['meta']['counts']}")


if __name__ == "__main__":
    main()
