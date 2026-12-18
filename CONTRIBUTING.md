# 日常维护：

## 用 AI 助手新增副本/掉落（推荐）

项目内置了一个 DSH 技能 `jx3-add-drops`：向 AI 助手描述「新增<版本>版本<团队本|小队本><副本名>」
并附上若干 `name-part-boss-star-variant` 行，助手会按既定流程直接改 `assets/js/data.js`
（分配连续 id / 追加副本组 / 查合表ID与图标 / 更新计数 / 刷新索引 / 校验），无需手工编辑大文件。

助手实际调用的确定性工具是 `tools/add_drops.py`（技能说明见 `.dsh/skills/jx3-add-drops/SKILL.md`）：
把输入整理成 spec JSON 后执行 `python tools/add_drops.py --spec <spec.json>` 即可，
同名多候选时会停下来要求人工按部位/来源选定 `mergedId`。脚本不会自动提交或 push。

## 手动新增（备用）

新增数据只需编辑 `assets/js/manual-data.js`。网页上不提供维护入口，访客看到的内容完全一致。

按文件内注释的格式往 `window.MANUAL_LOOT_DATA` 数组里加对象：

```js
window.MANUAL_LOOT_DATA = [
  {
    "id": 90001,
    "version": "丝路风语",
    "group": "英雄不染窟",
    "mergedId": "8_110",
    "item": {
      "name": "新挂件", "part": "腰部", "boss": "雨轻红",
      "note": "备注", "star": true, "variant": false
    }
  }
];
```

字段说明：

| 字段 | 位置 | 说明 |
|---|---|---|
| `id` | 外层 | 唯一数字，建议 90000 以上，且不要与已有条目重复 |
| `mergedId` | 外层 | JX3Box 合表 ID（形如 `8_110`，来源_来源表 ID）；留空时自动查询，冲突时页面提示手动填写 |
| `version` | 外层 | 版本名；已有版本会归入该章节，新版本会自动建章节 |
| `group` | 外层 | 副本名；已有副本会归入该组，新副本会自动建组 |
| `mode` | 外层 | 可选，`raid` 团队副本 / `party` 小队副本；仅新建副本时生效，不会覆盖已有副本的分类，留空按「待分类」处理 |
| `item.name` | 内层 | 特殊掉落名称 |
| `item.part` / `item.boss` / `item.note` | 内层 | 部位、首领、备注，可留空 |
| `item.star` / `item.variant` | 内层 | 是否特效挂件、是否改款 |

新增后执行 `python tools/prepare_new_items.py`：它会调用 JX3Box 接口自动补全 `mergedId` / `iconId` 并刷新 `assets/js/item-lookup.js`；同名多条时打印冲突候选，可在文件里填写，或打开页面点名称前的「填写合表ID」按钮手动选择。脚本以现有 `item-lookup.js` 为缓存做**增量查询**（只查新增名称，通常 1 秒内完成），并并发发送请求；需要全量重建索引时加 `python tools/prepare_new_items.py --refresh`。

合表 ID 相同的条目视为同一件物品：勾选或取消任一条时，所有副本中的同 ID 条目会同步变化；图标从魔盒物品页对应的 `iconId` 渲染，点击图标可打开 `https://www.jx3box.com/item/view/{mergedId}`。

改完提交到仓库即可，所有访问者刷新后都能看到。若要修改已有条目的内容，直接编辑 `assets/js/data.js` 中对应条目——文件按「版本 → 副本 → 每条掉落一行」排版，字段含义见文件头注释。副本组上的 `mode` 字段由维护者**人工判定**（`raid` 团队副本 / `party` 小队副本），不做关键词推断，决定双列模式下该副本进入左栏还是右栏；留空或值非法时归入右栏末尾并标「待分类」，顶栏按钮旁会显示待分类数量。手动改动后可执行 `python tools/data_format.py` 统一排版（只调格式、不改数据），并用 `node --check assets/js/data.js` 校验语法。
