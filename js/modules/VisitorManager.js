// ============================================================================
// VisitorManager · 访客生成
// 规则：
//   - 按 rarity 权重随机，特殊访客概率由 config 决定
//   - 避免连续 3 次以上同一访客
//   - 每位访客关联 requestId → 配方
// ============================================================================

import { VISITORS } from '../data/visitors.js';
import { GAME_CONFIG } from '../config.js';
import { EVENTS } from '../core/EventManager.js';

export class VisitorManager {
  constructor(emitter) {
    this.emitter = emitter;
    this._current = null;
    this._currentRecipeId = null;
    this._recent = [];  // 最近 N 次 pick 结果，用于去重
    this._byId = new Map(VISITORS.map(v => [v.id, v]));
  }

  /** 挑一位新访客；保证不连续 repeat 同一角色超过上限 */
  pick() {
    const maxRepeat = GAME_CONFIG.visitor.maxRepeatSame;
    // 构造候选池：如果连续 maxRepeat 次都是同一个，就把它排除
    let last = this._recent[this._recent.length - 1];
    let pool = VISITORS.filter(v => {
      if (v.id !== last) return true;
      // 连续出现次数
      const count = this._recent.slice(-maxRepeat).filter(x => x === v.id).length;
      return count < maxRepeat;  // 达到上限就排除
    });

    if (pool.length === 0) pool = VISITORS; // 兜底

    // rarity 加权
    const specialChance = GAME_CONFIG.visitor.specialRate;
    const rareChance    = GAME_CONFIG.visitor.rareRate;
    const r = Math.random();
    let rarityFilter = null;
    if (r < specialChance)       rarityFilter = 'special';
    else if (r < specialChance + rareChance) rarityFilter = 'rare';

    if (rarityFilter) {
      const filtered = pool.filter(v => v.rarity === rarityFilter);
      if (filtered.length > 0) pool = filtered;
    }

    const pick = pool[Math.floor(Math.random() * pool.length)];
    this._current = pick;

    // 为本次到访随机抽一个愿望变体（覆盖所有配方，包含新道具）
    const variants = (pick.requestIds && pick.requestIds.length)
      ? pick.requestIds
      : (pick.requestId ? [pick.requestId] : []);
    this._currentRecipeId = variants.length
      ? variants[Math.floor(Math.random() * variants.length)]
      : null;

    this._recent.push(pick.id);
    if (this._recent.length > 10) this._recent.shift();
    return pick;
  }

  /** 当前访客对象 */
  current()            { return this._current; }
  /** 当前访客愿望对应的配方 ID（每次到访随机） */
  get currentRecipeId(){ return this._currentRecipeId; }
  /** 按 id 查找（图鉴用） */
  find(id)             { return this._byId.get(id) || null; }
  all()                { return VISITORS; }
}
