/* 手动维护数据源 —— 新增数据写在这里即可，无需修改 data.js 或原表。
 *
 * 格式示例：
 * window.MANUAL_LOOT_DATA = [
 *   {
 *     "id": 90001,            // 唯一数字，建议 90000 以上
 *     "version": "丝路风语",   // 版本；留空则归入「手动添加」
 *     "group": "某副本",       // 副本名
 *     "mode": "party",        // 可选；"raid" 团队副本 / "party" 小队副本，留空按待分类处理
 *     "mergedId": "8_110",    // 可选；留空会自动查询，冲突时手动填写
 *     "item": {
 *       "name": "挂件名",
 *       "part": "腰部",
 *       "boss": "首领名",
 *       "note": "备注",
 *       "star": false,
 *       "variant": false
 *     }
 *   }
 * ];
 *
 * 本页面不提供维护入口，所有新增都通过编辑本文件完成。
 */
window.MANUAL_LOOT_DATA = [];
