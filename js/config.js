// ============================================================================
// 云朵邮局 · 全局游戏配置
// 说明：所有可调参数集中在此，避免散落在业务代码中。
// 新增访客/道具/配方时，优先修改 data/ 下的数据文件，不要动这里。
// ============================================================================

export const GAME_CONFIG = {
  // ---- 核心参数 ----
  duration: 60,              // 默认档位（秒）
  durationTiers: [60, 120, 180, 300],  // 可选档位：1 / 2 / 3 / 5 分钟
  slotCount: 3,              // 包裹制作台槽位数
  maxComboChain: 99,         // 连击上限（仅用于保险）

  // ---- 得分基线 ----
  score: {
    normal: 100,             // 普通委托完成
    comboBonusPerStep: 20,   // 每级连击额外奖励（第一次完成+0，第二次+20，第三次+40 …）
    rareVisitor: 200,        // 稀有访客基础分
    specialVisitor: 300,     // 特殊访客基础分 / 隐藏配方
  },

  // ---- 奖励倍率 ----
  reward: {
    baseStamps: 1,           // 每次委托完成获得邮票数
    baseCoins: 10,           // 每次委托完成获得金币数
    comboCoinsBonus: 5,      // 每级连击额外金币
  },

  // ---- 访客生成 ----
  visitor: {
    specialRate: 0.1,        // 特殊访客出现概率
    rareRate: 0.2,           // 稀有访客出现概率
    maxRepeatSame: 2,        // 不允许超过连续 N 次同一访客
  },

  // ---- 加急订单（盲盒感：随机访客带额外奖励）----
  rushChance: 0.08,
  rushBonus: { score: 50, coins: 10 },

  // ---- 连击里程碑（触发大反馈 + 加时/金币）----
  // 3/5/8/12 覆盖 1 分钟档，16/20/25 服务于 2/3/5 分钟长局
  comboMilestones: [
    { combo: 3,  seconds: 0, coins: 15 },
    { combo: 5,  seconds: 2, coins: 20 },
    { combo: 8,  seconds: 0, coins: 30 },
    { combo: 12, seconds: 3, coins: 50 },
    { combo: 16, seconds: 0, coins: 60 },
    { combo: 20, seconds: 2, coins: 80 },
    { combo: 25, seconds: 3, coins: 100 },
  ],

  // ---- 本地存储 ----
  storage: {
    key: 'cloud_post_office_save',
    version: 1,
  },

  // ---- 本地开发 / 平台 ----
  platform: {
    // PlatformAdapter 会根据运行环境自动覆盖这些值
    name: 'standalone',
    shareSupported: false,
    lifecyclePauseOnBackground: false,
  },

  // ---- 音效默认开关 ----
  sound: {
    defaultEnabled: true,
  },
};

// 导出颜色变量，方便 CSS 和 JS 共用
export const THEME_COLORS = {
  primary:    '#91C9F7',
  secondary:  '#F7CDE5',
  background: '#FFF7EF',
  accent:     '#FFD98A',
  text:       '#554C64',
  success:    '#A7DDBB',
  danger:     '#F49E9E',
  cloud:      '#FFFFFF',
};
