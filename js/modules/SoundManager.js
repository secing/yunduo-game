// ============================================================================
// SoundManager · 音效管理器
// 设计：
//   - 先预生成静音占位（用户还没提供真实音频），开关逻辑先跑起来
//   - 等真实 mp3 到位后，把 placeholder 替换掉即可
//   - 首次用户交互后才 resume() —— 现代浏览器自动播放策略要求
// ============================================================================

const SILENCE_DATA = 'data:audio/mp3;base64,//uQxAQBuAAAAAAAADwAAAHVLU1HaaG1vZbVlbWVhdAAZAElucEAAAsAAAAB';

function makeSilenceAudio() {
  try {
    const audio = new Audio(SILENCE_DATA);
    audio.preload = 'auto';
    return audio;
  } catch {
    return null;
  }
}

const PATHS = {
  bgm:     'assets/audio/bgm.mp3',
  click:   'assets/audio/click.mp3',
  success: 'assets/audio/success.mp3',
  reward:  'assets/audio/reward.mp3',
  fail:    'assets/audio/fail.mp3',
  timer:   'assets/audio/timer.mp3',
};

export class SoundManager {
  constructor() {
    /** @type {Map<string, HTMLAudioElement>} */
    this._audios = new Map();
    this._enabled = true;
    this._muted = false;   // 全局临时静音（比如用户切到别的标签页）
    this._resumed = false;

    // 每个音效都预构造一个 silent 占位，等真实资源上线后用 replace()
    for (const key of Object.keys(PATHS)) {
      const a = makeSilenceAudio();
      if (a) {
        a.dataset.realPath = PATHS[key];
        a.addEventListener('error', () => {
          // 真实 mp3 不存在时回到 silent 占位
          console.debug(`[SoundManager] ${PATHS[key]} 未就绪，继续用 silent 占位`);
        });
      }
      this._audios.set(key, a);
    }

    // 监听第一次用户交互（任意 click）来解锁 AudioContext（WebKit 策略）
    const unlock = () => {
      this._resumed = true;
      document.removeEventListener('pointerdown', unlock);
      document.removeEventListener('keydown', unlock);
    };
    document.addEventListener('pointerdown', unlock, { once: true });
    document.addEventListener('keydown', unlock, { once: true });
  }

  /** 来自存档的音效开关（用户在首页切过） */
  setEnabled(bool)  { this._enabled = !!bool; }
  get enabled()     { return this._enabled; }

  /** 页面切后台时临时静音 */
  setMuted(bool)    { this._muted = !!bool; }

  /**
   * 播放指定音效（非阻塞；没开音效时静默）
   * @param {keyof typeof PATHS} key
   * @param {object} [opts]
   * @param {number} [opts.volume=0.8] 0-1
   * @param {boolean} [opts.loop=false] 循环（用于 bgm）
   */
  play(key, opts = {}) {
    if (!this._enabled || this._muted) return;
    const a = this._audios.get(key);
    if (!a) return;
    try {
      a.volume = opts.volume ?? 0.8;
      a.loop   = !!opts.loop;
      a.currentTime = 0;
      a.play().catch(() => { /* 用户还没交互过，浏览器会拒绝；静默忽略 */ });
    } catch { /* 旧浏览器不支持 currentTime reset */ }
  }

  /** 停止音效 */
  stop(key) {
    const a = this._audios.get(key);
    if (!a) return;
    try { a.pause(); a.currentTime = 0; } catch {}
  }

  stopAll() {
    for (const key of Object.keys(PATHS)) this.stop(key);
  }

  /** 等真实 mp3 资源就绪后调用，替换 silent 占位 */
  replaceWithReal(key, path) {
    const old = this._audios.get(key);
    if (old) { try { old.pause(); } catch {} }
    const a = new Audio(path || PATHS[key]);
    a.preload = 'auto';
    this._audios.set(key, a);
  }
}
