// ============================================================================
// GameUI · 游戏页顶部状态栏
// 包含：左侧返回、中间 Timer、右侧 Score + Combo
// 订阅：TIME_UPDATED / SCORE_CHANGED / COMBO_CHANGED
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { EVENTS } from '../core/EventManager.js';
import { ICONS } from './Icons.js';

export class GameUI extends BaseUI {
  mount() {
    this.clearRoot();
    const el = this.$tag('div', 'page game-page');
    this.el = el;

    // 顶栏
    const topBar = this.$tag('div', 'top-bar');
    const backBtn = this.$tag('button', 'cloud-tag back-btn');
    backBtn.innerHTML = ICONS.back;
    backBtn.style.pointerEvents = 'auto';
    backBtn.addEventListener('click', () => {
      // 交给 main.js 统一处理：abort 中止本局，避免切后台回来"诈尸"
      this.engine.emitter.emit('UI:go_home');
    });

    this.timerBadge = this.$tag('div', 'timer-badge', this._formatTimer(this.engine.getState().remainingTime));
    this.scoreBadge = this.$tag('div', 'score-badge', '0');
    this.comboBadge = this.$tag('div', 'combo-badge', '×0');

    topBar.appendChild(backBtn);
    topBar.appendChild(this.timerBadge);
    topBar.appendChild(this.scoreBadge);
    topBar.appendChild(this.comboBadge);
    el.appendChild(topBar);

    this.root.appendChild(el);

    // 订阅
    this.on(EVENTS.TIME_UPDATED, ({ remaining }) => this._updateTimer(remaining));
    this.on(EVENTS.SCORE_CHANGED, ({ score }) => {
      this.scoreBadge.textContent = `${score}`;
      this._bump(this.scoreBadge);
    });
    this.on(EVENTS.COMBO_CHANGED, ({ combo }) => {
      this.comboBadge.textContent = `×${combo}`;
      if (combo > 0) this._bump(this.comboBadge);
    });
    // 委托完成时 combo 也会在 Engine 里更新；这里做一个兜底订阅
    this.on(EVENTS.VISITOR_COMPLETED, () => {
      const s = this.engine.getState();
      this.comboBadge.textContent = `×${s.combo}`;
    });
  }

  /** 数值变化时轻微弹一下，强化得分/连击的即时反馈 */
  _bump(el) {
    el.classList.remove('anim-pulse');
    void el.offsetWidth;
    el.classList.add('anim-pulse');
  }

  _formatTimer(sec) {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  _updateTimer(sec) {
    this.timerBadge.textContent = this._formatTimer(sec);
    this.timerBadge.classList.toggle('is-urgent', sec <= 10);
  }
}
