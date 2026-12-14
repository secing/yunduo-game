// ============================================================================
// VisitorUI · 访客展示
// 显示在 GameUI 内部的 .visitor-area 区域
// 订阅：VISITOR_CHANGED
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { EVENTS } from '../core/EventManager.js';

export class VisitorUI extends BaseUI {
  mount(parentEl) {
    const el = this.$tag('div', 'visitor-area');
    this.el = el;

    this.avatarWrap = this.$tag('div', 'visitor-avatar-wrap anim-breath');
    this.avatarWrap.style.width = '80px';
    this.avatarWrap.style.height = '80px';
    this.avatarWrap.style.display = 'flex';
    this.avatarWrap.style.alignItems = 'center';
    this.avatarWrap.style.justifyContent = 'center';
    this.avatarWrap.style.background = '#FFF';
    this.avatarWrap.style.borderRadius = '50%';
    this.avatarWrap.style.boxShadow = '0 4px 16px rgba(85,76,100,0.1)';
    this.avatarWrap.style.overflow = 'hidden';
    this.avatarImg = document.createElement('img');
    this.avatarImg.style.width = '100%';
    this.avatarImg.style.height = '100%';
    this.avatarImg.style.objectFit = 'contain';
    this.avatarImg.alt = '';
    this.avatarWrap.appendChild(this.avatarImg);

    this.name = this.$tag('div', 'visitor-name', '');
    this.name.style.fontWeight = '700';
    this.name.style.fontSize = '16px';

    this.dialogue = this.$tag('div', 'visitor-dialogue', '');
    this.dialogue.style.fontSize = '13px';
    this.dialogue.style.color = 'rgba(85,76,100,0.8)';
    this.dialogue.style.textAlign = 'center';
    this.dialogue.style.padding = '0 8px';

    this.hint = this.$tag('div', 'cloud-tag', '');
    this.hint.style.maxWidth = '80%';
    this.hint.style.fontSize = '12px';

    el.appendChild(this.avatarWrap);
    el.appendChild(this.name);
    el.appendChild(this.dialogue);
    el.appendChild(this.hint);

    parentEl.appendChild(el);

    this.on(EVENTS.VISITOR_CHANGED, ({ visitor }) => this._render(visitor));
    // 初次渲染（Engine.start() 已经 emit 过了，我们也订阅一下）
    const current = this.engine.visitors.current();
    if (current) this._render(current);
  }

  _render(v) {
    if (!v) return;
    this.el.classList.remove('anim-slide-up');
    // 强制重排以重启动画
    void this.el.offsetWidth;
    this.el.classList.add('anim-slide-up');

    this.avatarImg.src = v.avatar ? `assets/images/characters/${v.avatar}` : '';
    this.avatarImg.onerror = () => { this.avatarImg.alt = v.emoji || '🐾'; };
    this.name.textContent = v.name + (v.rarity === 'rare' ? ' ✨' : v.rarity === 'special' ? ' 🌟' : '');
    this.dialogue.textContent = v.dialogue || '';
    this.hint.textContent = `💡 ${v.hint || ''}`;
  }
}
