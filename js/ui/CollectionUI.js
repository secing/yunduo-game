// ============================================================================
// CollectionUI · 角色图鉴
// 网格展示所有访客，已解锁显示角色 SVG，未解锁显示剪影占位
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { ICONS, iconLabel } from './Icons.js';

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

    this.grid = this.$tag('div', 'collection-grid');
    el.appendChild(this.grid);

    const back = this.$tag('button', 'btn btn--ghost', '← 返回首页');
    back.style.marginTop = '20px';
    back.addEventListener('click', () => this.engine.emitter.emit('UI:go_home'));
    el.appendChild(back);

    this.root.appendChild(el);
    this._render();
  }

  /** 构造一个带 SVG 的 <img>（只传文件路径，绝不传空字符串 src） */
  _makeSvgImg(file, size = 48) {
    if (!file) return null;
    const img = document.createElement('img');
    img.src = `assets/images/characters/${file}`;
    img.style.width = size + 'px';
    img.style.height = size + 'px';
    img.style.objectFit = 'contain';
    img.style.marginBottom = '4px';
    img.addEventListener('error', () => {
      img.style.display = 'none';
      const span = document.createElement('div');
      span.textContent = '🐾';
      span.style.fontSize = '32px';
      img.parentElement?.insertBefore(span, img);
    });
    return img;
  }

  /** 未解锁占位块：一个灰色圆 + ❓ emoji */
  _makeLockedAvatar(size = 48) {
    const box = document.createElement('div');
    box.style.width = size + 'px';
    box.style.height = size + 'px';
    box.style.borderRadius = '50%';
    box.style.background = '#E8E0EC';
    box.style.display = 'flex';
    box.style.alignItems = 'center';
    box.style.justifyContent = 'center';
    box.style.marginBottom = '4px';
    const q = document.createElement('div');
    q.textContent = '❓';
    q.style.fontSize = '24px';
    q.style.opacity = '0.55';
    box.appendChild(q);
    return box;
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
      const isLocked = !unlocked.has(v.id);
      const card = this.$tag('div', 'collection-card' + (isLocked ? ' is-locked' : ''));

      // 头像区（未解锁零 <img>）
      if (isLocked) {
        card.appendChild(this._makeLockedAvatar());
      } else {
        const img = this._makeSvgImg(v.avatar);
        if (img) card.appendChild(img);
        else {
          const fallback = document.createElement('div');
          fallback.textContent = v.emoji || '🐾';
          fallback.style.fontSize = '32px';
          fallback.style.marginBottom = '4px';
          card.appendChild(fallback);
        }
      }

      card.appendChild(this.$tag('div', '', isLocked ? '???' : v.name));
      if (!isLocked && v.hint) card.appendChild(this.$tag('div', '', v.hint));
      card.style.fontSize = '12px';
      this.grid.appendChild(card);
    }
  }
}
