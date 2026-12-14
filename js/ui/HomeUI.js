// ============================================================================
// HomeUI · 首页
// 包含：Logo / 云朵场景 / 开始按钮 / 图鉴入口 / 音效开关 / 最佳分数
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { ICONS, iconLabel } from './Icons.js';

export class HomeUI extends BaseUI {
  mount() {
    this.clearRoot();
    const el = this.$tag('div', 'page home-page');
    this.el = el;

    // Logo（内联 SVG 云朵+信件标记，替代 emoji，视觉更统一）
    const logo = this.$tag('div', 'home-logo');
    logo.innerHTML = `
      <svg class="logo-mark" viewBox="0 0 44 44" width="40" height="40" aria-hidden="true">
        <path d="M12 30h18.5a7.5 7.5 0 0 0 .8-15A10 10 0 0 0 11.6 17 6.5 6.5 0 0 0 12 30z"
              fill="#CFE8FA" stroke="#7BB8E6" stroke-width="1.8" stroke-linejoin="round"/>
        <rect x="16" y="20" width="13" height="8.6" rx="1.8" fill="#FFF8E8" stroke="#DFC9A2" stroke-width="1.3"/>
        <path d="M16 21l6.5 4.8L29 21" fill="none" stroke="#DFC9A2" stroke-width="1.3" stroke-linejoin="round"/>
      </svg>
      <span>云朵邮局</span>`;
    el.appendChild(logo);

    const sub = this.$tag('div', 'home-subtitle', '今天给谁寄一份好心情？');
    el.appendChild(sub);

    // 云朵邮局场景（真实 SVG）
    const scene = this.$tag('div', 'home-cloud-scene anim-cloud');
    scene.style.padding = '0';
    const bgImg = document.createElement('img');
    bgImg.src = 'assets/images/backgrounds/bg_cloud_post.svg';
    bgImg.style.width = '100%';
    bgImg.style.height = '100%';
    bgImg.style.objectFit = 'cover';
    bgImg.alt = '云朵邮局';
    scene.appendChild(bgImg);
    el.appendChild(scene);

    // 最佳分数
    const persistent = this.engine.state.persistent || {};
    if (persistent.bestScore > 0) {
      const best = this.$tag('div', 'cloud-tag');
      best.innerHTML = iconLabel(ICONS.trophy, `最佳分数 ${persistent.bestScore}`);
      el.appendChild(best);
    }

    // 开始按钮
    const startBtn = this.$tag('button', 'btn', '开始游戏');
    startBtn.style.marginTop = '16px';
    startBtn.addEventListener('click', () => this.engine.start());
    el.appendChild(startBtn);

    // 图鉴入口
    const bookBtn = this.$tag('button', 'btn btn--ghost');
    bookBtn.innerHTML = iconLabel(ICONS.book, '角色图鉴');
    bookBtn.addEventListener('click', () => this.engine.emitter.emit('UI:go_collection'));
    el.appendChild(bookBtn);

    // 音效开关（真正作用于 SoundManager）
    const isSoundOn = () => (this.engine.state.persistent || {}).soundEnabled !== false;
    const sound = this.$tag('button', 'cloud-tag sound-toggle');
    sound.innerHTML = iconLabel(isSoundOn() ? ICONS.soundOn : ICONS.soundOff, '音效');
    sound.addEventListener('click', () => {
      const s = this.engine.state.persistent || {};
      const next = !isSoundOn();
      s.soundEnabled = next;
      this.engine.storage.save(s);
      this.engine.sound?.setEnabled(next);      // 修复：原实现只改存档，音效状态没变
      sound.innerHTML = iconLabel(next ? ICONS.soundOn : ICONS.soundOff, '音效');
    });
    el.appendChild(sound);

    this.root.appendChild(el);
  }
}
