// ============================================================================
// EventManager · 特殊事件触发引擎（P1）
// 注意：不是模块间的 EventManager（那是核心层的总线），这里是"游戏内事件"。
// 触发规则：每次委托成功后按 chance 概率随机触发；触发后按 durationMs 自动过期。
// effect 类型：
//   score_multiplier  → 全局分数倍率
//   add_time          → 直接加秒
//   combo_bonus       → 连击额外倍率
// ============================================================================

import { EVENTS } from '../core/EventManager.js';
import { EVENTS as DATA_EVENTS } from '../data/events.js';

export class GameEventManager {
  /**
   * @param {EventManager} bus 核心事件总线
   * @param {import('./TimerManager.js').TimerManager} timer
   */
  constructor(bus, timer) {
    this.bus = bus;
    this.timer = timer;
    /** @type {Map<string, {effect:string, value:number, expiresAt?:number}>} */
    this._active = new Map();
    /** @type {Set<number>} 进行中的过期定时器，clear() 时统一取消 */
    this._timers = new Set();
  }

  /** 每次委托成功后由 Engine 调用，决定是否触发 */
  tryTrigger() {
    // 已有 active 事件时，不再叠加新的（避免效果打架）
    if (this._active.size > 0) return;
    for (const ev of DATA_EVENTS) {
      if (Math.random() < ev.chance) {
        this._activate(ev);
        return;
      }
    }
  }

  _activate(ev) {
    const entry = { effect: ev.effect, value: ev.value };
    if (ev.durationMs > 0) {
      entry.expiresAt = Date.now() + ev.durationMs;
      const tid = setTimeout(() => {
        this._timers.delete(tid);
        this._active.delete(ev.id);
        this.bus.emit(EVENTS.GAME_EVENT_ENDED, { eventId: ev.id });
      }, ev.durationMs);
      this._timers.add(tid);
    }

    this._active.set(ev.id, entry);

    // 直接执行立即效果
    if (ev.effect === 'add_time') {
      this.timer.addSeconds(ev.value);
    }

    this.bus.emit(EVENTS.GAME_EVENT_TRIGGERED, {
      eventId: ev.id,
      name: ev.name,
      description: ev.description,
      effect: ev.effect,
      value: ev.value,
      durationMs: ev.durationMs,
    });
  }

  /** 当前生效的 score multiplier（默认 1） */
  get scoreMultiplier() {
    let m = 1;
    for (const e of this._active.values()) {
      if (e.effect === 'score_multiplier') m *= e.value;
    }
    return m;
  }

  /** 当前生效的 combo bonus（默认 1） */
  get comboBonus() {
    let m = 1;
    for (const e of this._active.values()) {
      if (e.effect === 'combo_bonus') m *= e.value;
    }
    return m;
  }

  clear() {
    for (const tid of this._timers) clearTimeout(tid);
    this._timers.clear();
    this._active.clear();
  }
}
