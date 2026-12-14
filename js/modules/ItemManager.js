// ============================================================================
// ItemManager · 道具数据访问层
// ============================================================================

import { ITEMS } from '../data/items.js';

export class ItemManager {
  constructor() {
    // 建索引，findById O(1)
    this._byId = new Map(ITEMS.map(it => [it.id, it]));
  }

  all()          { return ITEMS; }
  find(id)       { return this._byId.get(id) || null; }
  findAll(ids)   { return ids.map(id => this._byId.get(id)).filter(Boolean); }

  /** 随机取 N 个不同的道具（无放回），用于道具栏 */
  randomSample(n = 8) {
    const pool = [...ITEMS];
    const out  = [];
    const need = Math.min(n, pool.length);
    for (let i = 0; i < need; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  }
}
