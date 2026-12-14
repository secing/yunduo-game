// ============================================================================
// ScoreManager · 得分 + 连击统一计算
// 所有得分变化必须从这里走，避免多个模块重复加分
// P1 特殊事件：通过 bindEventsSource 拿到事件倍率（scoreMultiplier / comboBonus）
// ============================================================================

import { GAME_CONFIG } from '../config.js';
import { EVENTS } from '../core/EventManager.js';

export class ScoreManager {
  constructor(emitter, state) {
    this.emitter = emitter;
    this.state   = state;
    this._getEvents = null;   // () => GameEventManager
  }

  /** 由 Engine 注入事件管理器引用（延迟绑定，避免循环依赖） */
  bindEventsSource(getter) { this._getEvents = getter; }

  /**
   * 配方匹配成功时调用
   * @param {{ matched:boolean, recipe:any }} result RecipeManager 结果
   * @param {any} visitor 当前访客对象（含 rarity）
   */
  onSuccess(result, visitor) {
    const recipeScore = result.recipe?.reward ?? GAME_CONFIG.score.normal;
    const rarityBonus = this._rarityBonus(visitor?.rarity);

    // combo 在 Engine 里已经 incCombo 了，这里直接读当前值
    const comboLevel = this.state.snapshot().combo; // >=1
    const comboBonus = (comboLevel - 1) * GAME_CONFIG.score.comboBonusPerStep;

    const base = recipeScore + rarityBonus + comboBonus;

    // P1 特殊事件倍率（默认 1）
    let scoreMult = 1, comboMult = 1;
    if (this._getEvents) {
      try {
        scoreMult = this._getEvents().scoreMultiplier ?? 1;
        comboMult = this._getEvents().comboBonus ?? 1;
      } catch { /* events 尚未就绪 */ }
    }
    // comboBonus 再乘 comboMult
    const multedComboBonus = Math.round(comboBonus * comboMult);
    const total = Math.round((base - comboBonus + multedComboBonus) * scoreMult);

    this.state.addScore(total);

    this.emitter.emit(EVENTS.SCORE_CHANGED, {
      score: this.state.score,
      delta: total,
      detail: { recipeScore, rarityBonus, comboBonus: multedComboBonus, combo: comboLevel, scoreMult, comboMult },
    });
  }

  _rarityBonus(rarity) {
    if (rarity === 'special') return GAME_CONFIG.score.specialVisitor - GAME_CONFIG.score.normal;
    if (rarity === 'rare')    return GAME_CONFIG.score.rareVisitor    - GAME_CONFIG.score.normal;
    return 0;
  }
}
