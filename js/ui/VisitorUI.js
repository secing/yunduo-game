// ============================================================================
// VisitorUI · 访客展示
// 显示在 GameUI 内部的 .visitor-area 区域
// 订阅：VISITOR_CHANGED
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { EVENTS } from '../core/EventManager.js';
import { icon } from './Icons.js';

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

    // emoji 兜底（无 avatar 文件 / 加载失败时显示，避免空 src 破图）
    this.emojiFallback = document.createElement('div');
    this.emojiFallback.style.fontSize = '44px';
    this.emojiFallback.style.lineHeight = '1';
    this.emojiFallback.style.display = 'none';
    this.avatarWrap.appendChild(this.emojiFallback);

    this.name = this.$tag('div', 'visitor-name', '');
    this.name.style.fontWeight = '700';
    this.name.style.fontSize = '16px';

    // 加急订单标记（随机出现，带来额外分数与金币）
    this.rushTag = this.$tag('div', 'rush-tag', '⚡ 加急订单 +50 分 · +10 金币');
    this.rushTag.style.display = 'none';

    this.dialogue = this.$tag('div', 'visitor-dialogue', '');
    this.dialogue.style.fontSize = '13px';
    this.dialogue.style.color = 'rgba(85,76,100,0.8)';
    this.dialogue.style.textAlign = 'center';
    this.dialogue.style.padding = '0 8px';

    this.hint = this.$tag('div', 'cloud-tag visitor-hint');
    this.hint.style.maxWidth = '94%';

    el.appendChild(this.avatarWrap);
    el.appendChild(this.name);
    el.appendChild(this.rushTag);
    el.appendChild(this.dialogue);
    el.appendChild(this.hint);

    parentEl.appendChild(el);

    this.on(EVENTS.VISITOR_CHANGED, ({ visitor, rush }) => this._render(visitor, rush));
    // 委托成功 / 失败时给头像一点情绪反馈
    this.on(EVENTS.VISITOR_COMPLETED, () => this._react('anim-hop'));
    this.on(EVENTS.RECIPE_FAILED, () => this._react('anim-headshake'));
    // 初次渲染（Engine.start() 已经 emit 过了，我们也订阅一下）
    const current = this.engine.visitors.current();
    if (current) this._render(current, this.engine.getState().rushOrder);
  }

  /** 头像情绪动效（呼吸动画在外层，这里只作用于头像本身，避免 transform 冲突） */
  _react(className) {
    for (const el of [this.avatarImg, this.emojiFallback]) {
      el.classList.remove('anim-hop', 'anim-headshake');
      void el.offsetWidth;
      el.classList.add(className);
    }
    clearTimeout(this._reactTimer);
    this._reactTimer = setTimeout(() => {
      this.avatarImg.classList.remove(className);
      this.emojiFallback.classList.remove(className);
    }, 700);
  }

  _render(v, rush = false) {
    if (!v) return;
    this.el.classList.remove('anim-slide-up');
    // 强制重排以重启动画
    void this.el.offsetWidth;
    this.el.classList.add('anim-slide-up');

    this.rushTag.style.display = rush ? 'inline-flex' : 'none';

    this.avatarImg.onerror = null;
    if (v.avatar) {
      this.avatarImg.style.display = '';
      this.emojiFallback.style.display = 'none';
      this.avatarImg.src = `assets/images/characters/${v.avatar}`;
      this.avatarImg.onerror = () => {
        this.avatarImg.style.display = 'none';
        this.emojiFallback.textContent = v.emoji || '🐾';
        this.emojiFallback.style.display = '';
      };
    } else {
      // 不设空 src —— 空字符串会被浏览器当成非法图片 URL 渲染破图
      this.avatarImg.removeAttribute('src');
      this.avatarImg.style.display = 'none';
      this.emojiFallback.textContent = v.emoji || '🐾';
      this.emojiFallback.style.display = '';
    }
    this.name.textContent = v.name + (v.rarity === 'rare' ? ' ✨' : v.rarity === 'special' ? ' 🌟' : '');
    this.dialogue.textContent = v.dialogue || '';
    // 材料提示：按当前愿望配方动态生成（组合部分放大加粗）
    const recipeId = this.engine.visitors.currentRecipeId;
    const recipe = recipeId ? this.engine.recipes.find(recipeId) : null;
    if (recipe) {
      const names = recipe.ingredients.map(id => this.engine.items.find(id)?.name || id);
      this.hint.innerHTML =
        icon('bulb', 22) +
        `<span><b class="hint-combo">${names.join(' + ')}</b>，${recipe.name}</span>`;
    } else {
      this.hint.innerHTML = '';
    }
  }
}
