// ============================================================================
// GameUI · 游戏页顶部状态栏
// 包含：左侧返回、中间 Timer、右侧 Score + Combo
// 订阅：TIME_UPDATED / SCORE_CHANGED / COMBO_CHANGED
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { EVENTS } from '../core/EventManager.js';

export class GameUI extends BaseUI {
  mount() {
    this.clearRoot();
    const el = this.$tag('div', 'page game-page');
    this.el = el;

    // 顶栏
    const topBar = this.$tag('div', 'top-bar');
    const backBtn = this.$tag('button', 'cloud-tag', '←');
    backBtn.style.pointerEvents = 'auto';
    backBtn.addEventListener('click', () => {
      this.engine.timer.stop();
      this.engine.emitter.emit('UI:go_home');
    });

    this.timerBadge = this.$tag('div', 'timer-badge', '00:60');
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
    this.on(EVENTS.SCORE_CHANGED, ({ score }) => this.scoreBadge.textContent = `${score}`);
    this.on(EVENTS.COMBO_CHANGED, ({ combo }) => this.comboBadge.textContent = `×${combo}`);
    // 委托完成时 combo 也会在 Engine 里更新；这里做一个兜底订阅
    this.on(EVENTS.VISITOR_COMPLETED, () => {
      const s = this.engine.getState();
      this.comboBadge.textContent = `×${s.combo}`;
    });
  }

  _updateTimer(sec) {
    const mm = String(Math.floor(sec / 60)).padStart(2, '0');
    const ss = String(sec % 60).padStart(2, '0');
    this.timerBadge.textContent = `${mm}:${ss}`;
    this.timerBadge.classList.toggle('is-urgent', sec <= 10);
  }
}
