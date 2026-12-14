// ============================================================================
// StorageManager · 本地存档读写
// 职责：
//   - 统一使用 LocalStorage（key 由 config.js 提供）
//   - 读取失败返回默认值，写入失败不阻断游戏
//   - 数据版本号，用于未来迁移
// ============================================================================

import { GAME_CONFIG } from '../config.js';

const DEFAULT_SAVE = Object.freeze({
  version: GAME_CONFIG.storage.version,
  totalGames: 0,
  bestScore: 0,
  bestScores: null,        // 按档位记录最佳分：{ '60': 1200, '300': 5000 }
  selectedDuration: GAME_CONFIG.duration,   // 上次选择的时长档位（秒）
  totalStamps: 0,
  totalCoins: 0,
  unlockedVisitors: [],    // 初始只有第一位访客已解锁
  unlockedDecorations: [],
  soundEnabled: GAME_CONFIG.sound.defaultEnabled,
});

/** 生成一份全新的默认存档（避免共享嵌套对象） */
function defaultSave() {
  return { ...DEFAULT_SAVE, bestScores: {}, unlockedVisitors: ['visitor_001'] };
}

export class StorageManager {
  constructor() {
    this._key = GAME_CONFIG.storage.key;
    this._memoryFallback = defaultSave();
    this._available = this._probe();
  }

  /** 探测 LocalStorage 是否可用（某些浏览器隐私模式会禁用） */
  _probe() {
    try {
      const probe = '__cloud_post_office_probe__';
      localStorage.setItem(probe, '1');
      localStorage.removeItem(probe);
      return true;
    } catch {
      return false;
    }
  }

  /** 读取存档；完全不可用时返回默认值 */
  load() {
    if (!this._available) {
      console.warn('[StorageManager] LocalStorage 不可用，使用内存存档');
      return { ...this._memoryFallback };
    }
    try {
      const raw = localStorage.getItem(this._key);
      if (!raw) {
        // 首次启动，写入默认并返回
        this.save(this._memoryFallback);
        return { ...this._memoryFallback };
      }
      const data = JSON.parse(raw);
      // 版本号不匹配 → 简单降级（MVP 阶段）
      if (data.version !== GAME_CONFIG.storage.version) {
        console.warn(`[StorageManager] 存档版本不匹配 (${data.version} ≠ ${GAME_CONFIG.storage.version})，降级处理`);
      }
      // 合并缺失字段
      const merged = {
        ...DEFAULT_SAVE,
        ...data,
        unlockedVisitors: data.unlockedVisitors || ['visitor_001'],
        bestScores: { ...(data.bestScores || {}) },
      };
      // 旧存档只有全局 bestScore，视为 1 分钟档位的成绩
      if (!data.bestScores && data.bestScore > 0) {
        merged.bestScores[GAME_CONFIG.duration] = data.bestScore;
      }
      // 档位非法时回退到默认档位
      if (!GAME_CONFIG.durationTiers.includes(merged.selectedDuration)) {
        merged.selectedDuration = GAME_CONFIG.duration;
      }
      return merged;
    } catch (err) {
      console.error('[StorageManager] 读取存档失败，使用默认值:', err);
      return { ...this._memoryFallback };
    }
  }

  /** 写入存档；失败时静默降级到内存 */
  save(data) {
    const payload = { ...data, version: GAME_CONFIG.storage.version };
    this._memoryFallback = payload;           // 先写内存兜底
    if (!this._available) return;
    try {
      localStorage.setItem(this._key, JSON.stringify(payload));
    } catch (err) {
      console.warn('[StorageManager] 写入 LocalStorage 失败（容量已满或被禁用）', err);
    }
  }

  /** 一键清零（调试用） */
  clear() {
    if (this._available) {
      try { localStorage.removeItem(this._key); } catch {}
    }
    this._memoryFallback = defaultSave();
  }
}
