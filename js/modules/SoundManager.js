// ============================================================================
// SoundManager · 音效管理器（Web Audio 实时合成）
// 设计变更：
//   原实现用 silent 占位 mp3，实际听不到任何声音，音效开关形同虚设。
//   现在改用 Web Audio API 实时合成短音效——零素材依赖、体积为 0、
//   开关立即生效；后续若拿到真实 mp3，可调用 replaceWithReal() 覆盖。
// ============================================================================

/** 各音效的合成配方 */
const RECIPES = {
  click:   { notes: [880],                     dur: 0.06, type: 'sine',     gain: 0.10 },
  success: { notes: [523.25, 659.25, 783.99],  dur: 0.16, type: 'sine',     gain: 0.09, stagger: 0.07 },
  reward:  { notes: [659.25, 880, 1174.66],    dur: 0.14, type: 'triangle', gain: 0.07, stagger: 0.08 },
  fail:    { notes: [311.13, 233.08],          dur: 0.16, type: 'triangle', gain: 0.08, stagger: 0.10 },
  timer:   { notes: [1046.5],                  dur: 0.05, type: 'square',   gain: 0.05 },
};

export class SoundManager {
  constructor() {
    this._ctx = null;
    this._enabled = true;
    this._muted = false;
    /** 真实 mp3 覆盖（可选）：key → HTMLAudioElement */
    this._overrides = new Map();
  }

  setEnabled(bool) { this._enabled = !!bool; }
  get enabled()    { return this._enabled; }
  setMuted(bool)   { this._muted = !!bool; }

  /** 懒创建 AudioContext（必须由用户手势触发后才能出声） */
  _ensureCtx() {
    if (!this._ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { this._ctx = new AC(); } catch { return null; }
    }
    if (this._ctx.state === 'suspended') {
      this._ctx.resume().catch(() => {});
    }
    return this._ctx;
  }

  /**
   * 播放音效
   * @param {'click'|'success'|'reward'|'fail'|'timer'|'bgm'} key
   */
  play(key, opts = {}) {
    if (!this._enabled || this._muted) return;

    // 真实音频优先
    const real = this._overrides.get(key);
    if (real) {
      try {
        real.volume = opts.volume ?? 0.8;
        real.currentTime = 0;
        real.play().catch(() => {});
        return;
      } catch { /* 忽略 */ }
    }

    if (key === 'bgm') return;   // 无背景音乐素材时跳过（避免噪音）
    const recipe = RECIPES[key];
    if (!recipe) return;

    const ctx = this._ensureCtx();
    if (!ctx) return;

    const gainScale = (opts.volume ?? 1) / 0.8;
    const t0 = ctx.currentTime;
    recipe.notes.forEach((freq, i) => {
      const start = t0 + i * (recipe.stagger || 0);
      this._tone(ctx, freq, start, recipe.dur, recipe.type, recipe.gain * gainScale);
    });
  }

  _tone(ctx, freq, startAt, dur, type, gain) {
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.linearRampToValueAtTime(gain, startAt + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.02);
  }

  /** 合成音无需 stop；保留接口供上层调用 */
  stop(_key) {}
  stopAll() {
    for (const a of this._overrides.values()) {
      try { a.pause(); a.currentTime = 0; } catch {}
    }
  }

  /** 拿到真实 mp3 后覆盖某个音效 */
  replaceWithReal(key, path) {
    try {
      const a = new Audio(path);
      a.preload = 'auto';
      this._overrides.set(key, a);
    } catch { /* 忽略 */ }
  }
}
