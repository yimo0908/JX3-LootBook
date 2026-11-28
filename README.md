# 秘境特殊掉落 · 静态图鉴

纯静态交互网页，可直接托管在 GitHub Pages，无需后端、无需构建步骤。

## 文件结构

```
.
├── index.html                  页面入口
├── assets/
│   ├── css/style.css           样式（桌面端 + 移动端响应式）
│   └── js/
│       ├── data.js             主数据源（357 条，已含全部内容修正）
│       ├── manual-data.js      手动新增数据源（默认空）
│       └── app.js              渲染与交互逻辑
├── tools/
│   ├── build_data.py           历史脚本：从原表生成初始数据
│   └── apply_patches.py        历史脚本：一次性内容修正
├── .nojekyll
└── 秘境特殊掉落.xlsx           原始表格（仅作存档参考）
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
| `version` | 外层 | 版本名；已有版本会归入该章节，新版本会自动建章节 |
| `group` | 外层 | 副本名；已有副本会归入该组，新副本会自动建组 |
| `item.name` | 内层 | 特殊掉落名称 |
| `item.part` / `item.boss` / `item.note` | 内层 | 部位、首领、备注，可留空 |
| `item.star` / `item.variant` | 内层 | 是否特效挂件、是否改款 |

改完提交到仓库即可，所有访问者刷新后都能看到。若要修改已有条目的内容，直接编辑 `assets/js/data.js` 中对应条目。

## 功能

- 按「版本 → 副本 → 特殊掉落」三级组织，10 个章节、357 个条目
- 每条挂件独立勾选「已获得」，状态写入 cookie（365 天）并以 localStorage 备份
- 目录锚点跳转与滚动高亮、章节/副本折叠展开、全部展开/收起
- 关键词搜索（命中高亮）、部位筛选、★特效/改款/未获得快捷筛选
- 移动端抽屉式目录与卡片化条目布局

## 部署

将目录提交到 GitHub 仓库，Settings → Pages → Source 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`。全部资源使用相对路径，子路径托管无需改动。

## 隐私

勾选记录只保存在访问者浏览器，不会上传。页面左下角可清空勾选记录。
