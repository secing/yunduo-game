// ============================================================================
// PackageManager · 三槽位包裹制作台
// 职责：
//   - 维护 slotCount 个槽位（当前是 3）
//   - placeAt / removeAt / clearAll / submit
//   - submit 发出 PACKAGE_SUBMITTED 事件后锁定，避免重复提交
// ============================================================================

import { GAME_CONFIG } from '../config.js';
import { EVENTS } from '../core/EventManager.js';

export class PackageManager {
  constructor(emitter, slotCount = GAME_CONFIG.slotCount) {
    this.emitter = emitter;
    this._count = slotCount;
    /** @type {(string|null)[]} */
    this._slots = Array(slotCount).fill(null);
    this._locked = false;
  }

  get count() { return this._count; }
  get slots() { return [...this._slots]; }
  get isFull(){ return this._slots.every(s => s != null); }
  get isLocked(){ return this._locked; }

  /**
   * 在指定槽位放置道具
   * @param {number} index 槽位下标
   * @param {string} itemId 道具 ID
   * @returns {boolean} 是否放置成功
   */
  placeAt(index, itemId) {
    if (this._locked) return false;
    if (index < 0 || index >= this._count) return false;
    this._slots[index] = itemId;
    this.emitter.emit(EVENTS.ITEM_PLACED, { index, itemId, slots: this.slots });
    return true;
  }

  /** 把道具放到第一个空位（点击选择模式用） */
  placeFirstEmpty(itemId) {
    if (this._locked) return false;
    const idx = this._slots.findIndex(s => s == null);
    if (idx === -1) return false;
    return this.placeAt(idx, itemId);
  }

  /** 移除指定槽位的道具（提交处理中不允许改动） */
  removeAt(index) {
    if (this._locked) return null;
    if (index < 0 || index >= this._count) return null;
    const prev = this._slots[index];
    this._slots[index] = null;
    if (prev != null) {
      this.emitter.emit(EVENTS.ITEM_REMOVED, { index, itemId: prev, slots: this.slots });
    }
    return prev;
  }

  /** 清空全部槽位 */
  clearAll() {
    this._slots = Array(this._count).fill(null);
    this._locked = false;
  }

  /** 提交（触发 PACKAGE_SUBMITTED → Engine._onPackageSubmit 处理） */
  submit() {
    if (this._locked) return;
    if (!this.isFull) return;
    this._locked = true;
    this.emitter.emit(EVENTS.PACKAGE_SUBMITTED, {
      slotIds: [...this._slots],
    });
    // Engine 处理完（成功或失败）后会重新 clearAll 解锁
  }
}
