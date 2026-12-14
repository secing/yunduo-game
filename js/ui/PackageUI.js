// ============================================================================
// PackageUI · 包裹制作台 + 道具栏 + 拖拽/点击双模式交互
// 交互：
//   - 轻触道具卡（移动 < 8px）→ 自动放入第一个空槽位
//   - 按住拖动（移动 ≥ 8px）→ 拖到指定槽位
//   - 点击已填充的槽位 → 取回该道具
//   - 槽位未满时点提交 → 温和提示
// 修复：原实现 pointerdown 无条件创建 ghost，导致 pointerup 永远认为
//       "正在拖拽"，轻触完全无效；且 { once:true } 让卡片只能用一次。
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { EVENTS } from '../core/EventManager.js';
import { Toast } from './Toast.js';
import { ICONS, iconLabel } from './Icons.js';

const DRAG_THRESHOLD = 8;   // px，超过才认定为拖拽

export class PackageUI extends BaseUI {
  mount(parentEl) {
    const container = this.$tag('div', 'package-container');
    this.el = container;
    this._dragging = null;

    // ---- 包裹制作台 ----
    this.bench = this.$tag('div', 'package-bench');
    this.slotEls = [];
    for (let i = 0; i < this.engine.packageMgr.count; i++) {
      const slot = this.$tag('div', 'package-slot');
      slot.dataset.index = i;
      slot.setAttribute('role', 'button');
      slot.tabIndex = 0;

      slot.addEventListener('click', () => {
        const idx = Number(slot.dataset.index);
        if (this.engine.packageMgr.slots[idx]) {
          this.engine.packageMgr.removeAt(idx);
        }
      });
      this.bench.appendChild(slot);
      this.slotEls.push(slot);
    }
    container.appendChild(this.bench);

    // ---- 道具选择区 ----
    this.itemArea = this.$tag('div', 'item-area');
    container.appendChild(this.itemArea);
    this._renderItems();

    // ---- 提交按钮 ----
    this.submitBtn = this.$tag('button', 'btn btn--secondary');
    this.submitBtn.innerHTML = iconLabel(ICONS.send, '提交包裹');
    this.submitBtn.style.marginTop = '12px';
    this.submitBtn.addEventListener('click', () => {
      if (this.engine.packageMgr.isFull) {
        this.engine.submitPackage();
      } else {
        Toast.show('包裹还没装满 3 件哦～', 'info', { duration: 1100 });
        this._shakeSlots();
      }
    });
    container.appendChild(this.submitBtn);

    parentEl.appendChild(container);

    // ---- 订阅事件 ----
    // 注意：不要监听 PACKAGE_SUBMITTED 去"锁按钮"。
    // 该事件由 PackageManager 发出后，引擎会先于本 UI 处理并同步派发
    // VISITOR_COMPLETED / RECIPE_FAILED（解锁），随后本监听器才执行（上锁），
    // 顺序颠倒会让按钮在第一局之后永久禁用。锁定状态一律由
    // PackageManager.isLocked 统一驱动（见 _syncSubmitState）。
    this.on(EVENTS.ITEM_PLACED,  ({ slots }) => { this._renderSlots(slots); this._syncSubmitState(); });
    this.on(EVENTS.ITEM_REMOVED, ({ slots }) => { this._renderSlots(slots); this._syncSubmitState(); });
    this.on(EVENTS.RECIPE_FAILED, () => {
      this._shakeSlots();
      this._renderSlots(Array(this.engine.packageMgr.count).fill(null));
      this._syncSubmitState();
    });
    this.on(EVENTS.VISITOR_COMPLETED, () => this._syncSubmitState());
    this.on(EVENTS.VISITOR_CHANGED, () => {
      this._renderSlots(Array(this.engine.packageMgr.count).fill(null));
      this._renderItems();
      this._syncSubmitState();
    });
    this.on(EVENTS.GAME_STARTED, () => {
      this._renderSlots(Array(this.engine.packageMgr.count).fill(null));
      this._renderItems();
      this._syncSubmitState();
    });

    this._syncSubmitState();
  }

