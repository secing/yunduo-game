// ============================================================================
// RewardManager · 邮票 + 金币发放
// ============================================================================

import { GAME_CONFIG } from '../config.js';
import { EVENTS } from '../core/EventManager.js';

export class RewardManager {
  constructor(emitter, state) {
    this.emitter = emitter;
    this.state   = state;
  }

  onSuccess(result, visitor, opts = {}) {
    const rarity = visitor?.rarity || 'common';
    const stamps = GAME_CONFIG.reward.baseStamps + (rarity === 'rare' ? 1 : 0) + (rarity === 'special' ? 2 : 0);
    const comboLevel = this.state.snapshot().combo;
    const coins = GAME_CONFIG.reward.baseCoins
                + (comboLevel - 1) * GAME_CONFIG.reward.comboCoinsBonus
                + (rarity === 'rare' ? 20 : 0)
                + (rarity === 'special' ? 30 : 0)
                + (opts.rush ? GAME_CONFIG.rushBonus.coins : 0);

    this.state.addStamps(stamps);
    this.state.addCoins(coins);

    this.emitter.emit(EVENTS.REWARD_GRANTED, {
      stamps, coins, combo: comboLevel, rarity,
    });
  }
}
