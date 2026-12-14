// ============================================================================
// RecipeManager · 配方匹配核心
// 核心算法：
//   - slotIds: 当前槽位里的道具 ID 数组（长度 = slotCount，null 表示空）
//   - 对所有已实现了的配方进行匹配
//   - orderMatters=false 时，把 ingredients 和 slotIds 都排序后比较
//   - 访客有 requestId 时，优先匹配它（但也允许其他配方——玩家"盲玩"也能成功）
// ============================================================================

import { RECIPES } from '../data/recipes.js';
import { GAME_CONFIG } from '../config.js';

function sortKey(ids) {
  return ids.slice().sort().join('|');
}

export class RecipeManager {
  constructor() {
    // 预生成排序键，启动时就排好，运行时直接查 Map
    this._byId = new Map(RECIPES.map(r => [r.id, r]));
    this._orderFree = new Map();  // sortedKey → recipe (仅 orderMatters=false 的)
    this._ordered   = [];         // 必须按顺序匹配的配方
    for (const r of RECIPES) {
      if (r.orderMatters) {
        this._ordered.push(r);
      } else {
        this._orderFree.set(sortKey(r.ingredients), r);
      }
    }
    this._validate();
  }

  /** 启动时校验配方数据完整性 */
  _validate() {
    const slot = GAME_CONFIG.slotCount;
    const ids = new Set();
    for (const r of RECIPES) {
      if (r.ingredients.length !== slot) {
        console.error(`[RecipeManager] 配方 ${r.id} 材料数 ${r.ingredients.length} ≠ 槽位数 ${slot}`);
      }
      if (r.allowRepeat === false && new Set(r.ingredients).size !== r.ingredients.length) {
        console.error(`[RecipeManager] 配方 ${r.id} 不允许重复但 ingredients 中有重复项`);
      }
      if (ids.has(r.id)) console.error(`[RecipeManager] 配方 ID 重复: ${r.id}`);
      ids.add(r.id);
    }
  }

  /**
   * @param {(string|null)[]} slotIds 槽位道具 ID（null 表示空）
   * @param {string} [visitorRecipeId] 访客愿望配方 ID（可选）
   * @returns {{ matched:boolean, recipe?:any, reason?:string }}
   */
  match(slotIds, visitorRecipeId) {
    // 必须全部填满
    if (slotIds.some(id => id == null)) {
      return { matched: false, reason: 'not_full' };
    }

    // 1. 优先匹配访客愿望配方（顺序匹配）
    if (visitorRecipeId) {
      const want = this._byId.get(visitorRecipeId);
      if (want && this._recipeEquals(want, slotIds)) {
        return { matched: true, recipe: want };
      }
    }

    // 2. 顺序不敏感匹配（大部分配方）
    const key = sortKey(slotIds);
    const hit = this._orderFree.get(key);
    if (hit) return { matched: true, recipe: hit };

    // 3. 顺序敏感匹配
    for (const r of this._ordered) {
      if (this._recipeEquals(r, slotIds)) return { matched: true, recipe: r };
    }

    return { matched: false, reason: 'no_match' };
  }

  _recipeEquals(recipe, slotIds) {
    if (recipe.orderMatters) {
      return recipe.ingredients.every((ing, i) => ing === slotIds[i]);
    }
    // 无序：都排序后比较
    return sortKey(recipe.ingredients) === sortKey(slotIds);
  }

  find(id)   { return this._byId.get(id) || null; }
  all()      { return RECIPES; }
}
