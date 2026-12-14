// ============================================================================
// HomeUI · 首页
// 包含：Logo / 云朵场景 / 开始按钮 / 图鉴入口 / 音效开关 / 最佳分数
// ============================================================================

import { BaseUI } from './BaseUI.js';

export class HomeUI extends BaseUI {
  mount() {
    this.clearRoot();
    const el = this.$tag('div', 'page home-page');
    this.el = el;

    // Logo
    const logo = this.$tag('div', 'home-logo', '☁️ 云朵邮局');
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
      const best = this.$tag('div', 'cloud-tag', `🏆 最佳分数 ${persistent.bestScore}`);
      el.appendChild(best);
    }

    // 开始按钮
    const startBtn = this.$tag('button', 'btn', '开始游戏');
    startBtn.style.marginTop = '16px';
    startBtn.addEventListener('click', () => this.engine.start());
    el.appendChild(startBtn);

    // 图鉴入口
    const bookBtn = this.$tag('button', 'btn btn--ghost', '📖 角色图鉴');
    bookBtn.addEventListener('click', () => this.engine.emitter.emit('UI:go_collection'));
    el.appendChild(bookBtn);

    // 音效开关
    const sound = this.$tag('button', 'cloud-tag', persistent.soundEnabled !== false ? '🔊 音效' : '🔇 音效');
    sound.style.cursor = 'pointer';
    sound.addEventListener('click', () => {
      const s = this.engine.state.persistent || {};
      const next = !s.soundEnabled;
      s.soundEnabled = next;
      this.engine.storage.save(s);
      sound.textContent = next ? '🔊 音效' : '🔇 音效';
    });
    el.appendChild(sound);

    this.root.appendChild(el);
  }
}
