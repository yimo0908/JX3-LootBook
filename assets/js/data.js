/*
 * 秘境特殊掉落 · 权威数据源（手动维护）
 * 层级：sections（版本）→ groups（副本）→ items（特殊掉落），每个 item 占一行。
 * 字段：id 唯一编号 / name 名称 / star 特效挂件 / variant 改款 / note 备注 / boss 首领 / part 部位
 * 注意：id 被本机勾选与备注引用，删除或改动会导致历史进度错位；新增请用不重复的 id。
 * 改完可执行 `node --check assets/js/data.js` 校验语法。详见 README.md。
 */
window.LOOT_DATA = {
  "meta": {
    "title": "秘境特殊掉落",
    "subtitle": "剑网3 · 挂件图鉴",
    "source": "秘境特殊掉落.xlsx",
    "generated": "2026-12-04 17:53",
    "counts": {
      "sourceRowsMain": 279,
      "sourceRowsSide": 10,
      "items": 367,
      "variants": 66,
      "starred": 31,
      "sections": 11
    }
  },
  "sections": [
    {
      "id": "v1",
      "title": "风起稻香",
      "kind": "version",
      "groups": [
        {
          "id": "v1-g1",
          "title": "普通灵霄峡",
          "items": [
            {"id": 1, "name": "木鱼", "star": false, "variant": false, "note": "", "boss": "华鹤炎", "part": "腰部"},
            {"id": 2, "name": "木鱼·鸿", "star": false, "variant": true, "note": "", "boss": "华鹤炎", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g2",
          "title": "英雄灵霄峡",
          "items": [
            {"id": 3, "name": "木鱼", "star": false, "variant": false, "note": "", "boss": "水中月", "part": "腰部"},
            {"id": 4, "name": "木鱼·鸿", "star": false, "variant": true, "note": "", "boss": "水中月", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g3",
          "title": "普通天工坊",
          "items": [
            {"id": 5, "name": "药囊", "star": false, "variant": false, "note": "", "boss": "震天甲士", "part": "腰部"},
            {"id": 6, "name": "药囊·鸿", "star": false, "variant": true, "note": "", "boss": "震天甲士", "part": "腰部"},
            {"id": 7, "name": "天工机关木桩", "star": false, "variant": false, "note": "", "boss": "震天甲士", "part": "家具"}
          ]
        },
        {
          "id": "v1-g4",
          "title": "英雄天工坊",
          "items": [
            {"id": 8, "name": "霸王钳", "star": false, "variant": false, "note": "", "boss": "司徒一一", "part": "背部"},
            {"id": 9, "name": "霸王钳·鸿", "star": false, "variant": true, "note": "", "boss": "司徒一一", "part": "背部"}
          ]
        },
        {
          "id": "v1-g5",
          "title": "普通无盐岛",
          "items": [
            {"id": 10, "name": "腰刀", "star": false, "variant": false, "note": "", "boss": "杜姬欣", "part": "腰部"},
            {"id": 11, "name": "腰刀·鸿", "star": false, "variant": true, "note": "", "boss": "杜姬欣", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g6",
          "title": "英雄无盐岛",
          "items": [
            {"id": 12, "name": "悦", "star": false, "variant": false, "note": "", "boss": "杨心羽", "part": "腰部"},
            {"id": 13, "name": "悦·鸿", "star": false, "variant": true, "note": "", "boss": "杨心羽", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g7",
          "title": "普通空雾峰",
          "items": [
            {"id": 14, "name": "号角", "star": false, "variant": false, "note": "", "boss": "鬼影小次郎", "part": "腰部"},
            {"id": 15, "name": "号角·鸿", "star": false, "variant": true, "note": "", "boss": "鬼影小次郎", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g8",
          "title": "英雄空雾峰",
          "items": [
            {"id": 16, "name": "蓝蝶坠饰", "star": false, "variant": false, "note": "", "boss": "藤原樱奈", "part": "家具"},
            {"id": 17, "name": "卿", "star": false, "variant": false, "note": "", "boss": "梅剑雄", "part": "腰部"},
            {"id": 18, "name": "卿·鸿", "star": false, "variant": true, "note": "", "boss": "梅剑雄", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g9",
          "title": "普通天地三才阵",
          "items": [
            {"id": 19, "name": "秋剑", "star": false, "variant": false, "note": "", "boss": "商仲永", "part": "腰部"},
            {"id": 20, "name": "秋剑·鸿", "star": false, "variant": true, "note": "", "boss": "商仲永", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g10",
          "title": "英雄天地三才阵",
          "items": [
            {"id": 21, "name": "霸王弩", "star": false, "variant": false, "note": "", "boss": "朴宗资", "part": "背部"},
            {"id": 22, "name": "霸王弩·鸿", "star": false, "variant": true, "note": "", "boss": "朴宗资", "part": "背部"}
          ]
        },
        {
          "id": "v1-g11",
          "title": "普通荻花宫前山",
          "items": [
            {"id": 23, "name": "腰鼓", "star": false, "variant": false, "note": "", "boss": "沙利亚", "part": "腰部"},
            {"id": 24, "name": "腰鼓·鸿", "star": false, "variant": true, "note": "", "boss": "沙利亚", "part": "腰部"}
          ]
        },
        {
          "id": "v1-g12",
          "title": "英雄荻花宫前山",
          "items": [
            {"id": 25, "name": "潺", "star": false, "variant": false, "note": "", "boss": "沙利亚", "part": "背部"},
            {"id": 26, "name": "潺·鸿", "star": false, "variant": true, "note": "", "boss": "沙利亚", "part": "背部"}
          ]
        },
        {
          "id": "v1-g13",
          "title": "英雄日轮山城",
          "items": [
            {"id": 27, "name": "焰", "star": false, "variant": false, "note": "", "boss": "服部胧藏", "part": "背部"},
            {"id": 28, "name": "焰·鸿", "star": false, "variant": true, "note": "", "boss": "服部胧藏", "part": "背部"}
          ]
        },
        {
          "id": "v1-g14",
          "title": "普通天子峰",
          "items": [
            {"id": 29, "name": "断水流", "star": false, "variant": false, "note": "", "boss": "方宇谦", "part": "腰部"},
            {"id": 30, "name": "断水流·鸿", "star": false, "variant": true, "note": "", "boss": "方宇谦", "part": "腰部"},
            {"id": 31, "name": "天子峰石剑", "star": false, "variant": false, "note": "", "boss": "方宇谦", "part": "家具"}
          ]
        },
        {
          "id": "v1-g15",
          "title": "英雄天子峰",
          "items": [
            {"id": 32, "name": "绝", "star": false, "variant": false, "note": "", "boss": "方鹤影", "part": "腰部"},
            {"id": 33, "name": "绝·鸿", "star": false, "variant": true, "note": "", "boss": "方鹤影", "part": "腰部"},
            {"id": 34, "name": "天子峰石剑", "star": false, "variant": false, "note": "", "boss": "方鹤影", "part": "家具"}
          ]
        },
        {
          "id": "v1-g16",
          "title": "英雄风雨稻香村",
          "items": [
            {"id": 35, "name": "画卷", "star": false, "variant": false, "note": "", "boss": "熊奎", "part": "背部"},
            {"id": 36, "name": "画卷·鸿", "star": false, "variant": true, "note": "", "boss": "熊奎", "part": "背部"}
          ]
        },
        {
          "id": "v1-g17",
          "title": "普通剑冢",
          "items": [
            {"id": 37, "name": "孟秋砚", "star": false, "variant": false, "note": "", "boss": "叶琦菲", "part": "背部"},
            {"id": 38, "name": "孟秋砚·鸿", "star": false, "variant": true, "note": "", "boss": "叶琦菲", "part": "背部"}
          ]
        },
        {
          "id": "v1-g18",
          "title": "英雄荻花宫后山",
          "items": [
            {"id": 39, "name": "夺命三千", "star": false, "variant": false, "note": "", "boss": "牡丹", "part": "背部"},
            {"id": 40, "name": "夺命三千·鸿", "star": false, "variant": true, "note": "", "boss": "牡丹", "part": "背部"},
            {"id": 41, "name": "阿里曼花架", "star": false, "variant": false, "note": "", "boss": "牡丹", "part": "家具"}
          ]
        },
        {
          "id": "v1-g19",
          "title": "宫中神武",
          "items": [
            {"id": 42, "name": "相扑力士像", "star": false, "variant": false, "note": "", "boss": "谢云流", "part": "家具"}
          ]
        },
        {
          "id": "v1-g20",
          "title": "战宝迦兰",
          "items": [
            {"id": 43, "name": "铩", "star": false, "variant": false, "note": "", "boss": "掌火", "part": "腰部"},
            {"id": 44, "name": "铩·鸿", "star": false, "variant": true, "note": "", "boss": "掌火", "part": "腰部"},
            {"id": 45, "name": "阿湿矩沙足饰", "star": false, "variant": false, "note": "", "boss": "掌火", "part": "马具"},
            {"id": 46, "name": "徊", "star": false, "variant": false, "note": "", "boss": "镇恶", "part": "背部"},
            {"id": 47, "name": "徊·鸿", "star": false, "variant": true, "note": "", "boss": "镇恶", "part": "背部"},
            {"id": 48, "name": "阿湿矩沙头饰", "star": false, "variant": false, "note": "", "boss": "镇恶", "part": "马具"},
            {"id": 49, "name": "輪", "star": false, "variant": false, "note": "", "boss": "餐风", "part": "背部"},
            {"id": 50, "name": "輪·鸿", "star": false, "variant": true, "note": "", "boss": "餐风", "part": "背部"},
            {"id": 51, "name": "阿湿矩沙鞍饰", "star": false, "variant": false, "note": "", "boss": "餐风", "part": "马具"},
            {"id": 52, "name": "菩提会石灯", "star": false, "variant": false, "note": "", "boss": "千手观音", "part": "家具"}
          ]
        }
      ]
    },
    {
      "id": "v2",
      "title": "巴蜀风云",
      "kind": "version",
      "groups": [
        {
          "id": "v2-g1",
          "title": "普通光明顶密道",
          "items": [
            {"id": 53, "name": "三味净琉璃", "star": false, "variant": false, "note": "", "boss": "薛山", "part": "背部"},
            {"id": 54, "name": "三味净琉璃·鸿", "star": false, "variant": true, "note": "", "boss": "薛山", "part": "背部"}
          ]
        },
        {
          "id": "v2-g2",
          "title": "光明顶密道",
          "items": [
            {"id": 55, "name": "圣火石灯", "star": false, "variant": false, "note": "", "boss": "薛山", "part": "家具"}
          ]
        },
        {
          "id": "v2-g3",
          "title": "仙踪林",
          "items": [
            {"id": 56, "name": "蛮蕨", "star": false, "variant": false, "note": "", "boss": "苏髓", "part": "家具"}
          ]
        },
        {
          "id": "v2-g4",
          "title": "法王窟",
          "items": [
            {"id": 57, "name": "异形饕餮蟾", "star": false, "variant": false, "note": "", "boss": "胡鞑", "part": "家具"}
          ]
        },
        {
          "id": "v2-g5",
          "title": "英雄无量宫",
          "items": [
            {"id": 58, "name": "鸡小蒙", "star": false, "variant": false, "note": "", "boss": "桃叶仙", "part": "宠物"}
          ]
        },
        {
          "id": "v2-g7",
          "title": "荻花圣殿",
          "items": [
            {"id": 60, "name": "圣女石刻画", "star": false, "variant": false, "note": "", "boss": "阿萨辛", "part": "家具"},
            {"id": 61, "name": "红莲足饰", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "阿萨辛", "part": "马具"},
            {"id": 62, "name": "红莲头饰", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "卓婉清", "part": "马具"},
            {"id": 63, "name": "红莲鞍饰", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "沙利亚", "part": "马具"},
            {"id": 59, "name": "黑天", "star": true, "variant": false, "note": "仅10人英雄", "boss": "阿萨辛铜甲", "part": "背部"}
          ]
        },
        {
          "id": "v2-g8",
          "title": "龙渊泽",
          "items": [
            {"id": 64, "name": "南天擂坐障", "star": false, "variant": false, "note": "", "boss": "里赤梅、苏贝德哈", "part": "家具"}
          ]
        },
        {
          "id": "v2-g9",
          "title": "荻花洞窟",
          "items": [
            {"id": 65, "name": "迪多拉毒菇", "star": false, "variant": false, "note": "", "boss": "四头蛇迪多拉", "part": "家具"},
            {"id": 66, "name": "熙熙", "star": false, "variant": false, "note": "仅10人普通", "boss": "四头蛇迪多拉", "part": "宠物"}
          ]
        },
        {
          "id": "v2-g10",
          "title": "持国天王回忆录",
          "items": [
            {"id": 67, "name": "激焰", "star": false, "variant": false, "note": "", "boss": "提多罗吒", "part": "腰部"},
            {"id": 68, "name": "激焰·鸿", "star": false, "variant": true, "note": "", "boss": "提多罗吒", "part": "腰部"},
            {"id": 69, "name": "因花生", "star": false, "variant": false, "note": "", "boss": "萧沙", "part": "背部"},
            {"id": 70, "name": "因花生·鸿", "star": false, "variant": true, "note": "", "boss": "萧沙", "part": "背部"}
          ]
        },
        {
          "id": "v2-g11",
          "title": "唐门会战",
          "items": [
            {"id": 71, "name": "夜话·白鹭", "star": false, "variant": false, "note": "", "boss": "汪莽", "part": "背部"},
            {"id": 72, "name": "夜话白鹭·鸿", "star": false, "variant": true, "note": "", "boss": "汪莽", "part": "背部"}
          ]
        },
        {
          "id": "v2-g12",
          "title": "烛龙殿",
          "items": [
            {"id": 73, "name": "天魅破煞", "star": false, "variant": false, "note": "", "boss": "胡鞑、武逸青", "part": "腰部"},
            {"id": 74, "name": "天魅破煞·鸿", "star": false, "variant": true, "note": "", "boss": "胡鞑、武逸青", "part": "腰部"},
            {"id": 75, "name": "白骨哀", "star": false, "variant": false, "note": "", "boss": "陆寻", "part": "腰部"},
            {"id": 76, "name": "白骨哀·鸿", "star": false, "variant": true, "note": "", "boss": "陆寻", "part": "腰部"},
            {"id": 77, "name": "踏炎乌骓", "star": false, "variant": false, "note": "", "boss": "陆寻", "part": "坐骑"},
            {"id": 78, "name": "震日", "star": false, "variant": false, "note": "", "boss": "南之雷神", "part": "腰部"},
            {"id": 79, "name": "震日·鸿", "star": false, "variant": true, "note": "", "boss": "南之雷神", "part": "腰部"},
            {"id": 80, "name": "玉蟾宫焰晶", "star": false, "variant": false, "note": "", "boss": "南之雷神", "part": "家具"},
            {"id": 81, "name": "挑天", "star": false, "variant": false, "note": "", "boss": "醉蛛老人", "part": "背部"},
            {"id": 82, "name": "挑天·鸿", "star": false, "variant": true, "note": "", "boss": "醉蛛老人", "part": "背部"},
            {"id": 83, "name": "醉蛛墙饰", "star": false, "variant": false, "note": "", "boss": "醉蛛老人", "part": "家具"},
            {"id": 84, "name": "踏炎足饰", "star": false, "variant": false, "note": "", "boss": "醉蛛老人", "part": "马具"},
            {"id": 85, "name": "赤缨无回", "star": false, "variant": false, "note": "", "boss": "索笛尔", "part": "背部"},
            {"id": 86, "name": "赤缨无回·鸿", "star": false, "variant": true, "note": "", "boss": "索笛尔", "part": "背部"},
            {"id": 87, "name": "摄心凌魄", "star": false, "variant": false, "note": "", "boss": "千秋子", "part": "背部"},
            {"id": 88, "name": "摄心凌魄·鸿", "star": false, "variant": true, "note": "", "boss": "千秋子", "part": "背部"},
            {"id": 89, "name": "烛龙壁灯", "star": false, "variant": false, "note": "", "boss": "千秋子", "part": "家具"},
            {"id": 90, "name": "踏炎头饰", "star": false, "variant": false, "note": "", "boss": "千秋子", "part": "马具"},
            {"id": 91, "name": "九幻黑莲", "star": false, "variant": false, "note": "", "boss": "乌蒙贵", "part": "腰部"},
            {"id": 92, "name": "九幻黑莲·鸿", "star": false, "variant": true, "note": "", "boss": "乌蒙贵", "part": "腰部"},
            {"id": 93, "name": "章尾啸", "star": false, "variant": false, "note": "", "boss": "乌蒙贵", "part": "家具"},
            {"id": 94, "name": "踏炎鞍饰", "star": false, "variant": false, "note": "", "boss": "乌蒙贵", "part": "马具"}
          ]
        },
        {
          "id": "v2-g13",
          "title": "南诏皇宫",
          "items": [
            {"id": 95, "name": "蒙舍力士像", "star": false, "variant": false, "note": "", "boss": "枯荣大师", "part": "家具"},
            {"id": 96, "name": "金红狩命", "star": false, "variant": false, "note": "", "boss": "阁逻鸿", "part": "背部"},
            {"id": 97, "name": "金红狩命·鸿", "star": false, "variant": true, "note": "", "boss": "阁逻鸿", "part": "背部"},
            {"id": 98, "name": "越析战象雕", "star": false, "variant": false, "note": "", "boss": "阁逻鸿", "part": "家具"},
            {"id": 99, "name": "阳剑坐障", "star": false, "variant": false, "note": "", "boss": "摩提耶罗", "part": "家具"},
            {"id": 100, "name": "仿铜敦博山炉", "star": false, "variant": false, "note": "", "boss": "摩提耶罗", "part": "家具"},
            {"id": 101, "name": "秋声烛影", "star": false, "variant": false, "note": "", "boss": "阁逻凤", "part": "背部"},
            {"id": 102, "name": "秋声烛影·鸿", "star": false, "variant": true, "note": "", "boss": "阁逻凤", "part": "背部"},
            {"id": 103, "name": "蒙舍战神像", "star": false, "variant": false, "note": "", "boss": "阁逻凤", "part": "家具"},
            {"id": 104, "name": "钧天", "star": false, "variant": false, "note": "", "boss": "李倓", "part": "背部"},
            {"id": 105, "name": "钧天·鸿", "star": false, "variant": true, "note": "", "boss": "李倓", "part": "背部"}
          ]
        }
      ]
    },
    {
      "id": "v3",
      "title": "安史之乱",
      "kind": "version",
      "groups": [
        {
          "id": "v3-g1",
          "title": "直城门",
          "items": [
            {"id": 106, "name": "阿史那汗旗", "star": false, "variant": false, "note": "", "boss": "阿史那承庆", "part": "背部"},
            {"id": 107, "name": "阿史那汗旗·鸿", "star": false, "variant": true, "note": "", "boss": "阿史那承庆", "part": "背部"}
          ]
        },
        {
          "id": "v3-g2",
          "title": "春明门",
          "items": [
            {"id": 108, "name": "血犀角", "star": false, "variant": false, "note": "", "boss": "严庄", "part": "背部"},
            {"id": 109, "name": "血犀角·鸿", "star": false, "variant": true, "note": "", "boss": "严庄", "part": "背部"}
          ]
        },
        {
          "id": "v3-g3",
          "title": "英雄雁门关之役",
          "items": [
            {"id": 110, "name": "狰目鬼角刀", "star": false, "variant": false, "note": "", "boss": "拓跋离", "part": "背部"},
            {"id": 111, "name": "狰目鬼角刀·鸿", "star": false, "variant": true, "note": "", "boss": "拓跋离", "part": "背部"}
          ]
        },
        {
          "id": "v3-g4",
          "title": "挑战璨翠海厅",
          "items": [
            {"id": 112, "name": "水长生·青金莲", "star": true, "variant": false, "note": "", "boss": "宇文画", "part": "背部"},
            {"id": 113, "name": "水长生 ·雪银莲", "star": false, "variant": true, "note": "", "boss": "宇文画", "part": "背部"}
          ]
        },
        {
          "id": "v3-g5",
          "title": "华清宫",
          "items": [
            {"id": 114, "name": "凤池璧影", "star": false, "variant": false, "note": "", "boss": "尹素颜", "part": "家具"},
            {"id": 115, "name": "骊山梦坐障", "star": false, "variant": false, "note": "", "boss": "阿依努尔", "part": "家具"},
            {"id": 116, "name": "降羽仙", "star": false, "variant": false, "note": "", "boss": "葛尔东赞", "part": "家具"}
          ]
        },
        {
          "id": "v3-g6",
          "title": "墨家密殿",
          "items": [
            {"id": 117, "name": "汉宫豆形灯", "star": false, "variant": false, "note": "", "boss": "白起", "part": "家具"},
            {"id": 118, "name": "公输之质", "star": false, "variant": false, "note": "", "boss": "白起", "part": "家具"}
          ]
        },
        {
          "id": "v3-g7",
          "title": "战宝军械库",
          "items": [
            {"id": 119, "name": "守贞匕", "star": false, "variant": false, "note": "", "boss": "萧沙", "part": "腰部"},
            {"id": 120, "name": "守贞匕·鸿", "star": false, "variant": true, "note": "", "boss": "萧沙", "part": "腰部"},
            {"id": 121, "name": "狼王战鼓", "star": false, "variant": false, "note": "", "boss": "萧沙", "part": "家具"}
          ]
        },
        {
          "id": "v3-g8",
          "title": "大明宫",
          "items": [
            {"id": 122, "name": "碧玉金玲牙梳", "star": false, "variant": false, "note": "", "boss": "独孤问俗", "part": "腰部"},
            {"id": 123, "name": "碧玉金玲牙梳·鸿", "star": false, "variant": true, "note": "", "boss": "独孤问俗", "part": "腰部"},
            {"id": 124, "name": "九天阖闾", "star": false, "variant": false, "note": "", "boss": "独孤问俗", "part": "家具"},
            {"id": 125, "name": "不见万物", "star": false, "variant": false, "note": "", "boss": "六道傀儡", "part": "背部"},
            {"id": 126, "name": "不见万物·鸿", "star": false, "variant": true, "note": "", "boss": "六道傀儡", "part": "背部"},
            {"id": 127, "name": "黑龙斩铁", "star": true, "variant": false, "note": "", "boss": "剑圣", "part": "背部"},
            {"id": 128, "name": "黑龙斩铁·鸿", "star": true, "variant": true, "note": "", "boss": "剑圣", "part": "背部"},
            {"id": 129, "name": "太液清光", "star": false, "variant": false, "note": "", "boss": "剑圣", "part": "家具"},
            {"id": 130, "name": "龙夺瑞", "star": false, "variant": false, "note": "", "boss": "无名", "part": "背部"},
            {"id": 131, "name": "龙夺瑞·鸿", "star": false, "variant": true, "note": "", "boss": "无名", "part": "背部"},
            {"id": 132, "name": "仙掌动", "star": false, "variant": false, "note": "", "boss": "无名", "part": "家具"},
            {"id": 133, "name": "白牡丹花篮绿瓷瓶", "star": false, "variant": false, "note": "", "boss": "伊玛目", "part": "背部"},
            {"id": 134, "name": "白牡丹花红釉瓶", "star": false, "variant": true, "note": "", "boss": "伊玛目", "part": "背部"},
            {"id": 135, "name": "毕方博山炉", "star": false, "variant": false, "note": "", "boss": "安禄山", "part": "家具"}
          ]
        },
        {
          "id": "v3-g9",
          "title": "血战天策",
          "items": [
            {"id": 136, "name": "纵贯线", "star": false, "variant": false, "note": "", "boss": "曹炎烈", "part": "腰部"},
            {"id": 137, "name": "纵贯线·鸿", "star": false, "variant": true, "note": "", "boss": "曹炎烈", "part": "腰部"},
            {"id": 138, "name": "至德战区图·立", "star": false, "variant": false, "note": "", "boss": "保护青骓牧场", "part": "家具"},
            {"id": 139, "name": "云湛重楼", "star": false, "variant": false, "note": "", "boss": "沙叱博", "part": "腰部"},
            {"id": 140, "name": "云湛重楼·鸿", "star": false, "variant": true, "note": "", "boss": "沙叱博", "part": "腰部"},
            {"id": 141, "name": "赤狼破刃", "star": false, "variant": false, "note": "", "boss": "阿史那从礼", "part": "背部"},
            {"id": 142, "name": "赤狼破刃·鸿", "star": false, "variant": true, "note": "", "boss": "阿史那从礼", "part": "背部"},
            {"id": 143, "name": "千人屠双鳄", "star": false, "variant": false, "note": "", "boss": "黑齿元佑", "part": "背部"},
            {"id": 144, "name": "千人屠双鳄·鸿", "star": false, "variant": true, "note": "", "boss": "黑齿元佑", "part": "背部"},
            {"id": 145, "name": "独乐咏", "star": false, "variant": false, "note": "", "boss": "苏曼莎", "part": "腰部"},
            {"id": 146, "name": "独乐咏·鸿", "star": false, "variant": true, "note": "", "boss": "苏曼莎", "part": "腰部"},
            {"id": 147, "name": "至德战区图·案", "star": false, "variant": false, "note": "", "boss": "苏曼莎", "part": "家具"},
            {"id": 148, "name": "剑诀·残篇二章", "star": false, "variant": false, "note": "", "boss": "苏曼莎", "part": "其它"},
            {"id": 149, "name": "一剑诀·总诀", "star": false, "variant": false, "note": "", "boss": "苏曼莎", "part": "其它"},
            {"id": 150, "name": "白蛟腹", "star": false, "variant": false, "note": "", "boss": "令狐伤", "part": "背部"},
            {"id": 151, "name": "白蛟腹·鸿", "star": false, "variant": true, "note": "", "boss": "令狐伤", "part": "背部"},
            {"id": 152, "name": "剑诀·残篇五章", "star": false, "variant": false, "note": "", "boss": "令狐伤", "part": "其它"}
          ]
        },
        {
          "id": "v3-g10",
          "title": "风雪稻香村",
          "items": [
            {"id": 153, "name": "困山河", "star": false, "variant": false, "note": "", "boss": "史朝义", "part": "腰部"},
            {"id": 154, "name": "困山河·鸿", "star": false, "variant": true, "note": "", "boss": "史朝义", "part": "腰部"},
            {"id": 155, "name": "影傀儡", "star": false, "variant": false, "note": "", "boss": "无名", "part": "背部"},
            {"id": 156, "name": "影傀儡·鸿", "star": false, "variant": true, "note": "", "boss": "无名", "part": "背部"},
            {"id": 157, "name": "觅影瓶", "star": true, "variant": false, "note": "", "boss": "无名", "part": "腰部"},
            {"id": 158, "name": "觅影瓶·鸿", "star": true, "variant": true, "note": "", "boss": "无名", "part": "腰部"}
          ]
        },
        {
          "id": "v3-g11",
          "title": "秦皇陵",
          "items": [
            {"id": 159, "name": "礼天地壶", "star": false, "variant": false, "note": "", "boss": "探雪", "part": "腰部"},
            {"id": 160, "name": "礼天地壶·鸿", "star": false, "variant": true, "note": "", "boss": "探雪", "part": "腰部"},
            {"id": 161, "name": "错金饰青铜牛灯", "star": false, "variant": false, "note": "", "boss": "探雪", "part": "家具"},
            {"id": 162, "name": "一统志", "star": false, "variant": false, "note": "", "boss": "探雪", "part": "家具"},
            {"id": 163, "name": "鬼神爵", "star": false, "variant": false, "note": "", "boss": "令狐伤", "part": "腰部"},
            {"id": 164, "name": "鬼神爵·鸿", "star": false, "variant": true, "note": "", "boss": "令狐伤", "part": "腰部"},
            {"id": 165, "name": "青耳钟", "star": false, "variant": false, "note": "", "boss": "安禄山", "part": "背部"},
            {"id": 166, "name": "青耳钟·鸿", "star": false, "variant": true, "note": "", "boss": "安禄山", "part": "背部"},
            {"id": 167, "name": "皇帝名", "star": false, "variant": false, "note": "", "boss": "安禄山", "part": "家具"}
          ]
        },
        {
          "id": "v3-g12",
          "title": "夜守孤城",
          "items": [
            {"id": 168, "name": "恶犬啖月", "star": false, "variant": false, "note": "", "boss": "田布戈", "part": "家具"},
            {"id": 169, "name": "神武盔", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "朝曦门防御战", "part": "背部"},
            {"id": 170, "name": "神武盔·鸿", "star": false, "variant": true, "note": "仅10人普通", "boss": "朝曦门防御战", "part": "背部"},
            {"id": 171, "name": "神羽盔", "star": false, "variant": false, "note": "仅10人普通与25人挑战", "boss": "朝曦门防御战", "part": "背部"},
            {"id": 172, "name": "神羽盔·鸿", "star": false, "variant": true, "note": "仅10人普通", "boss": "朝曦门防御战", "part": "背部"}
          ]
        },
        {
          "id": "v3-g15",
          "title": "逐虎驱狼",
          "items": [
            {"id": 177, "name": "圣祭玄火令", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "安雨", "part": "腰部"},
            {"id": 178, "name": "圣祭玄火令·鸿", "star": false, "variant": true, "note": "仅10人普通", "boss": "安雨", "part": "腰部"},
            {"id": 183, "name": "圣影令", "star": false, "variant": false, "note": "仅10人普通与25人挑战", "boss": "安雨", "part": "腰部"},
            {"id": 179, "name": "飞天", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "白陶", "part": "背部"},
            {"id": 180, "name": "飞天·鸿", "star": false, "variant": true, "note": "仅10人普通", "boss": "白陶", "part": "背部"},
            {"id": 184, "name": "玉玲珑", "star": false, "variant": false, "note": "仅10人普通与25人挑战", "boss": "白陶", "part": "背部"},
            {"id": 185, "name": "恶犬啖月", "star": false, "variant": false, "note": "", "boss": "白陶", "part": "家具"},
            {"id": 181, "name": "七煞", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "史思明", "part": "腰部"},
            {"id": 182, "name": "七煞·鸿", "star": false, "variant": true, "note": "仅10人普通", "boss": "史思明", "part": "腰部"},
            {"id": 186, "name": "贪狼", "star": false, "variant": false, "note": "仅10人普通与25人挑战", "boss": "史思明", "part": "腰部"}
          ]
        }
      ]
    },
    {
      "id": "v4",
      "title": "剑胆琴心",
      "kind": "version",
      "groups": [
        {
          "id": "v4-g1",
          "title": "微山书院",
          "items": [
            {"id": 187, "name": "万象包罗", "star": false, "variant": false, "note": "", "boss": "凤息颜", "part": "家具"},
            {"id": 188, "name": "仙芝清骨", "star": false, "variant": false, "note": "", "boss": "赵宫商", "part": "家具"},
            {"id": 189, "name": "溯梦", "star": false, "variant": false, "note": "", "boss": "月侍弓", "part": "背部"},
            {"id": 190, "name": "溯梦·鸿", "star": false, "variant": true, "note": "", "boss": "月侍弓", "part": "背部"}
          ]
        },
        {
          "id": "v4-g3",
          "title": "稻香密事",
          "items": [
            {"id": 191, "name": "琉璃顶香浮屠", "star": false, "variant": false, "note": "", "boss": "董龙", "part": "家具"}
          ]
        },
        {
          "id": "v4-g4",
          "title": "夕颜阁",
          "items": [
            {"id": 192, "name": "祥龙木桩", "star": false, "variant": false, "note": "", "boss": "柳夕的心魔", "part": "家具"}
          ]
        },
        {
          "id": "v4-g5",
          "title": "白帝水宫",
          "items": [
            {"id": 193, "name": "蚀月", "star": false, "variant": false, "note": "", "boss": "慕容绿珠", "part": "腰部"},
            {"id": 194, "name": "蚀月·鸿", "star": false, "variant": true, "note": "", "boss": "慕容绿珠", "part": "腰部"},
            {"id": 195, "name": "倒转亭台暖夜纱", "star": false, "variant": false, "note": "", "boss": "慕容绿珠", "part": "家具"},
            {"id": 196, "name": "绛焰", "star": false, "variant": false, "note": "", "boss": "宫天禅", "part": "背部"},
            {"id": 197, "name": "绛焰·鸿", "star": false, "variant": true, "note": "", "boss": "宫天禅", "part": "背部"}
          ]
        },
        {
          "id": "v4-g6",
          "title": "仙侣庭院",
          "items": [
            {"id": 198, "name": "相如意坐障", "star": false, "variant": false, "note": "", "boss": "李玚", "part": "家具"}
          ]
        },
        {
          "id": "v4-g7",
          "title": "花月别院",
          "items": [
            {"id": 199, "name": "夔龙问鼎", "star": false, "variant": false, "note": "", "boss": "李白", "part": "家具"}
          ]
        },
        {
          "id": "v4-g8",
          "title": "双曜亭",
          "items": [
            {"id": 200, "name": "赤珠飞电", "star": false, "variant": false, "note": "", "boss": "哥舒翰", "part": "坐骑"}
          ]
        },
        {
          "id": "v4-g9",
          "title": "锻刀厅",
          "items": [
            {"id": 201, "name": "雷煅柱", "star": false, "variant": false, "note": "", "boss": "柳愚", "part": "家具"}
          ]
        },
        {
          "id": "v4-g10",
          "title": "燕然峰",
          "items": [
            {"id": 202, "name": "熔金烈风", "star": false, "variant": false, "note": "", "boss": "李令霞", "part": "披风"},
            {"id": 203, "name": "运输机甲", "star": false, "variant": false, "note": "", "boss": "石斑", "part": "宠物"},
            {"id": 204, "name": "翻羽抹云驹", "star": false, "variant": false, "note": "", "boss": "石斑", "part": "坐骑"}
          ]
        },
        {
          "id": "v4-g11",
          "title": "辉天堑",
          "items": [
            {"id": 205, "name": "混沌此生", "star": false, "variant": false, "note": "", "boss": "月华", "part": "家具"}
          ]
        },
        {
          "id": "v4-g12",
          "title": "狼神殿",
          "items": [
            {"id": 206, "name": "阿豪", "star": false, "variant": false, "note": "仅10人普通", "boss": "乌索", "part": "宠物"},
            {"id": 207, "name": "遗忘的书函", "star": false, "variant": false, "note": "", "boss": "史思明", "part": "外装"}
          ]
        },
        {
          "id": "v4-g13",
          "title": "千雷殿",
          "items": [
            {"id": 208, "name": "天火之眼", "star": false, "variant": false, "note": "", "boss": "伊玛目", "part": "披风"},
            {"id": 209, "name": "擎风龙旗", "star": false, "variant": false, "note": "", "boss": "柳秀岳", "part": "背部"},
            {"id": 210, "name": "擎风龙旗·鸿", "star": false, "variant": true, "note": "仅10人普通", "boss": "柳秀岳", "part": "背部"},
            {"id": 211, "name": "雪啸刚风", "star": false, "variant": false, "note": "", "boss": "柳鸾旗", "part": "披风"}
          ]
        }
      ]
    },
    {
      "id": "v5",
      "title": "世外蓬莱",
      "kind": "version",
      "groups": [
        {
          "id": "v5-g1",
          "title": "周天屿",
          "items": [
            {"id": 212, "name": "画月岚", "star": false, "variant": false, "note": "", "boss": "白沫", "part": "腰部"}
          ]
        },
        {
          "id": "v5-g2",
          "title": "九辩馆",
          "items": [
            {"id": 213, "name": "栌斗廊柱", "star": false, "variant": false, "note": "", "boss": "蒹葭", "part": "家具"}
          ]
        },
        {
          "id": "v5-g3",
          "title": "英雄玄鹤别院",
          "items": [
            {"id": 214, "name": "旧禅镇", "star": false, "variant": false, "note": "任务道具[张十五日记·一]", "boss": "慧枯", "part": "腰部"}
          ]
        },
        {
          "id": "v5-g4",
          "title": "荒血路",
          "items": [
            {"id": 215, "name": "靛羽风鸟", "star": false, "variant": false, "note": "需前置任务，除挑战外难度皆可对话武长生开启隐藏boss", "boss": "靛羽风鸟", "part": "玩具"}
          ]
        },
        {
          "id": "v5-g5",
          "title": "青莲狱",
          "items": [
            {"id": 216, "name": "九州定鼎", "star": true, "variant": false, "note": "仅10人普通和25人挑战", "boss": "伊玛目", "part": "背部"}
          ]
        },
        {
          "id": "v5-g6",
          "title": "巨冥湾",
          "items": [
            {"id": 217, "name": "天怒惊霆戟", "star": false, "variant": false, "note": "", "boss": "鬼首/10人姐妹花", "part": "背部"},
            {"id": 218, "name": "鑫鑫", "star": false, "variant": false, "note": "", "boss": "无面鬼", "part": "宠物"},
            {"id": 219, "name": "相映红", "star": true, "variant": false, "note": "仅25人挑战竞速", "boss": "龙须", "part": "腰部"},
            {"id": 220, "name": "六耳鲵", "star": false, "variant": false, "note": "仅25人挑战竞速", "boss": "龙须", "part": "宠物"},
            {"id": 221, "name": "猎寇豪侠", "star": false, "variant": false, "note": "仅25人挑战竞速", "boss": "龙须", "part": "称号"}
          ]
        },
        {
          "id": "v5-g8",
          "title": "敖龙岛",
          "items": [
            {"id": 222, "name": "赤纹野正宗", "star": false, "variant": false, "note": "", "boss": "藤原武裔", "part": "腰部"},
            {"id": 223, "name": "隐狐匿踪", "star": true, "variant": false, "note": "", "boss": "源思弦", "part": "面部"},
            {"id": 224, "name": "木木", "star": false, "variant": false, "note": "", "boss": "驺吾", "part": "宠物"},
            {"id": 225, "name": "星云踏月骓", "star": false, "variant": false, "note": "", "boss": "方有崖", "part": "坐骑"},
            {"id": 226, "name": "石剑·溟灵", "star": true, "variant": false, "note": "仅25人英雄", "boss": "竞速", "part": "背部"},
            {"id": 365, "name": "一剑定星辰", "star": false, "variant": false, "note": "仅25人英雄", "boss": "竞速", "part": "称号"}
          ]
        },
        {
          "id": "v5-g10",
          "title": "范阳夜变",
          "items": [
            {"id": 227, "name": "簪花空竹", "star": false, "variant": false, "note": "", "boss": "厌夜", "part": "背部"},
            {"id": 228, "name": "弃身·肆", "star": true, "variant": false, "note": "", "boss": "迟驻", "part": "腰部"},
            {"id": 229, "name": "幽明录", "star": false, "variant": false, "note": "", "boss": "白某", "part": "宠物"},
            {"id": 230, "name": "聆音", "star": true, "variant": false, "note": "", "boss": "安小逢", "part": "腰部"},
            {"id": 231, "name": "润州绣舞筵", "star": false, "variant": false, "note": "", "boss": "安小逢", "part": "家具"},
            {"id": 232, "name": "夜泊蝶影", "star": false, "variant": false, "note": "除25人普通难度", "boss": "安小逢", "part": "披风"},
            {"id": 233, "name": "九州定鼎", "star": true, "variant": false, "note": "", "boss": "幻境迟驻", "part": "背部"},
            {"id": 234, "name": "鑫鑫", "star": false, "variant": false, "note": "必掉", "boss": "幻境迟驻", "part": "宠物"},
            {"id": 235, "name": "簪花空竹", "star": false, "variant": false, "note": "", "boss": "幻境迟驻", "part": "背部"},
            {"id": 236, "name": "弃身·肆", "star": false, "variant": false, "note": "", "boss": "幻境迟驻", "part": "腰部"},
            {"id": 237, "name": "弹指去来", "star": false, "variant": false, "note": "必掉", "boss": "幻境迟驻", "part": "称号"},
            {"id": 238, "name": "一朵精致的百合花", "star": false, "variant": false, "note": "", "boss": "幻境安小逢", "part": "外装"},
            {"id": 239, "name": "聆音", "star": true, "variant": false, "note": "", "boss": "幻境安小逢", "part": "腰部"},
            {"id": 240, "name": "夜泊蝶影", "star": false, "variant": false, "note": "", "boss": "幻境安小逢", "part": "披风"},
            {"id": 241, "name": "弹指去来", "star": false, "variant": false, "note": "必掉", "boss": "幻境安小逢", "part": "称号"},
            {"id": 242, "name": "天怒惊霆戟", "star": false, "variant": false, "note": "必掉", "boss": "幻境安小逢", "part": "背部"}
          ]
        }
      ]
    },
    {
      "id": "v6",
      "title": "奉天证道",
      "kind": "version",
      "groups": [
        {
          "id": "v6-g1",
          "title": "英雄月落三星",
          "items": [
            {"id": 243, "name": "秋露白", "star": false, "variant": false, "note": "任务道具[染血的笔]", "boss": "韩敬青", "part": "腰部"}
          ]
        },
        {
          "id": "v6-g2",
          "title": "英雄武氏别院",
          "items": [
            {"id": 244, "name": "长绥佩", "star": false, "variant": false, "note": "", "boss": "武云阙", "part": "腰部"}
          ]
        },
        {
          "id": "v6-g3",
          "title": "达摩洞",
          "items": [
            {"id": 245, "name": "活色生香", "star": false, "variant": false, "note": "", "boss": "宓桃", "part": "腰部"},
            {"id": 246, "name": "冰蚕龙渡", "star": false, "variant": false, "note": "", "boss": "武雪散", "part": "腰部"},
            {"id": 247, "name": "猿神发带", "star": false, "variant": false, "note": "", "boss": "猿飞", "part": "头饰"},
            {"id": 248, "name": "漫漫香罗", "star": false, "variant": false, "note": "", "boss": "哑头陀", "part": "坐骑"},
            {"id": 249, "name": "阿修罗像", "star": false, "variant": false, "note": "", "boss": "岳琳", "part": "家具"}
          ]
        },
        {
          "id": "v6-g4",
          "title": "白帝江关",
          "items": [
            {"id": 250, "name": "鲤跃龙门", "star": false, "variant": false, "note": "", "boss": "海荼", "part": "背部"},
            {"id": 251, "name": "血佑铃", "star": false, "variant": false, "note": "", "boss": "姜集苦", "part": "腰部"},
            {"id": 252, "name": "御马踏金·头饰", "star": false, "variant": false, "note": "", "boss": "宇文灭", "part": "马具"},
            {"id": 253, "name": "御马踏金·鞍饰", "star": false, "variant": false, "note": "", "boss": "宇文灭", "part": "马具"},
            {"id": 254, "name": "御马踏金·足饰", "star": false, "variant": false, "note": "", "boss": "宇文灭", "part": "马具"},
            {"id": 255, "name": "御马踏金", "star": false, "variant": false, "note": "", "boss": "宇文灭", "part": "马具"},
            {"id": 256, "name": "飞毛将军", "star": false, "variant": false, "note": "", "boss": "宫威", "part": "坐骑"},
            {"id": 257, "name": "清泉侍女像", "star": false, "variant": false, "note": "", "boss": "宫傲", "part": "家具"},
            {"id": 258, "name": "阔豪", "star": false, "variant": false, "note": "", "boss": "宫傲", "part": "称号"}
          ]
        },
        {
          "id": "v6-g5",
          "title": "雷域大泽",
          "items": [
            {"id": 259, "name": "大眼崽", "star": false, "variant": false, "note": "", "boss": "桑乔", "part": "宠物"},
            {"id": 260, "name": "灵虫石像", "star": false, "variant": false, "note": "", "boss": "悉达罗摩", "part": "家具"},
            {"id": 261, "name": "脊骨王座", "star": false, "variant": false, "note": "", "boss": "尤珈罗摩", "part": "家具"},
            {"id": 262, "name": "荒原切", "star": false, "variant": false, "note": "", "boss": "月泉淮", "part": "腰部"},
            {"id": 263, "name": "掠影无迹", "star": false, "variant": false, "note": "", "boss": "月泉淮", "part": "背部"},
            {"id": 264, "name": "游空竹翼", "star": false, "variant": false, "note": "", "boss": "乌蒙贵", "part": "背部"}
          ]
        },
        {
          "id": "v6-g6",
          "title": "河阳之战",
          "items": [
            {"id": 265, "name": "头顶表情【爆炸】", "star": false, "variant": false, "note": "", "boss": "勒齐那", "part": "表情"},
            {"id": 266, "name": "北拒风狼", "star": false, "variant": false, "note": "", "boss": "阿阁诺", "part": "家具"},
            {"id": 267, "name": "百战同心", "star": false, "variant": false, "note": "", "boss": "阿阁诺", "part": "家具"},
            {"id": 268, "name": "云鹤报捷", "star": false, "variant": false, "note": "", "boss": "周通忌", "part": "玩具"},
            {"id": 269, "name": "玄域辟甲·头饰", "star": false, "variant": false, "note": "", "boss": "周贽", "part": "马具"},
            {"id": 270, "name": "玄域辟甲·鞍饰", "star": false, "variant": false, "note": "", "boss": "周贽", "part": "马具"},
            {"id": 271, "name": "玄域辟甲·足饰", "star": false, "variant": false, "note": "", "boss": "周贽", "part": "马具"},
            {"id": 272, "name": "玄域辟甲", "star": false, "variant": false, "note": "", "boss": "周贽", "part": "马具"},
            {"id": 273, "name": "扇风耳", "star": false, "variant": false, "note": "", "boss": "常宿", "part": "宠物"},
            {"id": 274, "name": "墨言", "star": true, "variant": false, "note": "", "boss": "常宿", "part": "背部"}
          ]
        }
      ]
    },
    {
      "id": "v7",
      "title": "横刀断浪",
      "kind": "version",
      "groups": [
        {
          "id": "v7-g1",
          "title": "英雄镇海阁地井",
          "items": [
            {"id": 275, "name": "烈风铁锚", "star": false, "variant": false, "note": "", "boss": "苍森", "part": "背部"}
          ]
        },
        {
          "id": "v7-g2",
          "title": "英雄幽藤馆",
          "items": [
            {"id": 276, "name": "羽客藏锋", "star": false, "variant": false, "note": "", "boss": "藤原广嗣", "part": "背部"}
          ]
        },
        {
          "id": "v7-g3",
          "title": "英雄沃石院",
          "items": [
            {"id": 277, "name": "鸣地大锤", "star": false, "variant": false, "note": "", "boss": "吕一平", "part": "背部"}
          ]
        },
        {
          "id": "v7-g4",
          "title": "英雄江天夜宴",
          "items": [
            {"id": 278, "name": "妄念之贪", "star": false, "variant": false, "note": "", "boss": "笑妆娘", "part": "腰部"}
          ]
        },
        {
          "id": "v7-g5",
          "title": "英雄/挑战鹿桥驿",
          "items": [
            {"id": 279, "name": "吹狼啸", "star": false, "variant": false, "note": "", "boss": "辛万时", "part": "腰部"}
          ]
        },
        {
          "id": "v7-g6",
          "title": "英雄栖灵洞天·旧事",
          "items": [
            {"id": 280, "name": "乘黄小饼", "star": false, "variant": false, "note": "", "boss": "魏鑫", "part": "背部"}
          ]
        },
        {
          "id": "v7-g7",
          "title": "西津渡",
          "items": [
            {"id": 281, "name": "卯金修德", "star": false, "variant": false, "note": "", "boss": "刘展", "part": "背部"},
            {"id": 282, "name": "相思尽", "star": false, "variant": false, "note": "", "boss": "苏凤楼", "part": "腰部"},
            {"id": 283, "name": "比翼剪", "star": false, "variant": false, "note": "", "boss": "韩敬青", "part": "背部"},
            {"id": 284, "name": "静子", "star": false, "variant": false, "note": "", "boss": "藤原佑也", "part": "宠物"},
            {"id": 285, "name": "泽心龙头像", "star": false, "variant": false, "note": "", "boss": "藤原佑也", "part": "家具"},
            {"id": 286, "name": "焚金阙", "star": false, "variant": false, "note": "仅10人普通与25人英雄", "boss": "李重茂", "part": "外装"},
            {"id": 287, "name": "赤发狻猊", "star": false, "variant": false, "note": "仅10人普通", "boss": "李重茂", "part": "头饰"}
          ]
        },
        {
          "id": "v7-g8",
          "title": "武狱黑牢",
          "items": [
            {"id": 288, "name": "驭己刃", "star": false, "variant": false, "note": "", "boss": "乐临川", "part": "腰部"},
            {"id": 289, "name": "象心灵犀", "star": false, "variant": false, "note": "", "boss": "牛波", "part": "玩具"},
            {"id": 290, "name": "心定", "star": false, "variant": false, "note": "", "boss": "和正", "part": "头饰"},
            {"id": 291, "name": "幽兰引芳", "star": false, "variant": false, "note": "", "boss": "武云阙", "part": "称号"},
            {"id": 292, "name": "武氏挂旗", "star": false, "variant": false, "note": "", "boss": "武云阙", "part": "家具"},
            {"id": 293, "name": "白鬼血泣", "star": false, "variant": false, "note": "", "boss": "翁幼之", "part": "披风"}
          ]
        },
        {
          "id": "v7-g9",
          "title": "九老洞",
          "items": [
            {"id": 294, "name": "武圣", "star": false, "variant": false, "note": "", "boss": "钟不归", "part": "背部"},
            {"id": 295, "name": "不渡", "star": true, "variant": false, "note": "", "boss": "岑伤", "part": "腰部"},
            {"id": 296, "name": "灵龟·卜逆", "star": false, "variant": false, "note": "", "boss": "鬼筹", "part": "坐骑"},
            {"id": 297, "name": "朱雀·灼", "star": false, "variant": false, "note": "", "boss": "鬼筹", "part": "家具"},
            {"id": 298, "name": "青龙·木", "star": false, "variant": false, "note": "", "boss": "鬼筹", "part": "家具"},
            {"id": 299, "name": "白虎·穴", "star": false, "variant": false, "note": "", "boss": "鬼筹", "part": "家具"},
            {"id": 300, "name": "玄武·水", "star": false, "variant": false, "note": "", "boss": "鬼筹", "part": "家具"},
            {"id": 301, "name": "麒麟·祝瑞", "star": false, "variant": false, "note": "", "boss": "麒麟", "part": "宠物"},
            {"id": 302, "name": "幻月", "star": true, "variant": false, "note": "", "boss": "月泉淮", "part": "腰部"}
          ]
        },
        {
          "id": "v7-g10",
          "title": "冷龙峰",
          "items": [
            {"id": 303, "name": "涉海翎", "star": false, "variant": false, "note": "仅帽子", "boss": "葛木寒", "part": "外装"},
            {"id": 304, "name": "透骨香", "star": false, "variant": false, "note": "", "boss": "雨轻红", "part": "腰部"},
            {"id": 305, "name": "转珠天轮", "star": false, "variant": false, "note": "", "boss": "喜雅", "part": "玩具"},
            {"id": 306, "name": "鸷", "star": false, "variant": false, "note": "", "boss": "鹰眼客", "part": "宠物"},
            {"id": 307, "name": "炽芒·邪锋", "star": true, "variant": false, "note": "", "boss": "赤幽明、赤厄明", "part": "腰部"},
            {"id": 308, "name": "祆教神鸟像", "star": false, "variant": false, "note": "", "boss": "赤幽明、赤厄明", "part": "家具"}
          ]
        }
      ]
    },
    {
      "id": "v8",
      "title": "丝路风语",
      "kind": "version",
      "groups": [
        {
          "id": "v8-g1",
          "title": "英雄不染窟",
          "items": [
            {"id": 309, "name": "断魂啼", "star": false, "variant": false, "note": "", "boss": "雨轻红", "part": "腰部"}
          ]
        },
        {
          "id": "v8-g2",
          "title": "英雄风砂旧垒",
          "items": [
            {"id": 310, "name": "旧荣", "star": false, "variant": false, "note": "", "boss": "刘重", "part": "背部"}
          ]
        },
        {
          "id": "v8-g3",
          "title": "英雄冰川宫宝库",
          "items": [
            {"id": 311, "name": "雪山配草原", "star": false, "variant": false, "note": "", "boss": "思结日", "part": "背部"}
          ]
        },
        {
          "id": "v8-g4",
          "title": "英雄天龙寺",
          "items": [
            {"id": 312, "name": "思尘", "star": false, "variant": false, "note": "", "boss": "段业声", "part": "腰部"}
          ]
        },
        {
          "id": "v8-g5",
          "title": "一之窟",
          "items": [
            {"id": 313, "name": "像龙般若功", "star": false, "variant": false, "note": "", "boss": "韦柔丝", "part": "玩具"},
            {"id": 314, "name": "圣洁之裁", "star": false, "variant": false, "note": "", "boss": "宋泉", "part": "腰部"},
            {"id": 315, "name": "捭阖拳套礼盒", "star": false, "variant": false, "note": "", "boss": "伍靖远", "part": "手饰"},
            {"id": 316, "name": "波塔", "star": false, "variant": false, "note": "", "boss": "苏什", "part": "宠物"},
            {"id": 317, "name": "玄缘番锦袍", "star": false, "variant": false, "note": "", "boss": "芭德", "part": "外装"},
            {"id": 318, "name": "络墨璃竹镜", "star": false, "variant": false, "note": "", "boss": "芭德", "part": "眼饰"},
            {"id": 319, "name": "点春晴", "star": false, "variant": false, "note": "仅10人普通与25人英雄竞速", "boss": "芭德", "part": "外装"},
            {"id": 320, "name": "风舞者", "star": false, "variant": false, "note": "仅25人英雄竞速", "boss": "芭德", "part": "称号"},
            {"id": 321, "name": "定风珠", "star": false, "variant": false, "note": "仅25人英雄竞速", "boss": "芭德", "part": "腰部"}
          ]
        },
        {
          "id": "v8-g6",
          "title": "太极宫",
          "items": [
            {"id": 322, "name": "云凤嵌珠金香囊", "star": false, "variant": false, "note": "", "boss": "刑廷恩", "part": "腰部"},
            {"id": 323, "name": "虚相", "star": false, "variant": false, "note": "", "boss": "许灵素", "part": "面部"},
            {"id": 324, "name": "踏野狂花", "star": false, "variant": false, "note": "", "boss": "侯青", "part": "背部"},
            {"id": 325, "name": "梦执山河", "star": true, "variant": false, "note": "", "boss": "李系", "part": "腰部"},
            {"id": 326, "name": "小红一百", "star": false, "variant": false, "note": "", "boss": "年勒", "part": "宠物"},
            {"id": 327, "name": "维骐", "star": false, "variant": false, "note": "", "boss": "薛琢玉", "part": "坐骑"},
            {"id": 328, "name": "龙奉音立镜", "star": false, "variant": false, "note": "", "boss": "薛琢玉", "part": "家具"}
          ]
        },
        {
          "id": "v8-g7",
          "title": "挑战空城殿",
          "items": [
            {"id": 329, "name": "苍穹", "star": false, "variant": false, "note": "", "boss": "池清川", "part": "宠物"},
            {"id": 330, "name": "如愿", "star": false, "variant": false, "note": "", "boss": "李倓", "part": "白发"},
            {"id": 331, "name": "帝轨", "star": true, "variant": false, "note": "", "boss": "李倓", "part": "背部"}
          ]
        },
        {
          "id": "v8-g9",
          "title": "弓月城",
          "items": [
            {"id": 332, "name": "忏", "star": false, "variant": false, "note": "", "boss": "巴图仁钦", "part": "腰部"},
            {"id": 333, "name": "雄心", "star": false, "variant": false, "note": "", "boss": "竭勒", "part": "腰部"},
            {"id": 334, "name": "星宿观象", "star": false, "variant": false, "note": "", "boss": "图南子", "part": "背部"},
            {"id": 335, "name": "披风快意·头饰", "star": false, "variant": false, "note": "", "boss": "叶葵", "part": "马具"},
            {"id": 336, "name": "披风快意·鞍饰", "star": false, "variant": false, "note": "", "boss": "叶葵", "part": "马具"},
            {"id": 337, "name": "披风快意·足饰", "star": false, "variant": false, "note": "", "boss": "叶葵", "part": "马具"},
            {"id": 338, "name": "披风快意·马饰", "star": false, "variant": false, "note": "", "boss": "叶葵", "part": "马具"},
            {"id": 339, "name": "绘面", "star": true, "variant": false, "note": "", "boss": "尹雪尘", "part": "面部"}
          ]
        },
        {
          "id": "v8-g10",
          "title": "挑战缚罪之渊",
          "items": [
            {"id": 340, "name": "阿里曼之怒", "star": false, "variant": false, "note": "", "boss": "阿里曼幻身", "part": "坐骑"},
            {"id": 341, "name": "罪血圣衫", "star": true, "variant": false, "note": "", "boss": "阿萨辛", "part": "腰部"},
            {"id": 342, "name": "阿里曼秘典", "star": true, "variant": false, "note": "", "boss": "阿萨辛", "part": "背部"}
          ]
        },
        {
          "id": "v8-g11",
          "title": "英雄獭山岛",
          "items": [
            {"id": 375, "name": "溯游", "star": false, "variant": false, "note": "", "boss": "瓦赫拉", "part": "背部"}
          ]
        }
      ]
    },
    {
      "id": "v10",
      "title": "苍生铸世",
      "kind": "version",
      "groups": [
        {
          "id": "v10-g1",
          "title": "英雄南山马场",
          "items": [
            {"id": 366, "name": "见节箸", "star": false, "variant": false, "note": "", "boss": "宓萱", "part": "背部"}
          ]
        },
        {
          "id": "v10-g2",
          "title": "英雄玄元观",
          "items": [
            {"id": 367, "name": "狸奴招祟", "star": false, "variant": false, "note": "", "boss": "韦人杰", "part": "面部"}
          ]
        },
        {
          "id": "v10-g3",
          "title": "英雄大阳津",
          "items": [
            {"id": 368, "name": "黑水长明", "star": false, "variant": false, "note": "", "boss": "烛鳞官", "part": "腰部"}
          ]
        },
        {
          "id": "v10-g4",
          "title": "昊渊极",
          "items": [
            {"id": 369, "name": "吉脑瓜", "star": false, "variant": false, "note": "", "boss": "四月初吉", "part": "腰部"}
          ]
        },
        {
          "id": "v10-g5",
          "title": "洛阳之战",
          "items": [
            {"id": 370, "name": "白狼啸月", "star": false, "variant": false, "note": "", "boss": "突利和顺", "part": "面部"},
            {"id": 371, "name": "天骸", "star": false, "variant": false, "note": "", "boss": "田承嗣", "part": "背部"},
            {"id": 372, "name": "众相无我", "star": false, "variant": false, "note": "", "boss": "伊曼·寂夜、伊曼·逐焰", "part": "面部"},
            {"id": 373, "name": "炽虎", "star": false, "variant": false, "note": "", "boss": "阿史那承庆", "part": "宠物"},
            {"id": 374, "name": "帝煞玄甲", "star": false, "variant": false, "note": "", "boss": "史朝义", "part": "外装"}
          ]
        }
      ]
    },
    {
      "id": "v9",
      "title": "通用",
      "kind": "version",
      "groups": [
        {
          "id": "v9-g1",
          "title": "10人武林通鉴秘周常",
          "items": [
            {"id": 343, "name": "赐清平", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "背部"},
            {"id": 344, "name": "卦预乾坤", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "背部"},
            {"id": 345, "name": "朝露昙华", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "背部"}
          ]
        },
        {
          "id": "v9-g2",
          "title": "10人当赛季本组队模式满人掉落",
          "items": [
            {"id": 356, "name": "小鹿仙", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "腰部"},
            {"id": 357, "name": "兔每每", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "腰部"},
            {"id": 358, "name": "礼吉小灵机", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "腰部"},
            {"id": 359, "name": "咩椰", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "腰部"},
            {"id": 360, "name": "萝卜叼", "star": true, "variant": false, "note": "", "boss": "关底boss", "part": "腰部"}
          ]
        }
      ]
    },
    {
      "id": "anniv",
      "title": "忆兮·十周年出品",
      "kind": "anniversary",
      "groups": [
        {
          "id": "anniv-g1",
          "title": "普通秘境",
          "items": [
            {"id": 346, "name": "忆兮·从来不用", "star": false, "variant": false, "note": "", "boss": "普通荻花宫前山·卫栖梧", "part": ""},
            {"id": 347, "name": "忆兮·朱琉璃弁天", "star": false, "variant": false, "note": "", "boss": "普通日轮山城·源明雅", "part": ""},
            {"id": 348, "name": "忆兮·日影天宇姬神", "star": false, "variant": false, "note": "", "boss": "普通日轮山城·八岐大蛇", "part": ""},
            {"id": 349, "name": "忆兮·城守铁龙斧", "star": false, "variant": false, "note": "", "boss": "普通风雨稻香村·殷不为", "part": ""},
            {"id": 350, "name": "忆兮·贪眼黑狼刀", "star": false, "variant": false, "note": "", "boss": "普通风雨稻香村·秦雷", "part": ""}
          ]
        },
        {
          "id": "anniv-g2",
          "title": "英雄荻花前山、英雄日轮山城、英雄天子峰、英雄风雨稻香村",
          "items": [
            {"id": 351, "name": "忆兮·飞星流彩", "star": false, "variant": false, "note": "", "boss": "全首领", "part": ""},
            {"id": 352, "name": "忆兮·黛雪剑", "star": false, "variant": false, "note": "", "boss": "全首领", "part": ""},
            {"id": 353, "name": "忆兮·盘龙齐眉棍", "star": false, "variant": false, "note": "", "boss": "全首领", "part": ""},
            {"id": 354, "name": "忆兮·横江锁", "star": false, "variant": false, "note": "", "boss": "全首领", "part": ""},
            {"id": 355, "name": "忆兮·猿骨笛", "star": false, "variant": false, "note": "", "boss": "全首领", "part": ""}
          ]
        }
      ]
    }
  ]
};
