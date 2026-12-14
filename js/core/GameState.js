// ============================================================================
// GameState · 游戏状态容器
// 职责：
//   - 维护所有局内状态（phase / score / combo / timer / 当前访客 / 槽位等）
//   - 只暴露 getter + 明确的 mutation 方法，禁止外部直接写字段
//   - UI 通过 GameEngine 或 EventManager 拿到状态快照，不能直接改
// ============================================================================

import { GAME_CONFIG } from '../config.js';

export const PHASES = Object.freeze({
  HOME:             'HOME',
  READY:            'READY',
  PLAYING:          'PLAYING',
  VISITOR_COMPLETE: 'VISITOR_COMPLETE',
  NEXT_VISITOR:     'NEXT_VISITOR',
  GAME_OVER:        'GAME_OVER',
  RESULT:           'RESULT',
});

function initialRoundState() {
  return {
    phase: PHASES.HOME,
    roundDuration: GAME_CONFIG.duration,   // 本局档位（秒），排行榜按此分组
    remainingTime: GAME_CONFIG.duration,
    score: 0,
    combo: 0,
    maxCombo: 0,
    completedVisitors: 0,
    currentVisitorId: null,
    selectedItems: [],          // [itemId | null]  长度 = slotCount
    stampsThisRound: 0,
    coinsThisRound: 0,
    rushOrder: false,           // 当前访客是否为加急订单
  };
}

export class GameState {
  constructor() {
    this._s = initialRoundState();
    // 持久化存档（来自 StorageManager，由 GameEngine 注入 setPersistent）
    this._persistent = null;
  }

  // ---- 快照（UI 只读拷贝）----
  snapshot() { return { ...this._s, selectedItems: [...this._s.selectedItems] }; }

  // ---- Phase ----
  get phase()  { return this._s.phase; }
  setPhase(p)  { this._s.phase = p; }

  // ---- 时间 ----
  get roundDuration() { return this._s.roundDuration; }
  setRoundDuration(sec) { this._s.roundDuration = sec; }
  get remainingTime() { return this._s.remainingTime; }
  setRemainingTime(t){ this._s.remainingTime = Math.max(0, t); }

  // ---- 分数 / 连击 ----
  get score() { return this._s.score; }
  addScore(delta) { this._s.score += delta; }

  get combo() { return this._s.combo; }
  incCombo()  {
    this._s.combo += 1;
    if (this._s.combo > this._s.maxCombo) this._s.maxCombo = this._s.combo;
  }
  resetCombo() { this._s.combo = 0; }

  // ---- 委托计数 ----
  get completedVisitors() { return this._s.completedVisitors; }
  incCompleted()          { this._s.completedVisitors += 1; }

  // ---- 当前访客 ----
  get currentVisitorId()  { return this._s.currentVisitorId; }
  setCurrentVisitor(id)   { this._s.currentVisitorId = id; }

  // ---- 槽位（selectedItems 数组）----
  get selectedItems()     { return this._s.selectedItems; }
  setSelectedItems(arr)   { this._s.selectedItems = [...arr]; }
  resetSelectedItems()    { this._s.selectedItems = Array(GAME_CONFIG.slotCount).fill(null); }

  // ---- 本轮奖励 ----
  get stampsThisRound()   { return this._s.stampsThisRound; }
  get coinsThisRound()    { return this._s.coinsThisRound; }
  addStamps(n)            { this._s.stampsThisRound += n; }
  addCoins(n)             { this._s.coinsThisRound += n; }

  // ---- 加急订单 ----
  get rushOrder()         { return !!this._s.rushOrder; }
  setRushOrder(v)         { this._s.rushOrder = !!v; }

  // ---- 持久化存档（由 Engine 注入）----
  setPersistent(p) { this._persistent = p; }
  get persistent()  { return this._persistent; }

  // ---- 重置一局 ----
  resetRound() {
    const keepPersistent = this._persistent;
    Object.assign(this._s, initialRoundState());
    this._s.selectedItems = Array(GAME_CONFIG.slotCount).fill(null);
    this._persistent = keepPersistent;
  }
}
