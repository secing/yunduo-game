// ============================================================================
// Toast · 轻量反馈提示（分数跳动 / 成功 / 失败）
// 用法：Toast.show('+300', 'score', { top: '40%' })
//       Toast.show('配方正确！', 'success')
//       Toast.show('再想想这个组合～', 'fail')
// ============================================================================

const Z_INDEX = 9999;
const COLORS = {
  score:   { bg: '#FFD98A', fg: '#554C64', icon: '+' },
  success: { bg: '#A7DDBB', fg: '#3A7D5A', icon: '✓' },
  fail:    { bg: '#F49E9E', fg: '#8E3C3C', icon: '✗' },
  info:    { bg: '#91C9F7', fg: '#3B7A9A', icon: 'ℹ' },
  reward:  { bg: '#F7CDE5', fg: '#9A4E7A', icon: '🎁' },
};

export class Toast {
  static _stack = [];
  static _container = null;

  static _ensureContainer() {
    if (!Toast._container) {
      Toast._container = document.createElement('div');
      Toast._container.style.cssText = `
        position: fixed; top: 0; left: 0; right: 0; z-index: ${Z_INDEX};
        pointer-events: none; display: flex; flex-direction: column;
        align-items: center; gap: 6px; padding-top: 80px;
      `;
      document.body.appendChild(Toast._container);
    }
  }

  /**
   * @param {string} text 提示文本
   * @param {keyof typeof COLORS} kind 类型
   * @param {object} [opts]
   * @param {number} [opts.duration=1200] 持续毫秒
   * @param {'float'|'pop'} [opts.style='pop'] 动画风格
   */
  static show(text, kind = 'info', opts = {}) {
    Toast._ensureContainer();
    const { duration = 1200, style = 'pop' } = opts;
    const palette = COLORS[kind] || COLORS.info;

    const el = document.createElement('div');
    el.style.cssText = `
      pointer-events: auto;
      padding: 10px 20px;
      border-radius: 999px;
      font-weight: 700;
      font-size: 15px;
      color: ${palette.fg};
      background: ${palette.bg};
      box-shadow: 0 4px 16px rgba(85,76,100,0.18);
      animation: slide-up-in .25s ease-out both;
    `;

    if (style === 'float') {
      el.style.position = 'absolute';
      el.style.fontSize = '22px';
      el.style.animation = 'score-bump .8s ease-out forwards';
      el.style.left = '50%';
      el.style.top = '35%';
      el.style.transform = 'translateX(-50%)';
    }

    el.textContent = (palette.icon ? palette.icon + ' ' : '') + text;
    Toast._container.appendChild(el);

    setTimeout(() => {
      el.style.animation = 'score-bump .4s ease-in forwards';
      setTimeout(() => el.remove(), 400);
    }, duration);
  }

  /** 清理（游戏销毁时） */
  static clear() {
    if (Toast._container) Toast._container.innerHTML = '';
  }
}
