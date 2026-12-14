// ============================================================================
// PlatformAdapter · 平台能力隔离
// 核心原则：不假设目标平台一定提供某个 API。所有外部能力通过这里调用，
// 未检测到时返回"不支持"，UI 层据此降级。
// ============================================================================

/** 环境检测（同步执行一次即可） */
function detectEnv() {
  const ua = navigator.userAgent || '';
  const isDouyin = /aweme|douyin/i.test(ua);
  const isMobile = /mobile|android|iphone|ipad/i.test(ua);
  return { isDouyin, isMobile, ua };
}

const env = detectEnv();

export class PlatformAdapter {
  static get env() { return env; }

  /** 当前是否抖音互动空间环境 */
  static isDouyin()  { return env.isDouyin; }
  static isMobile()  { return env.isMobile; }

  /** 生命周期：页面进入后台 */
  static onBackground(cb) {
    const handler = () => {
      if (document.visibilityState === 'hidden') cb();
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }

  /** 生命周期：回到前台 */
  static onForeground(cb) {
    const handler = () => {
      if (document.visibilityState === 'visible') cb();
    };
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }

  /**
   * 分享能力检测 & 调用
   * 抖音互动空间的分享 API 以官方文档为准；MVP 先实现 Web Share API 兜底
   * @returns {{ supported:boolean, kind?:string }}
   */
  static shareSupported() {
    // 未来：若 window.tt 存在且 window.tt.shareAppMessage 可用 → Douyin 分享
    // MVP：Web Share API
    if (navigator.share) return { supported: true, kind: 'web' };
    return { supported: false };
  }

  static async share({ title, text, url }) {
    const cap = PlatformAdapter.shareSupported();
    if (cap.kind === 'web') {
      try { await navigator.share({ title, text, url }); return { ok: true }; }
      catch (err) { return { ok: false, err }; }
    }
    return { ok: false, err: 'not_supported' };
  }

  /** 防误触：禁用页面滑动 / 缩放（全屏互动场景需要） */
  static lockScroll() {
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
  }

  static unlockScroll() {
    document.body.style.overflow = '';
    document.body.style.overscrollBehavior = '';
  }
}
