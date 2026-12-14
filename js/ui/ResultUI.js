// ============================================================================
// ResultUI · 结算页
// 订阅 GAME_FINISHED
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { EVENTS } from '../core/EventManager.js';
import { ICONS, icon, iconLabel } from './Icons.js';

const TITLES = [
  { min: 0,    title: '邮递员新人' },
  { min: 100,  title: '云朵邮递员' },
  { min: 500,  title: '温暖小天使' },
  { min: 1000, title: '星星收藏家' },
  { min: 2000, title: '邮局经营大师' },
];

function computeTitle(score, tier) {
  // 按"每分钟得分"折算，让 1/2/3/5 分钟档位的称号标准保持一致
  const minutes = Math.max(1, (tier || 60) / 60);
  const rate = Math.round(score / minutes);
  let pick = TITLES[0];
  for (const t of TITLES) if (rate >= t.min) pick = t;
  return { ...pick, rate };
}

export class ResultUI extends BaseUI {
  /**
   * @param {object} [initialData] 引擎已在派发 GAME_FINISHED 时，
   * 本页面是"事件处理过程中"才 mount 的，订阅来不及收到这一次事件，
   * 因此必须由调用方把数据直接传进来渲染。
   */
  mount(initialData) {
    this.clearRoot();
    const el = this.$tag('div', 'page result-page');
    this.el = el;

    this.card = this.$tag('div', 'result-card');
    el.appendChild(this.card);
    this.root.appendChild(el);

    if (initialData) this._render(initialData);
    this.on(EVENTS.GAME_FINISHED, (data) => this._render(data));
  }

  _render(data) {
    this.card.innerHTML = '';
    const title = computeTitle(data.score, data.tier);

    const avatar = this.$tag('div', 'result-avatar');
    avatar.innerHTML = icon(title.min >= 1000 ? 'trophy' : title.min >= 100 ? 'medal' : 'star', 38);
    this.card.appendChild(avatar);

    const resultTitle = this.$tag('div', 'result-title', `你的称号：${title.title}`);
    this.card.appendChild(resultTitle);

    if (data.isNewBest) {
      this.card.appendChild(this.$tag('div', 'new-record', '🎉 新纪录 · 刷新本档最佳'));
    }

    const stats = [
      ['对局时长',   `${Math.round((data.tier || 60) / 60)} 分钟档`],
      ['本局得分',   data.score],
      ['完成委托',   `${data.completed} 个`],
      ['最大连击',   `×${data.maxCombo}`],
      ['获得邮票',   `${data.stamps} 枚`],
      ['获得金币',   `${data.coins}`],
      ['本档最佳',   data.bestScore],
    ];
    // 长局额外展示折算后的每分钟得分，便于和 1 分钟档比较
    if ((data.tier || 60) > 60) stats.splice(2, 0, ['每分钟得分', title.rate]);
    for (const [label, value] of stats) {
      const row = this.$tag('div', 'result-stat');
      row.appendChild(this.$tag('span', 'label', label));
      row.appendChild(this.$tag('span', 'value', value));
      this.card.appendChild(row);
    }

    // 按钮
    const actions = this.$tag('div', 'result-actions');
    const again = this.$tag('button', 'btn');
    again.innerHTML = iconLabel(ICONS.replay, '再玩一次');
    again.addEventListener('click', () => this.engine.start());
    const home = this.$tag('button', 'btn btn--ghost');
    home.innerHTML = iconLabel(ICONS.home, '返回首页');
    home.addEventListener('click', () => this.engine.emitter.emit('UI:go_home'));
    actions.appendChild(again);
    actions.appendChild(home);
    this.card.appendChild(actions);
  }
}
