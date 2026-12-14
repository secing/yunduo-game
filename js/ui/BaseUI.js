// ============================================================================
// BaseUI · UI 基类
// 所有 UI 页面继承它；负责：
//   - 创建 / 销毁 DOM 根节点（挂在 #app 下）
//   - 统一的事件订阅封装（on() 返回取消函数）
//   - 提供 $() / html() / clear() 等小工具
// ============================================================================

export class BaseUI {
  /**
   * @param {HTMLElement} root #app
   * @param {any} engine GameEngine
   */
  constructor(root, engine) {
    this.root = root;
    this.engine = engine;
    this.emitter = engine?.emitter;
    /** @type {HTMLElement} 本页面的根 DOM */
    this.el = null;
    /** 保存所有取消订阅函数，dispose 时统一调用 */
    this._unsubs = [];
  }

  /** 子类实现：创建 DOM、订阅事件 */
  mount() { throw new Error('subclass must implement mount()'); }

  /** 卸载本页面（从 DOM 移除 + 取消所有事件） */
  dispose() {
    for (const off of this._unsubs) { try { off(); } catch {} }
    this._unsubs.length = 0;
    if (this.el && this.el.parentNode === this.root) {
      this.root.removeChild(this.el);
    }
    this.el = null;
  }

  /** 给本页面订阅事件并自动登记取消函数 */
  on(event, handler) {
    if (!this.emitter) return () => {};
    const off = this.emitter.on(event, handler);
    this._unsubs.push(off);
    return off;
  }

  /** 创建元素简写 */
  $tag(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  /** 清空 root */
  clearRoot() {
    while (this.root.firstChild) this.root.removeChild(this.root.firstChild);
  }
}
