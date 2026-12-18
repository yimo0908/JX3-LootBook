---
name: jx3-add-drops
description: 新增剑网3秘境特殊掉落图鉴（JX3-LootBook）里的副本与掉落数据。当用户要新增版本副本/团队本/小队本掉落、给出「name-part-boss-star-variant」格式的掉落清单，或说「新增XX版本XX副本掉落」时使用。直接改 data.js（不走 manual-data.js），自动查合表ID/图标并刷新索引。
whenToUse: 用户要求往 JX3-LootBook 增加新的副本（副本组）或掉落条目，尤其是以「新增<版本>版本<团队本|小队本><副本名> + 若干 name-part-boss-star-variant 行」的形式给出数据时。
---

# JX3-LootBook 新增副本与掉落

这个仓库是「剑网3秘境特殊掉落图鉴」。用户新增数据的既定做法是**直接编辑
`assets/js/data.js`**（不写入 `assets/js/manual-data.js`，该文件默认保持为空）。
本技能把这套流程收口成一条命令，避免每次手工改 1000+ 行的数据文件、漏改计数或漏刷新索引。

## 关键约束（务必遵守）

- 数据层级：`sections`（版本）→ `groups`（副本）→ `items`（掉落），每个 item 占一行。
- item id 是本机勾选与备注引用的主键，**只增不改不复用**；新条目 id = 当前最大 id + 1。
- 副本组 id 形如 `<版本id>-gN`（如 `v10-g6`），N 为该版本下现有组号 +1。
- `mode`：`raid`=团队本、`party`=小队本。由维护者人工判定，不做关键词推断；留空归「待分类」。
- `mergedId`（合表ID，形如 `8_46208`，来源_来源表ID）与 `iconId` 来自 JX3Box 接口；同名多条候选需按部位/来源人工选定，不能猜。
- 改完必须刷新 `assets/js/item-lookup.js`，并跑 `node --check` 与数据完整性校验。
- **不要 git commit / push**，除非用户明确要求。

## 用户输入格式

典型输入：

```
新增苍生铸世版本新团队本 浮屠寂庐
掉落信息 name-part-boss-star-variant
离殇-背部-东方未暝-true-false
霜礼冰镞-背部-安婉儿-true-false
踏清辉-称号-安婉儿-false-false
```

字段含义：

| 字段 | 说明 |
|---|---|
| 版本 | 版本标题（如「苍生铸世」）或 id（如 `v10`）。脚本两种都接受。 |
| 副本名 | 新副本组标题（如「浮屠寂庐」）。 |
| 类型 | 「团队本」→ `mode: raid`；「小队本」→ `mode: party`；未说明则留空待分类。 |
| name | 掉落名称。 |
| part | 部位（背部/腰部/面部/称号/外装/宠物/家具…）。 |
| boss | 首领名。 |
| star | `true`=特效挂件，`false`=普通。 |
| variant | `true`=改款，`false`=原款。 |

## 执行步骤

### 1. 解析输入，写 spec JSON

把用户输入整理成下面的 spec，写到仓库内任意临时文件（例如 `tools/_add_drops_spec.json`）：

```json
{
  "version": "苍生铸世",
  "title": "浮屠寂庐",
  "mode": "raid",
  "items": [
    {"name": "离殇", "part": "背部", "boss": "东方未暝", "star": true, "variant": false},
    {"name": "霜礼冰镞", "part": "背部", "boss": "安婉儿", "star": true, "variant": false},
    {"name": "踏清辉", "part": "称号", "boss": "安婉儿", "star": false, "variant": false}
  ]
}
```

- 不确定版本 id/title 时，读 `assets/js/data.js` 顶部注释与 `meta.counts`，或直接问脚本：
  版本不匹配时它会打印「已有版本：v1=风起稻香, …」清单。
- 同名物品若已知合表ID（如用户给了链接或历史记录），在对应 item 上补 `"mergedId": "8_46208"`，
  可选补 `"iconId": 28948`，脚本会跳过接口猜测。

### 2. 运行助手脚本

```bash
python tools/add_drops.py --spec tools/_add_drops_spec.json
```

脚本会自动完成：查 JX3Box 严格同名匹配补全 `mergedId`/`iconId`、分配 id、追加副本组、
更新 `data.js` 的 meta 计数与生成时间、更新 `README.md` 计数、刷新 `item-lookup.js`，
并跑 `node --check` + 数据完整性校验（计数、id 唯一、新组内容）。

网络较慢时可在调试阶段加 `--no-refresh` 跳过索引刷新，最终交付前再不带该参数跑一次。

### 3. 处理同名多候选

若脚本报「N 个同名合表候选，需人工选择」：

1. 把候选列表（含来源、UiID、图标ID）展示给用户，按**部位 + 来源**判断（如「背部挂件」取挂件类合表，
   不要取同名武器）；同一副本的掉落合表ID/图标ID通常是连号的，可作为旁证。
2. 把选定的 `mergedId`（必要时含 `iconId`）写回 spec 对应 item，重跑脚本。
3. 若接口完全查不到，脚本会留空 `mergedId` 并在页面提示手动填写——这是可接受的，向用户说明即可。

### 4. 收尾

- `git diff --stat` 复核改动文件（应为 `data.js`、`README.md`、`item-lookup.js`，外加新增的
  `tools/add_drops.py` 与本技能文件）。
- 按项目习惯把本次变更追加到 `.workbuddy/memory/<今天>.md`（可选）。
- 用表格向用户汇报：副本组 id、各掉落 id / 合表ID / 图标ID、条目总数变化。
- 明确说明「未提交、未 push」，询问是否需要提交。

## 校验失败时

脚本在任何校验失败时以非零码退出并打印原因（重复 id / meta 计数不一致 / 新组缺失）。
此时 `data.js` 可能已被写入，先从 `git diff` 查看，修正后重跑；不要手工掩盖校验错误。

## 参考文件（按需读取）

- `CONTRIBUTING.md` — 字段含义与日常维护约定（手工方式，供核对）。
- `tools/prepare_new_items.py` — 索引刷新与接口查询实现细节。
- `tools/data_format.py` — `data.js` 的规范排版（一条掉落一行），助手脚本复用它写入。
- `assets/js/data.js` 顶部注释 — 字段与 id 不可变说明。
