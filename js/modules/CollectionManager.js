// ============================================================================
// CollectionManager · 角色图鉴解锁
// 规则：累计完成一定数量委托后，随机解锁一位尚未登场的访客
// ============================================================================

import { VISITORS } from '../data/visitors.js';
import { EVENTS } from '../core/EventManager.js';

const FIRST_UNLOCK_AFTER_COMMISSIONS = 3;
const UNLOCK_CHANCE = 0.4;

export class CollectionManager {
  constructor(emitter, state) {
    this.emitter = emitter;
    this.state   = state;
    this._unlockedThisRound = new Set(['visitor_001']); // 至少第一位已解锁
  }

  /** 每次委托完成后尝试解锁 */
  tryUnlock() {
    const s = this.state.snapshot();
    if (s.completedVisitors < FIRST_UNLOCK_AFTER_COMMISSIONS) return;
    if (Math.random() > UNLOCK_CHANCE) return;

    const persistent = this.state.persistent || {};
    const allUnlocked = new Set([
      ...(persistent.unlockedVisitors || []),
      ...this._unlockedThisRound,
    ]);
    const locked = VISITORS.filter(v => !allUnlocked.has(v.id));
    if (locked.length === 0) return;

    const pick = locked[Math.floor(Math.random() * locked.length)];
    this._unlockedThisRound.add(pick.id);
    // 用独立事件上报，避免与"委托完成"事件语义混淆
    this.emitter.emit(EVENTS.COLLECTION_UNLOCKED, { visitor: pick });
  }

  unlockedSoFar() {
    return [...this._unlockedThisRound];
  }
}
