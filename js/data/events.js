// ============================================================================
// 特殊事件数据（P1，核心玩法稳定后启用）
// 设计：事件在随机时机触发，影响分数 / 计时 / 奖励
// ============================================================================

export const EVENTS = [
  {
    id: 'event_double',
    name: '双倍时刻',
    chance: 0.08,          // 单局内每次完成委托后触发概率
    durationMs: 5000,
    effect: 'score_multiplier',
    value: 2,
    description: '接下来 5 秒分数翻倍！',
  },
  {
    id: 'event_extra_time',
    name: '云朵时钟',
    chance: 0.05,
    durationMs: 0,
    effect: 'add_time',
    value: 5,              // 秒
    description: '获得 5 秒额外时间！',
  },
  {
    id: 'event_combo_fire',
    name: '火力全开',
    chance: 0.1,
    durationMs: 8000,
    effect: 'combo_bonus',
    value: 1.5,
    description: '接下来连击加成 1.5 倍！',
  },
];
