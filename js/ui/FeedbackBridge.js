// ============================================================================
// FeedbackBridge · 事件 → 反馈动效 / Toast / 音效 的桥接层
// GameEngine 只管发事件，这里统一转成 UI + 音效反馈
// ============================================================================

import { EVENTS } from '../core/EventManager.js';
import { Toast } from './Toast.js';
import { SoundManager } from '../modules/SoundManager.js';

export class FeedbackBridge {
  /**
   * @param {GameEngine} engine
   * @param {SoundManager} [soundManager] 未传时会创建新实例
   */
  constructor(engine, soundManager) {
    this.engine = engine;
    this.sound = soundManager || new SoundManager();
    this.sound.setEnabled(engine.state.persistent?.soundEnabled !== false);

    this._unsubs = [];
    this._pendingSuccess = null;   // 成功文案暂存，等分数/金币合并成一条 Toast
    this._pendingScore = 0;
    this._wire();
  }

  _wire() {
    const on = (ev, fn) => { this._unsubs.push(this.engine.emitter.on(ev, fn)); };

    // 计时器倒计时紧迫提示
    on(EVENTS.TIME_UPDATED, ({ remaining }) => {
      if (remaining === 10 || remaining === 5 || remaining === 1) {
        this.sound.play('timer', { volume: 0.7 });
      }
    });

    // 配方成功 → 音效；文案先暂存，等分数与金币算好后合并成一条提示
    on(EVENTS.RECIPE_MATCHED, (result) => {
      this.sound.play('success', { volume: 0.9 });
      this._pendingSuccess = result.recipe?.successText || '✓ 委托完成';
      this._pendingScore = 0;
    });

    // 配方失败 → 音效 + 温和提示 + shake
    on(EVENTS.RECIPE_FAILED, (result) => {
      this.sound.play('fail', { volume: 0.6 });
      Toast.show('再想想这个组合～', 'fail');
      // 触发页面 shake —— 由 UI 层监听这个事件
    });

    // 分数变化 → 有成功提示时并入，避免一次委托弹三条
    on(EVENTS.SCORE_CHANGED, ({ delta }) => {
      if (delta <= 0) return;
      if (this._pendingSuccess) { this._pendingScore = delta; return; }
      Toast.show(`+${delta}`, 'score', { style: 'float', duration: 900 });
    });

    // 奖励发放 → 与成功文案合并成一条（成功 · +分 · +金币）
    on(EVENTS.REWARD_GRANTED, ({ stamps, coins }) => {
      if (this._pendingSuccess) {
        const scorePart = this._pendingScore > 0 ? ` +${this._pendingScore} 分` : '';
        Toast.show(`${this._pendingSuccess}${scorePart} · ${coins} 金币`, 'success', { duration: 1500 });
        this._pendingSuccess = null;
        this._pendingScore = 0;
      } else {
        Toast.show(`${stamps} 枚邮票 · ${coins} 金币`, 'reward', { duration: 1400 });
      }
    });

    // 游戏结束 → 停 bgm + 静音
    on(EVENTS.GAME_STARTED, () => {
      this.sound.play('bgm', { loop: true, volume: 0.3 });
    });
    on(EVENTS.GAME_FINISHED, () => {
      this.sound.stopAll();
      this._pendingSuccess = null;
      this._pendingScore = 0;
    });

    // 访客切换 → slide 已由 VisitorUI 自己的 anim-slide-up 处理

    // P1 特殊事件横幅
    on(EVENTS.GAME_EVENT_TRIGGERED, (ev) => {
      Toast.show(`✨ ${ev.name} — ${ev.description}`, 'info', { duration: ev.durationMs > 0 ? ev.durationMs : 1800 });
      this.sound.play('reward', { volume: 0.7 });
    });
    on(EVENTS.GAME_EVENT_ENDED, () => {
      // 效果结束静默处理，避免 Toast 过吵
    });

    // 图鉴解锁反馈
    on(EVENTS.COLLECTION_UNLOCKED, ({ visitor }) => {
      this.sound.play('reward', { volume: 0.8 });
      Toast.show(`🎉 解锁新角色：${visitor?.name || '???'}`, 'reward', { duration: 1800 });
    });

    // 连击里程碑：大反馈
    on(EVENTS.COMBO_MILESTONE, ({ combo, seconds, coins }) => {
      this.sound.play('reward', { volume: 0.95 });
      const extra = [
        seconds ? `+${seconds} 秒` : '',
        coins ? `+${coins} 金币` : '',
      ].filter(Boolean).join(' · ');
      Toast.show(`🔥 ${combo} 连击！${extra}`, 'success', { duration: 1600 });
    });

    // 加急订单完成
    on(EVENTS.RUSH_COMPLETED, ({ bonusScore, bonusCoins }) => {
      this.sound.play('success', { volume: 1 });
      Toast.show(`⚡ 加急订单 +${bonusScore} 分 · +${bonusCoins} 金币`, 'reward', { duration: 1500 });
    });

    // 图鉴集齐
    on(EVENTS.COLLECT_ALL_DONE, ({ reward }) => {
      this.sound.play('reward', { volume: 1 });
      Toast.show(`🏆 图鉴集齐！奖励 ${reward} 金币`, 'reward', { duration: 2200 });
    });

    // 中途退出：清理音效与浮层
    on(EVENTS.GAME_ABORTED, () => {
      this._pendingSuccess = null;
      this._pendingScore = 0;
      this.sound.stopAll();
      Toast.clear();
    });
  }

  /** 页面切后台 / 前台静音切换 */
  onBackground() { this.sound.setMuted(true); }
  onForeground() { this.sound.setMuted(false); }

  dispose() {
    for (const off of this._unsubs) off();
    this._unsubs.length = 0;
    this.sound.stopAll();
    Toast.clear();
  }
}
