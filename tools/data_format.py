#!/usr/bin/env python3
"""Shared writer for assets/js/data.js.

Keeps the authoritative data source human-editable:
- one special drop (item) per line
- sections / groups / their metadata expanded over multiple lines
- strictly valid JSON between `window.LOOT_DATA = ` and `;`, so the file can
  still be parsed with json.loads (no inline comments inside the object).
"""

from __future__ import annotations

import json

HEADER = """/*
 * 秘境特殊掉落 · 权威数据源（手动维护）
 * 层级：sections（版本）→ groups（副本）→ items（特殊掉落），每个 item 占一行。
 * group 字段：id 唯一编号 / title 副本名 / mode 人工判定："raid" 团队副本、"party" 小队副本（留空按待分类处理，双列模式下暂归右栏）
 * item 字段：id 唯一编号 / mergedId 合表ID（来源_来源表ID，如 8_110）/ iconId 魔盒图标ID / name 名称 / star 特效挂件 / variant 改款 / note 备注 / boss 首领 / part 部位
 * 注意：id 被本机勾选与备注引用，删除或改动会导致历史进度错位；新增请用不重复的 id。
 * 改完可执行 `node --check assets/js/data.js` 校验语法。详见 README.md。
 */
"""


def _render(value, level=0, inline_elements=False):
    pad = "  " * level
    if isinstance(value, dict):
        if not value:
            return "{}"
        lines = ["{"]
        for index, (key, child) in enumerate(value.items()):
            suffix = "," if index < len(value) - 1 else ""
            rendered = _render(child, level + 1, inline_elements=(key == "items"))
            lines.append(
                f"{pad}  {json.dumps(key, ensure_ascii=False)}: {rendered}{suffix}"
            )
        lines.append(pad + "}")
        return "\n".join(lines)
    if isinstance(value, list):
        if not value:
            return "[]"
        lines = ["["]
        for index, child in enumerate(value):
            suffix = "," if index < len(value) - 1 else ""
            rendered = (
                json.dumps(child, ensure_ascii=False, separators=(", ", ": "))
                if inline_elements
                else _render(child, level + 1)
            )
            lines.append(f"{pad}  {rendered}{suffix}")
        lines.append(pad + "]")
        return "\n".join(lines)
    return json.dumps(value, ensure_ascii=False)


def dumps(data) -> str:
    """Return the JSON payload with one item per line."""
    return _render(data)


def write(path, data) -> None:
    """Write a complete data.js file with the standard header."""
    path.write_text(
        HEADER + "window.LOOT_DATA = " + dumps(data) + ";\n", encoding="utf-8"
    )


if __name__ == "__main__":
    from pathlib import Path

    target = Path(__file__).resolve().parent.parent / "assets" / "js" / "data.js"
    text = target.read_text(encoding="utf-8")
    payload = json.loads(text[text.index("=") + 1 :].strip().rstrip(";"))
    write(target, payload)
    print(f"Formatted {target} ({len(payload['sections'])} sections)")
