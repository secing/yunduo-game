// ============================================================================
// MetaManager · 局外成长与日常系统
// 负责：邮局等级（金币升级 → 加时/加分）、每日签到、每日任务、
//       分享奖励、图鉴集齐奖励。全部基于 persistent 存档。
// 设计原则：所有状态挂在 state.persistent 上，storage 统一持久化。
// ============================================================================

const MAX_LEVEL = 10;
const UPGRADE_BASE_COST = 100;          // 升级花费 = 100 × 当前等级
const CHECKIN_REWARDS = [30, 40, 50, 60, 80, 100, 150];
const SHARE_REWARD = 20;
const COLLECT_ALL_REWARD = 300;

export const DAILY_TASKS = [
  { id: 'commissions', name: '完成 5 次委托',     target: 5, reward: 60 },
  { id: 'combo',       name: '单局达成 3 连击',   target: 3, reward: 50 },
  { id: 'rush',        name: '完成 1 次加急订单', target: 1, reward: 40 },
];

function todayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function dayDiff(fromKey, toKey) {
  const a = new Date(fromKey + 'T00:00:00');
  const b = new Date(toKey + 'T00:00:00');
  return Math.round((b - a) / 86400000);
}

export class MetaManager {
  constructor(state, storage) {
    this.state = state;
    this.storage = storage;
    this._ensure();
  }

  _p() { return this.state.persistent || {}; }

  /** 补齐所有 meta 字段，并按日期滚动每日状态 */
  _ensure() {
    const p = this._p();
    if (typeof p.level !== 'number')         p.level = 1;
    if (typeof p.tutorialSeen !== 'boolean') p.tutorialSeen = false;
    if (typeof p.collectReward !== 'boolean')p.collectReward = false;
    if (!p.daily || typeof p.daily !== 'object') p.daily = {};

    const d = p.daily;
    if (typeof d.date !== 'string')           d.date = '';
    if (typeof d.streak !== 'number')         d.streak = 0;
    if (typeof d.lastCheckIn !== 'string')    d.lastCheckIn = '';
    if (!d.tasks || typeof d.tasks !== 'object')   d.tasks = {};
    if (!d.claimed || typeof d.claimed !== 'object') d.claimed = {};
    if (typeof d.shareClaimed !== 'boolean')  d.shareClaimed = false;

    this.refreshDaily();
  }

  /** 跨天时重置任务与分享状态；断签则连签清零 */
  refreshDaily() {
    const d = this._p().daily;
    const today = todayKey();
    if (d.date === today) return false;

    d.date = today;
    d.tasks   = { commissions: 0, combo: 0, rush: 0 };
    d.claimed = { commissions: false, combo: false, rush: false };
    d.shareClaimed = false;
    if (d.lastCheckIn && dayDiff(d.lastCheckIn, today) > 1) d.streak = 0;
    this.save();
    return true;
  }

  save() {
    this.storage.save(this._p());
  }

  // ---- 等级 / 成长 ----
  get level()          { return this._p().level; }
  get maxLevel()       { return MAX_LEVEL; }
  get walletCoins()    { return this._p().totalCoins || 0; }
  get durationBonus()  { return (this.level - 1) * 2; }        // 每级 +2 秒
  get scoreMultiplier(){ return 1 + (this.level - 1) * 0.03; } // 每级 +3%

  upgradeCost() { return this.level >= MAX_LEVEL ? Infinity : UPGRADE_BASE_COST * this.level; }
  canUpgrade()  { return this.level < MAX_LEVEL && this.walletCoins >= this.upgradeCost(); }

  upgrade() {
    if (!this.canUpgrade()) return false;
    const p = this._p();
    p.totalCoins -= this.upgradeCost();
    p.level += 1;
    this.save();
    return true;
  }

  // ---- 每日签到 ----
  get checkedInToday() { return this._p().daily.lastCheckIn === todayKey(); }
  get streak()         { return this._p().daily.streak || 0; }

  nextCheckInReward() {
    const idx = this.streak % CHECKIN_REWARDS.length;
    return CHECKIN_REWARDS[idx];
  }

  /** @returns {number} 获得金币（0 表示今天已签） */
  checkIn() {
    if (this.checkedInToday) return 0;
    const p = this._p();
    const d = p.daily;
    const today = todayKey();
    d.streak = (d.lastCheckIn && dayDiff(d.lastCheckIn, today) === 1) ? d.streak + 1 : 1;
    d.lastCheckIn = today;
    const reward = CHECKIN_REWARDS[(d.streak - 1) % CHECKIN_REWARDS.length];
    p.totalCoins = (p.totalCoins || 0) + reward;
    this.save();
    return reward;
  }

  // ---- 每日任务 ----
  tasks() {
    const d = this._p().daily;
    return DAILY_TASKS.map(t => ({
      ...t,
      progress: Math.min(d.tasks[t.id] || 0, t.target),
      claimed: !!d.claimed[t.id],
    }));
  }

  recordCommission() { this._bump('commissions', 1); }
  recordRush()       { this._bump('rush', 1); }
  recordCombo(combo) {
    const d = this._p().daily;
    if (combo > (d.tasks.combo || 0)) {
      d.tasks.combo = combo;
      this._tryClaim('combo');
      this.save();
    }
  }

  _bump(id, n) {
    const d = this._p().daily;
    d.tasks[id] = (d.tasks[id] || 0) + n;
    this._tryClaim(id);
    this.save();
  }

  /** 达到目标自动发奖并标记已领取 */
  _tryClaim(id) {
    const task = DAILY_TASKS.find(t => t.id === id);
    if (!task) return;
    const d = this._p().daily;
    if (d.claimed[id]) return;
    if ((d.tasks[id] || 0) < task.target) return;
    d.claimed[id] = true;
    this._p().totalCoins = (this._p().totalCoins || 0) + task.reward;
  }

  // ---- 分享 ----
  get shareAvailableToday() { return !this._p().daily.shareClaimed; }

  /** @returns {number} 获得金币（0 表示今天已领过） */
  recordShare() {
    if (!this.shareAvailableToday) return 0;
    this._p().daily.shareClaimed = true;
    this._p().totalCoins = (this._p().totalCoins || 0) + SHARE_REWARD;
    this.save();
    return SHARE_REWARD;
  }

  // ---- 图鉴集齐 ----
  /** @returns {boolean} 本次是否触发集齐奖励 */
  checkCollectAll(totalVisitors) {
    const p = this._p();
    if (p.collectReward) return false;
    const unlocked = new Set(p.unlockedVisitors || []);
    if (unlocked.size < totalVisitors) return false;
    p.collectReward = true;
    p.totalCoins = (p.totalCoins || 0) + COLLECT_ALL_REWARD;
    this.save();
    return true;
  }
}
