// ============================================================================
// CollectionUI · 角色图鉴
// 网格展示所有访客，已解锁显示角色，未解锁显示剪影
// ============================================================================

import { BaseUI } from './BaseUI.js';

export class CollectionUI extends BaseUI {
  mount() {
    this.clearRoot();
    const el = this.$tag('div', 'page');
    this.el = el;

    const title = this.$tag('div', 'home-logo', '📖 角色图鉴');
    title.style.fontSize = '24px';
    title.style.marginTop = '16px';
    el.appendChild(title);

    this.grid = this.$tag('div', 'collection-grid');
    el.appendChild(this.grid);

    const back = this.$tag('button', 'btn btn--ghost', '← 返回首页');
    back.style.marginTop = '20px';
    back.addEventListener('click', () => this.engine.emitter.emit('UI:go_home'));
    el.appendChild(back);

    this.root.appendChild(el);
    this._render();
  }

  _render() {
    this.grid.innerHTML = '';
    const persistent = this.engine.state.persistent || {};
    const unlocked = new Set([
      'visitor_001',
      ...(persistent.unlockedVisitors || []),
      ...this.engine.collection.unlockedSoFar(),
    ]);
    for (const v of this.engine.visitors.all()) {
      const card = this.$tag('div', 'collection-card' + (unlocked.has(v.id) ? '' : ' is-locked'));
      const isLocked = !unlocked.has(v.id);
      const avatar = document.createElement('img');
      avatar.style.width = '48px';
      avatar.style.height = '48px';
      avatar.style.objectFit = 'contain';
      avatar.style.marginBottom = '4px';
      if (isLocked) {
        avatar.alt = '?';
      } else {
        avatar.src = v.avatar ? `assets/images/characters/${v.avatar}` : '';
        avatar.addEventListener('error', () => { avatar.alt = v.emoji || '🐾'; });
      }
      card.appendChild(avatar);
      card.appendChild(this.$tag('div', '', isLocked ? '???' : v.name));
      if (!isLocked) card.appendChild(this.$tag('div', '', v.hint || ''));
      card.style.fontSize = '12px';
      this.grid.appendChild(card);
    }
  }
}
