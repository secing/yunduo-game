// ============================================================================
// ScoreManager · 得分 + 连击统一计算
// 所有得分变化必须从这里走，避免多个模块重复加分
// ============================================================================

import { GAME_CONFIG } from '../config.js';
import { EVENTS } from '../core/EventManager.js';

export class ScoreManager {
  constructor(emitter, state) {
    this.emitter = emitter;
    this.state   = state;
  }

  /**
   * 配方匹配成功时调用
   * @param {{ matched:boolean, recipe:any }} result RecipeManager 结果
   * @param {any} visitor 当前访客对象（含 rarity）
   */
  onSuccess(result, visitor) {
    const recipeScore = result.recipe?.reward ?? GAME_CONFIG.score.normal;
    const rarityBonus = this._rarityBonus(visitor?.rarity);

    // combo 在 Engine 里已经 incCombo 了，读取当前 combo（1-based）
    // Engine 先 onSuccess 再 incCombo，所以此时 combo 还没 +1 → 读取前值
    // 修正：改在 Engine 里先 incCombo 再 onSuccess，这里直接读
    const comboLevel = this.state.snapshot().combo; // >=1
    const comboBonus = (comboLevel - 1) * GAME_CONFIG.score.comboBonusPerStep;

    const total = recipeScore + rarityBonus + comboBonus;
    this.state.addScore(total);

    this.emitter.emit(EVENTS.SCORE_CHANGED, {
      score: this.state.score,
      delta: total,
      detail: { recipeScore, rarityBonus, comboBonus, combo: comboLevel },
    });
  }

  _rarityBonus(rarity) {
    if (rarity === 'special') return GAME_CONFIG.score.specialVisitor - GAME_CONFIG.score.normal;
    if (rarity === 'rare')    return GAME_CONFIG.score.rareVisitor    - GAME_CONFIG.score.normal;
    return 0;
  }
}
