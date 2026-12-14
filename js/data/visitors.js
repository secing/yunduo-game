// ============================================================================
// 访客角色数据
// MVP：6 个访客（common × 4, rare × 1, special × 1）
// 每位访客拥有多个愿望变体（requestIds），每次到访随机抽取一个，
// 24 个配方全部被覆盖，保证新旧道具都会出现在委托组合里。
// ============================================================================

export const VISITORS = [
  {
    id: 'visitor_001',
    name: '兔兔邮递员',
    emoji: '🐰',
    avatar: 'character_rabbit.svg',
    personality: 'warm',
    rarity: 'common',
    requestIds: ['recipe_001', 'recipe_013', 'recipe_020', 'recipe_007'],
    dialogue: '我想寄一份温暖的礼物给远方的朋友！',
  },
  {
    id: 'visitor_002',
    name: '小熊面包师',
    emoji: '🐻',
    avatar: 'character_bear.svg',
    personality: 'cheerful',
    rarity: 'common',
    requestIds: ['recipe_002', 'recipe_015', 'recipe_022', 'recipe_014'],
    dialogue: '嘿嘿，今天想尝尝甜甜的下午茶！',
  },
  {
    id: 'visitor_003',
    name: '星星采集者',
    emoji: '⭐',
    avatar: 'character_star.svg',
    personality: 'curious',
    rarity: 'rare',
    requestIds: ['recipe_003', 'recipe_010', 'recipe_019', 'recipe_021'],
    dialogue: '我要收集装满一整个星空的宝箱！',
  },
  {
    id: 'visitor_004',
    name: '云朵诗人',
    emoji: '☁️',
    avatar: 'character_cloud.svg',
    personality: 'gentle',
    rarity: 'common',
    requestIds: ['recipe_004', 'recipe_017', 'recipe_023', 'recipe_008'],
    dialogue: '请帮我把心意装进信封里吧～',
  },
  {
    id: 'visitor_005',
    name: '小鲸宝宝',
    emoji: '🐋',
    avatar: 'character_whale.svg',
    personality: 'playful',
    rarity: 'special',
    requestIds: ['recipe_005', 'recipe_016', 'recipe_009', 'recipe_018'],
    dialogue: '嘻嘻，我想要一份来自大海的惊喜！',
  },
  {
    id: 'visitor_006',
    name: '萤火虫信使',
    emoji: '🦋',
    avatar: 'character_firefly.svg',
    personality: 'mysterious',
    rarity: 'common',
    requestIds: ['recipe_006', 'recipe_011', 'recipe_012', 'recipe_024'],
    dialogue: '夜晚的时候，需要一点点亮它的东西……',
  },
];
