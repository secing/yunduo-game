// ============================================================================
// 访客角色数据
// MVP：6 个访客（common × 4, rare × 1, special × 1）
// 所有访客必须关联有效的 recipeId
// ============================================================================

export const VISITORS = [
  {
    id: 'visitor_001',
    name: '兔兔邮递员',
    emoji: '🐰',
    avatar: 'character_rabbit.svg',
    personality: 'warm',
    rarity: 'common',
    requestId: 'recipe_001',
    dialogue: '我想寄一份温暖的礼物给远方的朋友！',
    hint: '鲜花 + 蜂蜜 + 信纸，就是温暖的味道～',
  },
  {
    id: 'visitor_002',
    name: '小熊面包师',
    emoji: '🐻',
    avatar: 'character_bear.svg',
    personality: 'cheerful',
    rarity: 'common',
    requestId: 'recipe_002',
    dialogue: '嘿嘿，今天想尝尝甜甜的下午茶！',
    hint: '蛋糕 + 蜂蜜 + 糖果，我全都想要！',
  },
  {
    id: 'visitor_003',
    name: '星星采集者',
    emoji: '⭐',
    avatar: 'character_star.svg',
    personality: 'curious',
    rarity: 'rare',
    requestId: 'recipe_003',
    dialogue: '我要收集装满一整个星空的宝箱！',
    hint: '星星 + 月亮 + 彩虹，一起发光吧！',
  },
  {
    id: 'visitor_004',
    name: '云朵诗人',
    emoji: '☁️',
    avatar: 'character_cloud.svg',
    personality: 'gentle',
    rarity: 'common',
    requestId: 'recipe_004',
    dialogue: '请帮我把信和邮票装进信封里吧～',
    hint: '信纸 + 信封 + 邮票，诗意的组合。',
  },
  {
    id: 'visitor_005',
    name: '小鲸宝宝',
    emoji: '🐋',
    avatar: 'character_whale.svg',
    personality: 'playful',
    rarity: 'special',
    requestId: 'recipe_005',
    dialogue: '嘻嘻，我想要一份来自大海的惊喜！',
    hint: '鲜花 + 星星 + 糖果，就是大海的颜色哦！',
  },
  {
    id: 'visitor_006',
    name: '萤火虫信使',
    emoji: '🦋',
    avatar: 'character_firefly.svg',
    personality: 'mysterious',
    rarity: 'common',
    requestId: 'recipe_006',
    dialogue: '夜晚的时候，需要一点点亮它的东西……',
    hint: '月亮 + 邮票 + 鲜花，会在夜里发光。',
  },
];
