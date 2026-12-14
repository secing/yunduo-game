// ============================================================================
// EventManager · 模块间事件总线
// 职责：
//   - 模块之间解耦，不直接互相引用
//   - 所有事件监听必须支持取消注册（防止重复进入游戏后残留回调）
// 事件列表：
//   GAME_STARTED / GAME_PAUSED / GAME_RESUMED / GAME_FINISHED
//   TIME_UPDATED / TIME_UP
//   VISITOR_CHANGED
//   ITEM_SELECTED / ITEM_PLACED / ITEM_REMOVED
//   PACKAGE_SUBMITTED / RECIPE_MATCHED / RECIPE_FAILED
//   VISITOR_COMPLETED
//   SCORE_CHANGED / COMBO_CHANGED
//   REWARD_GRANTED
// ============================================================================

export class EventManager {
  constructor() {
    /** @type {Map<string, Set<Function>>} */
    this._listeners = new Map();
  }

  /** 注册监听，返回取消函数（call once to off） */
  on(event, handler) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(handler);
    // 返回取消注册函数，方便 .finally(() => off()) 用法
    return () => this.off(event, handler);
  }

  /** 取消注册 */
  off(event, handler) {
    const set = this._listeners.get(event);
    if (!set) return;
    set.delete(handler);
    if (set.size === 0) this._listeners.delete(event);
  }

  /** 发射事件（异步，保证所有监听者执行完再返回） */
  emit(event, payload) {
    const set = this._listeners.get(event);
    if (!set || set.size === 0) return;
    // 拷贝一份防止监听者内部 off 导致迭代错乱
    const snapshot = [...set];
    for (const h of snapshot) {
      try {
        h(payload);
      } catch (err) {
        console.error(`[EventManager] handler for "${event}" threw:`, err);
      }
    }
  }

  /** 清除所有监听（游戏重开 / 销毁前调用） */
  clear() {
    this._listeners.clear();
  }

  /** 列出当前所有事件名（调试用） */
  list() {
    return [...this._listeners.keys()];
  }
}

// 导出事件常量，避免字符串散落在各处
export const EVENTS = Object.freeze({
  GAME_STARTED:        'GAME_STARTED',
  GAME_PAUSED:         'GAME_PAUSED',
  GAME_RESUMED:        'GAME_RESUMED',
  GAME_FINISHED:       'GAME_FINISHED',
  TIME_UPDATED:        'TIME_UPDATED',
  TIME_UP:             'TIME_UP',
  VISITOR_CHANGED:     'VISITOR_CHANGED',
  ITEM_SELECTED:       'ITEM_SELECTED',
  ITEM_PLACED:         'ITEM_PLACED',
  ITEM_REMOVED:        'ITEM_REMOVED',
  PACKAGE_SUBMITTED:   'PACKAGE_SUBMITTED',
  RECIPE_MATCHED:      'RECIPE_MATCHED',
  RECIPE_FAILED:       'RECIPE_FAILED',
  VISITOR_COMPLETED:   'VISITOR_COMPLETED',
  SCORE_CHANGED:       'SCORE_CHANGED',
  COMBO_CHANGED:       'COMBO_CHANGED',
  REWARD_GRANTED:      'REWARD_GRANTED',
  GAME_EVENT_TRIGGERED:'GAME_EVENT_TRIGGERED',   // P1 特殊事件触发
  GAME_EVENT_ENDED:    'GAME_EVENT_ENDED',       // P1 特殊事件过期
  COLLECTION_UNLOCKED: 'COLLECTION_UNLOCKED',    // 图鉴角色解锁
  GAME_ABORTED:        'GAME_ABORTED',           // 玩家中途退出
  COMBO_MILESTONE:     'COMBO_MILESTONE',        // 连击里程碑
  RUSH_COMPLETED:      'RUSH_COMPLETED',         // 加急订单完成
  COLLECT_ALL_DONE:    'COLLECT_ALL_DONE',       // 图鉴集齐奖励
});
