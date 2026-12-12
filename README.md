# 秘境特殊掉落 · 静态图鉴

纯静态交互网页，可直接托管在 GitHub/ Cloudflare Pages，无需后端、无需构建步骤。

<p align="center">
  <a href="https://yimo0908.github.io/JX3-LootBook/">
    <img src="https://img.shields.io/badge/GitHub_Pages-在线访问-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Pages">
  </a>
  &nbsp;&nbsp;
  <a href="https://jx3-lootbook.pages.dev/">
    <img src="https://img.shields.io/badge/Cloudflare_Pages-在线访问-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare Pages">
  </a>
</p>

<p align="center">
  <sub>💡 <b>数据说明</b>：两个线路的本地数据相互独立。切换线路访问时，请使用站内的「导出/导入」功能手动同步数据。</sub>
</p>

## 文件结构

```
.
├── index.html                  页面入口
├── assets/
│   ├── css/style.css           页面样式
│   └── js/
│       ├── data.js             主数据源（540 条，已含全部内容修正）
│       ├── item-lookup.js      合表ID / 图标索引（自动生成）
│       ├── manual-data.js      手动新增数据源（默认空）
│       ├── sect-icons-data.js  门派图标内联数据（自动生成，供导出图片用）
│       └── app.js              渲染与交互逻辑
├── tools/
│   ├── data_format.py          data.js 统一格式化工具（每条掉落一行）
│   └── prepare_new_items.py    新增物品查ID并刷新索引
├── .nojekyll
├── .gitignore
├── LICENSE                     MIT 开源协议
└── README.md
```

## 日常维护：只改项目文件，不依赖原表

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

新增后建议执行 `python tools/prepare_new_items.py`：它会调用 JX3Box 接口自动补全 `mergedId` / `iconId` 并刷新 `assets/js/item-lookup.js`；同名多条时打印冲突候选，可在文件里填写，或打开页面点名称前的「填写合表ID」按钮手动选择。

合表 ID 相同的条目视为同一件物品：勾选或取消任一条时，所有副本中的同 ID 条目会同步变化；图标从魔盒物品页对应的 `iconId` 渲染，点击图标可打开 `https://www.jx3box.com/item/view/{mergedId}`。

改完提交到仓库即可，所有访问者刷新后都能看到。若要修改已有条目的内容，直接编辑 `assets/js/data.js` 中对应条目——文件按「版本 → 副本 → 每条掉落一行」排版，字段含义见文件头注释。副本组上的 `mode` 字段由维护者**人工判定**（`raid` 团队副本 / `party` 小队副本），不做关键词推断，决定双列模式下该副本进入左栏还是右栏；留空或值非法时归入右栏末尾并标「待分类」，顶栏按钮旁会显示待分类数量。手动改动后可执行 `python tools/data_format.py` 统一排版（只调格式、不改数据），并用 `node --check assets/js/data.js` 校验语法。

## 功能

- 按「版本 → 副本 → 特殊掉落」三级组织，12 个章节、540 个条目
- **单列 / 双列切换**：标题后分段按钮，默认双列（左栏团队副本、右栏小队副本）；「通用」与「忆兮·十周年出品」两版在双列模式下并排显示；模式偏好保存在本机 localStorage，窄屏（≤1280px）与打印自动单列；切换保留滚动位置、折叠状态与备注输入
- **多角色分开统计**：每个角色独立记录已获得与我的备注，互不干扰
- **百战 · 门派过滤**：新版本「百战」含「百战异闻录」（左栏固定 2 样：蚀木、剑断墓铭，始终显示）与「百战异闻录·武技殊影图」（右栏 161 条，按当前角色门派动态过滤）。目录计数、分组计数、收集进度与分享图均只统计当前可见条目；未选角色或角色无门派（含「无相」）时右栏为空
- 角色由「门派 + 角色名 + 区服」组成：门派下拉带图标（21 个，来自 `assets/img/sects/`）、角色名自由填写、区服下拉（16 个固定选项）
- 切换角色：顶栏角色切换器或侧栏角色列表；支持新增、编辑、删除角色
- 每条挂件独立勾选「已获得」并填写「我的备注」（备注参与搜索）
- 数据以 localStorage 为主存储，cookie 仅保存当前角色指针；访问旧版数据会自动迁移为「默认角色」
- 「导出进度」导出全部角色的 JSON 文件；「导入进度」为增量导入：按「门派+角色名+区服」匹配，不同角色直接新增，同一角色逐个选择合并或覆盖（合并时已获得取并集、同键备注以导入为准，本地独有备注保留），本机其他角色与当前角色均不受影响；兼容旧版单角色文件
- 右上角「分享进度」导出 3840 × 2492 PNG：按当前角色门派过滤（仅显示本门派武技图 + 左列 2 样固定掉落；未选角色或无门派时仅显示左列 2 样），按合表 ID 去重后按图鉴顺序排布（同一物品只画一次），已获得图标原色、未获得灰图标，右下角来源水印固定为 JX3-LootBook，预览后下载
- 目录锚点跳转与滚动高亮、章节/副本折叠展开、全部展开/收起
- 关键词搜索（命中高亮）、部位筛选、★特效/改款/未获得快捷筛选
- 固定侧栏目录 + 表格布局，仅面向桌面端
- `逐虎驱狼` 按首领顺序「安雨 → 白陶 → 史思明」排列

## 部署

将目录提交到 GitHub 仓库，Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`。全部资源使用相对路径，子路径托管无需改动。

## 隐私

勾选记录、用户备注与角色信息只保存在访问者浏览器，不会上传。**localStorage 为主存储**（键 `jx3loot_profiles`），cookie 仅保存当前角色 ID 指针（`jx3loot_active`，365 天）。侧栏底部可清空当前角色的勾选或备注，也可导出 JSON 自行备份；导入采用增量策略，不会删除本机已有角色。

旧版本数据（`jx3loot_owned` / `jx3loot_notes`）在首次打开新版本时会自动迁移为一个「默认角色」，门派/角色名/区服可在角色管理中补填。

导出 JSON 结构（v2，含全部角色）：

```json
{
  "format": "jx3-lootbook",
  "version": 2,
  "exportedAt": "2026-11-29T00:00:00.000Z",
  "activeId": "role-xxx",
  "roles": [
    {
      "id": "role-xxx",
      "sect": "七秀",
      "name": "奶秀号",
      "server": "飞龙在天",
      "owned": [1, 2, 3],
      "notes": { "1": "用户备注" }
    }
  ]
}
```

## 致谢

数据整理致谢 [隐元蜜饯攻略组](https://weibo.com/u/5577562570) 与 [剑网3魔盒](https://www.jx3box.com/index/)。

## 开源协议

本项目采用 [MIT License](LICENSE)。