  // ---- 道具栏 ----
  _renderItems() {
    this.itemArea.innerHTML = '';

    // 关键：当前访客需要的材料必须全部出现在道具栏里
    const recipeId = this.engine.visitors.currentRecipeId;
    const recipe   = recipeId ? this.engine.recipes.find(recipeId) : null;
    const required = recipe ? recipe.ingredients : [];
    const items    = this.engine.items.sampleWithRequired(required, 8);

    for (const it of items) {
      const card = this.$tag('div', 'item-card');
      card.dataset.itemId = it.id;

      const img = document.createElement('img');
      img.src = `assets/images/items/${it.icon}`;
      img.alt = it.name;
      img.draggable = false;

      const nameDiv = this.$tag('div', 'item-name', it.name);

      // error 事件不冒泡，必须挂在 img 上
      img.addEventListener('error', () => {
        img.remove();
        const fallback = this.$tag('div', 'item-emoji', it.emoji || '🎁');
        card.insertBefore(fallback, nameDiv);
      });

      card.appendChild(img);
      card.appendChild(nameDiv);

      card.addEventListener('pointerdown', (e) => this._onItemPointerDown(e, it, card));
      this.itemArea.appendChild(card);
    }
  }

  // ---- 槽位渲染 ----
  _renderSlots(slotIds) {
    for (let i = 0; i < this.slotEls.length; i++) {
      const slot = this.slotEls[i];
      slot.classList.remove('is-filled', 'anim-pulse');
      slot.innerHTML = '';
      const itemId = slotIds[i];
      if (!itemId) continue;

      const item = this.engine.items.find(itemId);
      slot.classList.add('is-filled');

      if (item) {
        const img = document.createElement('img');
        img.src = `assets/images/items/${item.icon}`;
        img.alt = item.name;
        img.draggable = false;
        img.addEventListener('error', () => {
          img.remove();
          const fallback = this.$tag('div', 'slot-emoji', item.emoji || '🎁');
          slot.appendChild(fallback);
        });
        slot.appendChild(img);
      }

      // 重新触发脉冲动画
      void slot.offsetWidth;
      slot.classList.add('anim-pulse');
    }
  }

  _syncSubmitState() {
    const full = this.engine.packageMgr.isFull;
    const locked = this.engine.packageMgr.isLocked;
    this.submitBtn.classList.toggle('is-ready', full && !locked);
    this.submitBtn.disabled = locked;
  }

  _shakeSlots() {
    for (const s of this.slotEls) {
      s.classList.remove('anim-shake');
      void s.offsetWidth;
      s.classList.add('anim-shake');
    }
  }

  // ---- 交互：轻触放置 / 拖拽入槽 ----
  _onItemPointerDown(ev, item, card) {
    if (ev.button != null && ev.button !== 0) return;
    if (this.engine.packageMgr.isLocked) return;   // 提交处理中，忽略
    ev.preventDefault();

    const startX = ev.clientX;
    const startY = ev.clientY;
    let dragging = false;
    let ghost = null;

    const move = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        dragging = true;
        ghost = this._makeGhost(card);
        this._dragging = item;
        card.classList.add('is-dragging');
      }
      if (dragging) {
        ghost.style.left = (e.clientX - 36) + 'px';
        ghost.style.top  = (e.clientY - 36) + 'px';
        this._highlightSlot(this._hitSlot(e.clientX, e.clientY));
      }
    };

    const up = (e) => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      card.classList.remove('is-dragging');
      this._highlightSlot(-1);

      if (ghost) { ghost.remove(); ghost = null; }
      this._dragging = null;

      if (dragging) {
        // 拖拽：放进目标槽位，没落在槽位上就取消
        const idx = this._hitSlot(e.clientX, e.clientY);
        if (idx >= 0) this.engine.packageMgr.placeAt(idx, item.id);
      } else {
        // 轻触：放入第一个空槽位
        const ok = this.engine.packageMgr.placeFirstEmpty(item.id);
        if (!ok) {
          Toast.show('槽位已满，点槽位可取出道具', 'info', { duration: 1200 });
        }
      }
    };

    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  }

  _makeGhost(card) {
    const ghost = this.$tag('div', 'item-card item-ghost');
    ghost.style.width = '72px';
    ghost.style.height = '72px';
    ghost.innerHTML = card.innerHTML;
    document.body.appendChild(ghost);
    return ghost;
  }

  _hitSlot(x, y) {
    for (let i = 0; i < this.slotEls.length; i++) {
      const r = this.slotEls[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return i;
    }
    return -1;
  }

  _highlightSlot(index) {
    for (let i = 0; i < this.slotEls.length; i++) {
      this.slotEls[i].classList.toggle('is-drop-target', i === index);
    }
  }
}
