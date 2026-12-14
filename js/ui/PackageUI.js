// ============================================================================
// PackageUI · 包裹制作台 + 道具栏 + 拖拽交互
// 职责：
//   - 渲染 3 个槽位（slotCount）
//   - 渲染道具网格（从 ItemManager.randomSample 获取）
//   - 支持 **Pointer Events 拖拽** 和 **点击选择** 两种操作模式
//   - 点击已放入槽位的道具 = 移除
//   - 提交按钮
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { EVENTS } from '../core/EventManager.js';

export class PackageUI extends BaseUI {
  mount(parentEl) {
    const container = this.$tag('div', 'package-container');
    this.el = container;

    // ---- 包裹制作台 ----
    this.bench = this.$tag('div', 'package-bench');
    this.slotEls = [];
    for (let i = 0; i < this.engine.packageMgr.count; i++) {
      const slot = this.$tag('div', 'package-slot');
      slot.dataset.index = i;
      slot.setAttribute('role', 'button');
      slot.tabIndex = 0;

      // 点击槽位 = 清空这个槽里的道具
      slot.addEventListener('click', () => {
        const idx = Number(slot.dataset.index);
        const prev = this.engine.packageMgr.slots[idx];
        if (prev) this.engine.packageMgr.removeAt(idx);
      });
      // 接收 drop（dragover + drop）
      slot.addEventListener('pointerdown', (e) => this._onSlotPointerDown(e, idx));
      this.bench.appendChild(slot);
      this.slotEls.push(slot);
    }
    container.appendChild(this.bench);

    // ---- 道具选择区 ----
    this.itemArea = this.$tag('div', 'item-area');
    container.appendChild(this.itemArea);
    this._renderItems();

    // ---- 提交按钮 ----
    const submitBtn = this.$tag('button', 'btn btn--secondary', '📮 提交包裹');
    submitBtn.style.marginTop = '12px';
    submitBtn.addEventListener('click', () => {
      if (this.engine.packageMgr.isFull) this.engine.submitPackage();
    });
    container.appendChild(submitBtn);

    parentEl.appendChild(container);

    // ---- 订阅事件 ----
    this.on(EVENTS.ITEM_PLACED,  ({ slots }) => this._renderSlots(slots));
    this.on(EVENTS.ITEM_REMOVED, ({ slots }) => this._renderSlots(slots));
    this.on(EVENTS.PACKAGE_SUBMITTED, () => this._lockSlots(true));
    this.on(EVENTS.RECIPE_FAILED, () => {
      this._lockSlots(false);
      for (const s of this.slotEls) { void s.offsetWidth; s.classList.add('anim-shake'); }
      setTimeout(() => { for (const s of this.slotEls) s.classList.remove('anim-shake'); }, 400);
      this._renderSlots([null,null,null]);
    });
    this.on(EVENTS.VISITOR_COMPLETED, () => this._lockSlots(false));
    this.on(EVENTS.VISITOR_CHANGED,  () => { this._renderSlots([null,null,null]); this._renderItems(); });
  }

  // ---- 道具栏 ----
  _renderItems() {
    this.itemArea.innerHTML = '';
    const items = this.engine.items.randomSample(8);
    for (const it of items) {
      const card = this.$tag('div', 'item-card');
      card.dataset.itemId = it.id;
      card.setAttribute('draggable', 'true');
      // SVG 图标 + 名字
      const imgSrc = it.icon ? `assets/images/items/${it.icon}` : '';
      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = it.name;
      img.style.width = '40px';
      img.style.height = '40px';
      img.style.objectFit = 'contain';
      const nameDiv = document.createElement('div');
      nameDiv.textContent = it.name;
      nameDiv.style.fontSize = '12px';
      nameDiv.style.color = '#554C64';
      card.appendChild(img);
      card.appendChild(nameDiv);
      card.addEventListener('error', () => {
        // SVG 加载失败时 fallback 到 emoji
        card.innerHTML = `<div style="font-size:24px">${it.emoji || '🎁'}</div><div>${it.name}</div>`;
      });

      // 拖拽模式
      card.addEventListener('pointerdown', (e) => this._startDrag(e, it, card));
      // 点击选择 → 放入第一个空位
      card.addEventListener('dblclick', () => this.engine.packageMgr.placeFirstEmpty(it.id));
      // 触摸端：pointerdown 就当成选择（更自然）
      card.addEventListener('pointerup', () => {
        if (!this._ghost) this.engine.packageMgr.placeFirstEmpty(it.id);
      }, { once: true });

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
      if (itemId) {
        const item = this.engine.items.find(itemId);
        slot.classList.add('is-filled');
        const img = document.createElement('img');
        img.src = item?.icon ? `assets/images/items/${item.icon}` : '';
        img.alt = item?.name || '';
        img.style.width = '56px';
        img.style.height = '56px';
        img.style.objectFit = 'contain';
        img.addEventListener('error', () => {
          slot.innerHTML = `<div style="font-size:36px">${item?.emoji || '🎁'}</div>`;
        });
        slot.appendChild(img);
        // 重启动画
        void slot.offsetWidth;
        slot.classList.add('anim-pulse');
      }
    }
  }

  _lockSlots(locked) {
    for (const s of this.slotEls) {
      s.style.pointerEvents = locked ? 'none' : '';
    }
  }

  // ---- 拖拽实现（Pointer Events）----
  _startDrag(ev, item, card) {
    ev.preventDefault();
    const ghost = this.$tag('div', 'item-card');
    ghost.style.position = 'fixed';
    ghost.style.zIndex = '999';
    ghost.style.width = '72px';
    ghost.style.height = '72px';
    ghost.style.pointerEvents = 'none';
    ghost.innerHTML = card.innerHTML;
    document.body.appendChild(ghost);
    this._ghost = ghost;
    this._draggingItem = item;
    this._highlightSlot(null);

    const move = (e) => {
      ghost.style.left = (e.clientX - 36) + 'px';
      ghost.style.top  = (e.clientY - 36) + 'px';
      // 找哪个槽位在 pointer 下面
      let hitIdx = -1;
      for (let i = 0; i < this.slotEls.length; i++) {
        const r = this.slotEls[i].getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right
         && e.clientY >= r.top  && e.clientY <= r.bottom) {
          hitIdx = i; break;
        }
      }
      this._highlightSlot(hitIdx);
    };

    const up = (e) => {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.body.removeChild(ghost);
      this._ghost = null;
      this._highlightSlot(null);
      if (this._draggingItem) {
        let hitIdx = -1;
        for (let i = 0; i < this.slotEls.length; i++) {
          const r = this.slotEls[i].getBoundingClientRect();
          if (e.clientX >= r.left && e.clientX <= r.right
           && e.clientY >= r.top  && e.clientY <= r.bottom) { hitIdx = i; break; }
        }
        if (hitIdx >= 0) {
          this.engine.packageMgr.placeAt(hitIdx, this._draggingItem.id);
        }
      }
      this._draggingItem = null;
    };

    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
    move(ev);
  }

  _highlightSlot(index) {
    for (let i = 0; i < this.slotEls.length; i++) {
      this.slotEls[i].classList.toggle('is-drop-target', i === index);
    }
  }

  _onSlotPointerDown(ev, idx) {
    // 允许从槽位重新拖拽已放入道具（高级交互，MVP 不做）
  }
}
