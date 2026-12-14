// ============================================================================
// PlatformAdapter · 平台能力隔离
// 核心原则：不假设目标平台一定提供某个 API。所有外部能力通过这里调用，
// 未检测到时返回"不支持"，UI 层据此降级。
//
// 已知宿主：
//   - 抖音互动空间（Douyin Interactive Spaces）：JSAPI 宿主对象为 window.tt
//     典型 API：shareAppMessage / vibrateShort / onTouchEnd 等
//     文档：https://bytedance.larkoffice.com/wiki/IoDqwLUjeiLyEYkX5z3cKBAyncc
//   - 普通 Web：Web Share API + Web Vibration API 兜底
// ============================================================================

/** 环境检测（同步执行一次即可） */
function detectEnv() {
  const ua = navigator.userAgent || '';
  const hasTtApi = typeof window !== 'undefined' && !!window.tt;

  // 双保险：UA 包含 aweme/douyin 或存在 window.tt
  const isDouyin = /aweme|douyin/i.test(ua) || hasTtApi;
  const isMobile = /mobile|android|iphone|ipad/i.test(ua);
  const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;

  return { isDouyin, isMobile, isTouch, hasTtApi, ua };
}

const env = detectEnv();

export class PlatformAdapter {
  static get env() { return env; }

  /** 当前是否抖音互动空间环境（UA + window.tt 双保险） */
  static isDouyin()  { return env.isDouyin; }
  static isMobile()  { return env.isMobile; }
  static isTouch()   { return env.isTouch; }
  static hasTtApi()  { return env.hasTtApi; }

  // --------------------------------------------------------------------------
  // 分享
  // --------------------------------------------------------------------------

  /** 能力检测：优先抖音 shareAppMessage，兜底 Web Share API */
  static shareSupported() {
    if (env.hasTtApi && typeof window.tt.shareAppMessage === 'function') {
      return { supported: true, kind: 'douyin' };
    }
    if (typeof navigator.share === 'function') {
      return { supported: true, kind: 'web' };
    }
    return { supported: false };
  }

  static async share({ title, desc, text, url, imageUrl }) {
    const cap = PlatformAdapter.shareSupported();
    if (cap.kind === 'douyin') {
      try {
        await new Promise((resolve, reject) => {
          window.tt.shareAppMessage({
            title: title || text || '云朵邮局 · 一起寄份好心情吧！',
            desc: desc || '',
            imageUrl: imageUrl || '',
            query: 'from=yunduo-game',
            success: resolve,
            fail: reject,
          });
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, err };
      }
    }
    if (cap.kind === 'web') {
      try {
        await navigator.share({ title, text: text || desc, url });
        return { ok: true };
      } catch (err) {
        return { ok: false, err };
      }
    }
    return { ok: false, err: 'not_supported' };
  }

  // --------------------------------------------------------------------------
  // 震动反馈（抖音 vibrateShort / Web Vibration API 兜底）
  // --------------------------------------------------------------------------

  static vibrateShort(type = 'light') {
    if (env.hasTtApi && typeof window.tt.vibrateShort === 'function') {
      window.tt.vibrateShort({ type });
      return true;
    }
    if (typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(type === 'heavy' ? 40 : 15); } catch {}
      return true;
    }
    return false;
  }

  static vibrateLong() {
    if (env.hasTtApi && typeof window.tt.vibrateLong === 'function') {
      window.tt.vibrateLong();
      return true;
    }
    if (typeof navigator.vibrate === 'function') {
      try { navigator.vibrate([40, 30, 40]); } catch {}
      return true;
    }
    return false;
  }

  // --------------------------------------------------------------------------
  // 全屏 & 滚动锁定
  // --------------------------------------------------------------------------

  /** 进入互动空间全屏 */
  static enterFullScreen() {
    if (env.hasTtApi && typeof window.tt.requestFullScreen === 'function') {
      window.tt.requestFullScreen();
      return true;
    }
    // Web 标准
    const el = document.documentElement;
    if (el.requestFullscreen) { el.requestFullscreen().catch(() => {}); return true; }
    if (el.webkitRequestFullscreen) { el.webkitRequestFullscreen(); return true; }
    return false;
  }

  /** 防误触：禁用页面滑动 / 缩放 */
  static lockScroll() {
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    document.body.style.touchAction = 'none';
  }

  static unlockScroll() {
    document.body.style.overflow = '';
    document.body.style.overscrollBehavior = '';
    document.body.style.touchAction = '';
  }

  // --------------------------------------------------------------------------
  // 生命周期（优先抖音生命周期事件兜底 visibilitychange）
  // --------------------------------------------------------------------------

  static onBackground(cb) {
    // 抖音互动空间特有：tt.onShow / tt.onHide
    if (env.hasTtApi) {
      try {
        window.tt.onHide && window.tt.onHide(() => cb());
      } catch {}
    }
    const handler = () => { if (document.visibilityState === 'hidden') cb(); };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }

  static onForeground(cb) {
    if (env.hasTtApi) {
      try {
        window.tt.onShow && window.tt.onShow(() => cb());
      } catch {}
    }
    const handler = () => { if (document.visibilityState === 'visible') cb(); };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }
}
