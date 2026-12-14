// ============================================================================
// TimerManager · 倒计时管理
// 核心设计：
//   - 使用时间戳计算剩余时间，不依赖 setInterval 累减
//     → 避免后台 / 节流 / 标签页切换导致的计时不准
//   - 单次启动，每次 stop 后清理，防止重复计时器
//   - 到达 0 时 emit TIME_UP 事件
// ============================================================================

import { EVENTS } from './EventManager.js';

export class TimerManager {
  /**
   * @param {EventManager} emitter
   */
  constructor(emitter) {
    this._emitter = emitter;
    this._duration = 0;       // 秒
    this._deadline = 0;       // ms（绝对时间戳）
    this._remainingSec = 0;   // 缓存（供同步读取）
    this._rafId = null;       // requestAnimationFrame / setInterval 句柄
    this._intervalId = null;
    this._running = false;
    this._lastEmitted = null; // 上次广播的秒数，避免 250ms 内重复发同一值
  }

  /** 启动倒计时（duration 秒） */
  start(duration) {
    this.stop();               // 防止重复 start 留下旧 interval
    this._duration = duration;
    this._remainingSec = duration;
    this._deadline = Date.now() + duration * 1000;
    this._running = true;
    this._lastEmitted = null;

    // 每秒 tick 一次；用 setInterval 即可，精度由 deadline 保证
    this._intervalId = setInterval(() => this._tick(), 250);
    this._tick(); // 立刻给一次 TIME_UPDATED
  }

  /** 暂停（保留剩余时间） */
  pause() {
    if (!this._running) return;
    clearInterval(this._intervalId);
    this._intervalId = null;
    // 保存当前剩余秒数，下次 resume 用
    this._remainingSec = Math.max(0, Math.round((this._deadline - Date.now()) / 1000));
    this._running = false;
    this._lastEmitted = null;
  }

  /** 从暂停恢复 */
  resume() {
    if (this._running || this._remainingSec <= 0) return;
    this._deadline = Date.now() + this._remainingSec * 1000;
    this._running = true;
    this._lastEmitted = null;
    this._intervalId = setInterval(() => this._tick(), 250);
    this._tick();
  }

  /** 强制停止（游戏结束 / 重置时调用，不触发 TIME_UP） */
  stop() {
    if (this._intervalId) clearInterval(this._intervalId);
    this._intervalId = null;
    this._running = false;
  }

  /** 向倒计时中增加时间（秒，可以是负数；负数会立即触发 TIME_UP） */
  addSeconds(n) {
    if (!this._running) {
      this._remainingSec = Math.max(0, this._remainingSec + n);
      return;
    }
    this._deadline += n * 1000;
    this._remainingSec = Math.max(0, Math.round((this._deadline - Date.now()) / 1000));
    this._lastEmitted = this._remainingSec;
    this._emitter.emit(EVENTS.TIME_UPDATED, { remaining: this._remainingSec });
    if (this._deadline <= Date.now()) {
      this._running = false;
      clearInterval(this._intervalId);
      this._emitter.emit(EVENTS.TIME_UP);
    }
  }

  /** 只读：当前剩余秒数（向上取整，避免用户看到 0.1 秒仍在游戏） */
  get remainingSeconds() {
    if (!this._running) return this._remainingSec;
    return Math.max(0, Math.round((this._deadline - Date.now()) / 1000));
  }

  get isRunning() { return this._running; }

  // ---- 内部 ----
  _tick() {
    const left = this.remainingSeconds;
    // 只在秒数真正变化时广播 —— 避免 250ms 内重复触发同一秒的提示音
    if (left !== this._lastEmitted) {
      this._lastEmitted = left;
      this._emitter.emit(EVENTS.TIME_UPDATED, { remaining: left });
    }
    if (this._deadline <= Date.now()) {
      this._running = false;
      clearInterval(this._intervalId);
      this._intervalId = null;
      this._emitter.emit(EVENTS.TIME_UP);
    }
  }
}
