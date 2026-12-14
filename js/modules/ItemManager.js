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

  /**
   * 抽取道具栏：**保证 requiredIds 一定出现**，其余随机补足到 n 个
   * 修复：原 randomSample(8) 从 12 个里随机取，有约 75% 概率缺当前访客
   * 需要的材料，导致委托无法完成。
   * @param {string[]} requiredIds 必出道具（当前访客配方材料）
   * @param {number} n 总数量
   */
  sampleWithRequired(requiredIds = [], n = 8) {
    const picked = [];
    const used = new Set();
    for (const id of requiredIds) {
      const it = this._byId.get(id);
      if (it && !used.has(id)) { picked.push(it); used.add(id); }
    }
    const rest = ITEMS.filter(it => !used.has(it.id));
    // Fisher-Yates 洗牌
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    const need = Math.min(n, ITEMS.length);
    while (picked.length < need && rest.length > 0) picked.push(rest.pop());
    // 再打乱一次，避免必选材料固定在前面
    for (let i = picked.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [picked[i], picked[j]] = [picked[j], picked[i]];
    }
    return picked;
  }
}
