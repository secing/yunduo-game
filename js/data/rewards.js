// ============================================================================
// 奖励配置（辅助数据，实际分值以 config.js 的 GAME_CONFIG.reward 为准）
// ============================================================================

export const REWARD_RULES = {
  stamps: {
    perCommission: 1,
    rareBonus: 2,
    specialBonus: 3,
  },
  coins: {
    basePerCommission: 10,
    comboStepBonus: 5,      // 每级连击
    rareBonus: 20,
    specialBonus: 30,
  },
  unlock: {
    // 累计完成 N 次委托后，可能解锁未登场的访客
    firstUnlockAfterCommissions: 5,
    unlockChancePerTrigger: 0.3,
  },
};
