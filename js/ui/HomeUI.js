// ============================================================================
// HomeUI · 首页
// 包含：Logo / 云朵场景 / 开始按钮 / 图鉴 / 分享 /
//       邮局等级与升级 / 今日签到 / 今日任务 / 音效开关
// ============================================================================

import { BaseUI } from './BaseUI.js';
import { ICONS, iconLabel } from './Icons.js';
import { GAME_CONFIG } from '../config.js';
import { PlatformAdapter } from '../platform/PlatformAdapter.js';
import { Toast } from './Toast.js';

export class HomeUI extends BaseUI {
  mount() {
    this.clearRoot();
    const el = this.$tag('div', 'page home-page');
    this.el = el;

    const meta = this.engine.meta;
    meta.refreshDaily();                       // 跨天时重置任务与签到状态
    const p = this.engine.state.persistent || {};

    // ---- Logo ----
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

    el.appendChild(this.$tag('div', 'home-subtitle', '今天给谁寄一份好心情？'));

    // ---- 云朵场景 ----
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

    // ---- 时长档位（排行榜按档位分别记录最佳分） ----
    const tiers = GAME_CONFIG.durationTiers;
    const selected = tiers.includes(p.selectedDuration) ? p.selectedDuration : GAME_CONFIG.duration;

    const tierCard = this.$tag('div', 'tier-picker');
    const tierHead = this.$tag('div', 'meta-head');
    tierHead.innerHTML = `<span class="meta-title">本局时长</span>
                          <span class="meta-coins">排行榜按档位</span>`;
    tierCard.appendChild(tierHead);

    const tierRow = this.$tag('div', 'tier-row');
    for (const sec of tiers) {
      const btn = this.$tag('button', 'tier-btn');
      const best = (p.bestScores || {})[sec] || 0;
      btn.classList.toggle('is-active', sec === selected);
      btn.innerHTML = `<b>${sec / 60} 分钟</b><span>${best > 0 ? '最佳 ' + best : '暂无记录'}</span>`;
      btn.addEventListener('click', () => {
        p.selectedDuration = sec;
        this.engine.storage.save(p);
        this.engine.emitter.emit('UI:go_home');
      });
      tierRow.appendChild(btn);
    }
    tierCard.appendChild(tierRow);
    el.appendChild(tierCard);

    // ---- 开始游戏 ----
    const startBtn = this.$tag('button', 'btn', `开始游戏 · ${selected / 60} 分钟`);
    startBtn.addEventListener('click', () => this.engine.start());
    el.appendChild(startBtn);

    // ---- 次要操作：图鉴 + 分享 ----
    const actions = this.$tag('div', 'home-actions');
    const bookBtn = this.$tag('button', 'btn btn--ghost btn--sm');
    bookBtn.innerHTML = iconLabel(ICONS.book, '角色图鉴');
    bookBtn.addEventListener('click', () => this.engine.emitter.emit('UI:go_collection'));
    actions.appendChild(bookBtn);

    const shareCap = PlatformAdapter.shareSupported();
    if (shareCap.supported) {
      const shareBtn = this.$tag('button', 'btn btn--ghost btn--sm');
      shareBtn.innerHTML = iconLabel(ICONS.send, meta.shareAvailableToday ? '分享 +20 金币' : '今日已分享');
      shareBtn.disabled = !meta.shareAvailableToday;
      shareBtn.addEventListener('click', async () => {
        const res = await PlatformAdapter.share({
          title: '云朵邮局 · 今天给谁寄一份好心情？',
          text: '来一起经营云朵上的邮局，收集可爱访客吧！',
          url: location.href,
        });
        if (!res.ok) { Toast.show('分享未完成', 'info', { duration: 1200 }); return; }
        const gain = meta.recordShare();
        if (gain > 0) {
          Toast.show(`分享成功 +${gain} 金币`, 'reward');
          this.engine.emitter.emit('UI:go_home');
        }
      });
      actions.appendChild(shareBtn);
    }
    el.appendChild(actions);

    // ---- 邮局等级 ----
    const lvCard = this.$tag('div', 'meta-card');
    const lvHead = this.$tag('div', 'meta-head');
    lvHead.innerHTML = `<span class="meta-title">邮局 Lv.${meta.level}</span>
                        <span class="meta-coins">金币 ${meta.walletCoins}</span>`;
    lvCard.appendChild(lvHead);
    lvCard.appendChild(this.$tag('div', 'meta-sub', '每升 1 级：局时 +2 秒 · 得分 +3%'));

    const upBtn = this.$tag('button', 'meta-btn', '');
    if (meta.level >= meta.maxLevel) {
      upBtn.textContent = '已满级';
      upBtn.disabled = true;
    } else {
      upBtn.textContent = `升级（${meta.upgradeCost()} 金币）`;
      upBtn.disabled = !meta.canUpgrade();
      upBtn.addEventListener('click', () => {
        if (meta.upgrade()) {
          Toast.show(`邮局升级到 Lv.${meta.level}！`, 'success');
          this.engine.emitter.emit('UI:go_home');
        }
      });
    }
    lvCard.appendChild(upBtn);
    el.appendChild(lvCard);

    // ---- 签到 + 任务 ----
    const dailyCard = this.$tag('div', 'meta-card');
    const dailyHead = this.$tag('div', 'meta-head');
    dailyHead.innerHTML = `<span class="meta-title">每日</span>
                           <span class="meta-coins">连签 ${meta.streak} 天</span>`;
    dailyCard.appendChild(dailyHead);

    // 7 天签到进度点：点亮的数量 = 当前连签周期进度
    const streakRow = this.$tag('div', 'streak-dots');
    const streak = meta.streak;
    const filled = streak > 0 && streak % 7 === 0 ? 7 : streak % 7;
    for (let i = 0; i < 7; i++) {
      const dot = this.$tag('span', 'streak-dot' + (i < filled ? ' is-on' : ''));
      streakRow.appendChild(dot);
    }
    dailyCard.appendChild(streakRow);

    const checkBtn = this.$tag('button', 'meta-btn meta-btn--ghost', '');
    if (meta.checkedInToday) {
      checkBtn.textContent = '今日已签到';
      checkBtn.disabled = true;
    } else {
      checkBtn.textContent = `今日签到 +${meta.nextCheckInReward()} 金币`;
      checkBtn.addEventListener('click', () => {
        const gain = meta.checkIn();
        if (gain > 0) {
          Toast.show(`签到成功 +${gain} 金币`, 'reward');
          this.engine.emitter.emit('UI:go_home');
        }
      });
    }
    dailyCard.appendChild(checkBtn);

    const taskList = this.$tag('div', 'task-list');
    for (const t of meta.tasks()) {
      const row = this.$tag('div', 'task-row');
      row.appendChild(this.$tag('div', 'task-name', t.name));
      const prog = this.$tag('div', 'task-progress',
        t.claimed ? '✓ 已领取' : `${t.progress}/${t.target}`);
      prog.classList.toggle('is-done', t.claimed);
      row.appendChild(prog);
      taskList.appendChild(row);
    }
    dailyCard.appendChild(taskList);
    el.appendChild(dailyCard);

    // ---- 音效开关 ----
    const isSoundOn = () => (this.engine.state.persistent || {}).soundEnabled !== false;
    const sound = this.$tag('button', 'cloud-tag sound-toggle');
    sound.innerHTML = iconLabel(isSoundOn() ? ICONS.soundOn : ICONS.soundOff, '音效');
    sound.addEventListener('click', () => {
      const s = this.engine.state.persistent || {};
      const next = !isSoundOn();
      s.soundEnabled = next;
      this.engine.storage.save(s);
      this.engine.sound?.setEnabled(next);
      sound.innerHTML = iconLabel(next ? ICONS.soundOn : ICONS.soundOff, '音效');
    });
    el.appendChild(sound);

    this.root.appendChild(el);
  }
}
