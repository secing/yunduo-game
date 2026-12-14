// ============================================================================
// CollectionUI · 角色图鉴
// 已解锁：彩色头像 + 名字 + 愿望提示
// 未解锁：灰阶剪影 + ？？？ + 解锁条件（保留收集感，同时看得懂）
// 顶部显示解锁进度 已解锁 X / N
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { ICONS, iconLabel } from './Icons.js';

const RARITY_LABEL = {
  common:  { label: '普通' },
  rare:    { label: '稀有' },
  special: { label: '特殊' },
};

export class CollectionUI extends BaseUI {
  mount() {
    this.clearRoot();
    const el = this.$tag('div', 'page');
    this.el = el;

    const title = this.$tag('div', 'home-logo');
    title.innerHTML = iconLabel(ICONS.book, '角色图鉴');
    title.style.fontSize = '24px';
    title.style.marginTop = '16px';
    el.appendChild(title);

    // 解锁进度
    this.progress = this.$tag('div', 'collection-progress');
    el.appendChild(this.progress);

    this.grid = this.$tag('div', 'collection-grid');
    el.appendChild(this.grid);

    const back = this.$tag('button', 'btn btn--ghost', '← 返回首页');
    back.style.marginTop = '20px';
    back.addEventListener('click', () => this.engine.emitter.emit('UI:go_home'));
    el.appendChild(back);

    this.root.appendChild(el);
    this._render();
  }

  /** 构造角色头像 <img>（绝不传空 src） */
  _makeAvatar(file, emoji, { locked = false } = {}) {
    if (!file) {
      const span = document.createElement('div');
      span.className = 'collection-emoji';
      span.textContent = emoji || '🐾';
      return span;
    }
    const img = document.createElement('img');
    img.className = 'collection-avatar' + (locked ? ' is-locked' : '');
    img.src = `assets/images/characters/${file}`;
    img.alt = locked ? '未解锁角色' : '';
    img.addEventListener('error', () => {
      img.remove();
      const span = document.createElement('div');
      span.className = 'collection-emoji';
      span.textContent = emoji || '🐾';
      img.parentElement?.insertBefore(span, null);
    });
    return img;
  }

  _render() {
    this.grid.innerHTML = '';
    const persistent = this.engine.state.persistent || {};
    const unlocked = new Set([
      'visitor_001',
      ...(persistent.unlockedVisitors || []),
      ...this.engine.collection.unlockedSoFar(),
    ]);

    const all = this.engine.visitors.all();
    const unlockedCount = all.filter(v => unlocked.has(v.id)).length;
    this.progress.textContent = `已解锁 ${unlockedCount} / ${all.length}　·　完成足够委托后有机会遇见新伙伴`;

    for (const v of all) {
      const isLocked = !unlocked.has(v.id);
      const card = this.$tag('div', 'collection-card' + (isLocked ? ' is-locked' : ''));

      card.appendChild(this._makeAvatar(v.avatar, v.emoji, { locked: isLocked }));

      // 名字（未解锁显示 ？？？）
      card.appendChild(this.$tag('div', 'collection-name', isLocked ? '？？？' : v.name));

      // 稀有度角标（已解锁时展示收集价值）
      if (!isLocked) {
        const rar = RARITY_LABEL[v.rarity] || RARITY_LABEL.common;
        card.appendChild(this.$tag('div', 'rarity-tag rarity-' + (v.rarity || 'common'), rar.label));
      }

      // 副标题：未解锁给出解锁方式，已解锁给出愿望示例
      if (isLocked) {
        const tip = v.rarity === 'rare' ? '稀有访客 · 完成委托解锁'
                  : v.rarity === 'special' ? '特殊访客 · 完成委托解锁'
                  : '完成委托解锁';
        card.appendChild(this.$tag('div', 'collection-tip', tip));
      } else {
        const reqIds = v.requestIds || (v.requestId ? [v.requestId] : []);
        const wish = reqIds.length ? this.engine.recipes.find(reqIds[0]) : null;
        if (wish) {
          const extra = reqIds.length > 1 ? ` 等 ${reqIds.length} 种` : '';
          card.appendChild(this.$tag('div', 'collection-hint', `愿望：${wish.name}${extra}`));
        }
      }

      this.grid.appendChild(card);
    }
  }
}
