// ============================================================================
// 配方数据
// MVP：12 个配方
// - ingredients 长度必须等于 slotCount（3）
// - orderMatters=false 时，RecipeManager 按道具 ID 排序后匹配（无序）
// - allowRepeat=false 时，同一配方不接受重复道具（但槽位本身可以放入相同道具）
// ============================================================================

export const RECIPES = [
  {
    id: 'recipe_001',
    name: '温暖的礼物',
    ingredients: ['item_flower', 'item_honey', 'item_letter'],
    reward: 100,
    successText: '兔兔抱着温暖的礼物笑了！',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_002',
    name: '甜蜜下午茶',
    ingredients: ['item_cake', 'item_honey', 'item_candy'],
    reward: 100,
    successText: '小熊面包师开始吧唧吧唧吃啦～',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_003',
    name: '星空宝箱',
    ingredients: ['item_star', 'item_moon', 'item_rainbow'],
    reward: 200,
    successText: '星星采集者的宝箱装满了整个夜空！',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_004',
    name: '诗意包裹',
    ingredients: ['item_letter', 'item_envelope', 'item_stamp'],
    reward: 100,
    successText: '云朵诗人提笔写下一首小诗。',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_005',
    name: '海洋愿望',
    ingredients: ['item_flower', 'item_star', 'item_candy'],
    reward: 200,
    successText: '小鲸宝宝跃出海面欢呼啦！',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_006',
    name: '夜晚礼物',
    ingredients: ['item_moon', 'item_stamp', 'item_flower'],
    reward: 100,
    successText: '萤火虫信使在夜里发光启程了！',
    orderMatters: false,
    allowRepeat: false,
  },

  // ---- 通用配方（对应访客愿望之外的委托） ----
  {
    id: 'recipe_007',
    name: '粉色惊喜',
    ingredients: ['item_rose', 'item_candy', 'item_letter'],
    reward: 100,
    successText: '一份粉粉的惊喜寄出去了！',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_008',
    name: '雨后回忆',
    ingredients: ['item_rainbow', 'item_dandelion', 'item_envelope'],
    reward: 100,
    successText: '雨后的信封带着彩虹色的回忆。',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_009',
    name: '暖阳包裹',
    ingredients: ['item_flower', 'item_honey', 'item_stamp'],
    reward: 100,
    successText: '暖洋洋的包裹被寄走了！',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_010',
    name: '星夜密语',
    ingredients: ['item_star', 'item_moon', 'item_letter'],
    reward: 100,
    successText: '星夜里悄悄寄出了一封密语。',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_011',
    name: '梦幻花园',
    ingredients: ['item_rose', 'item_dandelion', 'item_flower'],
    reward: 100,
    successText: '一个小小的梦幻花园被打包寄走了！',
    orderMatters: false,
    allowRepeat: false,
  },
  {
    id: 'recipe_012',
    name: '蜂蜜小屋',
    ingredients: ['item_honey', 'item_cake', 'item_flower'],
    reward: 100,
    successText: '甜甜的蜂蜜小屋被送到了！',
    orderMatters: false,
    allowRepeat: false,
  },
];
