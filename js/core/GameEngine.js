// ============================================================================
// GameEngine · 主引擎
// 职责：
//   - 一次性实例化所有模块，防止重复进入游戏时创建多份
//   - 管理游戏 phase 状态机
//   - 协调模块间的业务流程（访客切换 → 道具选择 → 配方匹配 → 得分 → 奖励）
//   - 对外暴露 start() / pause() / resume() / finish() 等有限 API
// 不负责：
//   - 具体 UI 绘制（UI 层订阅事件 + 读取 GameState.snapshot()）
//   - 具体配方匹配算法（交给 RecipeManager）
//   - 具体访客数据内容（数据层负责）
// ============================================================================

import { GAME_CONFIG } from '../config.js';
import { EventManager, EVENTS } from './EventManager.js';
import { StorageManager }        from './StorageManager.js';
import { GameState, PHASES }     from './GameState.js';
import { TimerManager }          from './TimerManager.js';

// 业务模块——批次 C 会实现，这里先占位，主引擎引用接口
import { VisitorManager }    from '../modules/VisitorManager.js';
import { ItemManager }       from '../modules/ItemManager.js';
import { RecipeManager }     from '../modules/RecipeManager.js';
import { PackageManager }    from '../modules/PackageManager.js';
import { ScoreManager }      from '../modules/ScoreManager.js';
import { RewardManager }     from '../modules/RewardManager.js';
import { CollectionManager } from '../modules/CollectionManager.js';
import { GameEventManager }  from '../modules/GameEventManager.js';
import { MetaManager }       from '../modules/MetaManager.js';

export class GameEngine {
  constructor() {
    if (GameEngine._instance) {
      console.warn('[GameEngine] 已存在实例，复用单例');
      return GameEngine._instance;
    }
    GameEngine._instance = this;

    // 核心
    this.emitter  = new EventManager();
    this.storage  = new StorageManager();
    this.state    = new GameState();
    this.timer    = new TimerManager(this.emitter);

    // 把持久化存档注入 GameState
    this.state.setPersistent(this.storage.load());

    // 业务模块
    this.visitors    = new VisitorManager(this.emitter);
    this.items       = new ItemManager(this.emitter);
    this.recipes     = new RecipeManager(this.emitter);
    this.packageMgr  = new PackageManager(this.emitter, GAME_CONFIG.slotCount);
    this.score       = new ScoreManager(this.emitter, this.state);
    this.rewards     = new RewardManager(this.emitter, this.state, this.storage);
    this.collection  = new CollectionManager(this.emitter, this.state, this.storage);
    this.events      = new GameEventManager(this.emitter, this.timer);

    // 局外成长（等级 / 签到 / 每日任务）
    this.meta        = new MetaManager(this.state, this.storage);

    // 让 ScoreManager 能读到事件倍率与成长倍率（通过闭包引用）
    this.score.bindEventsSource(() => this.events);
    this.score.bindMetaMultiplier(() => this.meta.scoreMultiplier);

    this._boundTimeUp     = () => this._onTimeUp();
    this._boundSubmit     = (payload) => this._onPackageSubmit(payload);
    this._boundTimeUpdate = ({ remaining }) => this.state.setRemainingTime(remaining);
    this._nextTimer       = null;   // 切访客的延迟句柄

    this._wire();
  }

  // ---- 对外 API ----
  getState()  { return this.state.snapshot(); }
  getPhase()  { return this.state.phase; }

  /** 开始新一局（从任何 phase 都可调用，会重置状态） */
  start() {
    this._clearNextTimer();
    // 先清理旧监听（TimerManager 内部 clearInterval 已做了）
    this.state.resetRound();
    this.state.setPhase(PHASES.READY);
    this.packageMgr.clearAll();
    this.events.clear();

    // 读取首页选择的时长档位（默认 1 分钟），再加等级加成
    const tier = this._selectedDuration();
    const duration = tier + this.meta.durationBonus;
    this.state.setRoundDuration(tier);
    this.state.setRemainingTime(duration);   // GameUI 挂载时读到的就是本局真实时长

    // 切换第一位访客（会触发 VISITOR_CHANGED）
    const firstVisitor = this.visitors.pick();
    this.state.setCurrentVisitor(firstVisitor.id);
    this.state.setRushOrder(Math.random() < GAME_CONFIG.rushChance);
    this.emitter.emit(EVENTS.VISITOR_CHANGED, { visitor: firstVisitor, rush: this.state.rushOrder });

    this.state.setPhase(PHASES.PLAYING);
    this.timer.start(duration);
    this.emitter.emit(EVENTS.GAME_STARTED, { duration, tier });
  }

  /** 当前选择的时长档位（秒） */
  _selectedDuration() {
    const sel = (this.state.persistent || {}).selectedDuration;
    return GAME_CONFIG.durationTiers.includes(sel) ? sel : GAME_CONFIG.duration;
  }

  /** 中途退出（返回首页 / 进入图鉴）：停止计时、清空局内状态，避免"诈尸"到结算页 */
  abort() {
    this._clearNextTimer();
    this.timer.stop();
    this.events.clear();
    this.packageMgr.clearAll();
    if (this.state.phase !== PHASES.HOME) {
      this.state.resetRound();
      this.state.setPhase(PHASES.HOME);
      this.emitter.emit(EVENTS.GAME_ABORTED);
    }
  }

  pause() {
    if (this.state.phase !== PHASES.PLAYING) return;
    this.timer.pause();
    this.state.setPhase(PHASES.GAME_PAUSED);
    this.emitter.emit(EVENTS.GAME_PAUSED);
  }

  resume() {
    if (this.state.phase !== PHASES.GAME_PAUSED) return;
    this.timer.resume();
    this.state.setPhase(PHASES.PLAYING);
    this.emitter.emit(EVENTS.GAME_RESUMED);
  }

  /** 手动提交包裹（UI 层调用） */
  submitPackage() {
    if (this.state.phase !== PHASES.PLAYING) return;
    this.packageMgr.submit();
  }

  /** 清理（页面销毁 / 重新进入） */
  destroy() {
    this.timer.stop();
    this.emitter.clear();
    GameEngine._instance = null;
  }

  // ---- 内部 ----
  _wire() {
    this.emitter.on(EVENTS.TIME_UP,      this._boundTimeUp);
    this.emitter.on(EVENTS.TIME_UPDATED, this._boundTimeUpdate);
    this.emitter.on(EVENTS.PACKAGE_SUBMITTED, this._boundSubmit);
  }

  _onTimeUp() {
    this._clearNextTimer();
    this.timer.stop();
    this.state.setPhase(PHASES.GAME_OVER);
    this._finalizeRound();
  }

  _onPackageSubmit({ slotIds }) {
    // 必须 PLAYING phase
    if (this.state.phase !== PHASES.PLAYING) return;

    // 配方匹配
    const result = this.recipes.match(slotIds, this.visitors.currentRecipeId);

    if (result.matched) {
      this.emitter.emit(EVENTS.RECIPE_MATCHED, result);
      // 先自增 combo —— Score / Reward 模块都依赖最新的 combo 值
      this.state.incCombo();
      this.state.incCompleted();

      const rush = this.state.rushOrder;
      this.score.onSuccess(result, this.visitors.current(), { rush });
      this.rewards.onSuccess(result, this.visitors.current(), { rush });

      // 局外记录：每日任务进度
      this.meta.recordCommission();
      this.meta.recordCombo(this.state.combo);

      if (rush) {
        this.meta.recordRush();
        this.emitter.emit(EVENTS.RUSH_COMPLETED, {
          bonusScore: GAME_CONFIG.rushBonus.score,
          bonusCoins: GAME_CONFIG.rushBonus.coins,
        });
      }

      // 连击里程碑：加时 / 金币 + 大反馈
      const milestone = GAME_CONFIG.comboMilestones.find(m => m.combo === this.state.combo);
      if (milestone) {
        if (milestone.seconds) this.timer.addSeconds(milestone.seconds);
        if (milestone.coins)   this.state.addCoins(milestone.coins);
        this.emitter.emit(EVENTS.COMBO_MILESTONE, {
          combo: this.state.combo,
          seconds: milestone.seconds || 0,
          coins: milestone.coins || 0,
        });
      }

      this.collection.tryUnlock();
      this.events.tryTrigger();
      this.emitter.emit(EVENTS.COMBO_CHANGED, { combo: this.state.combo });

      this.state.setPhase(PHASES.VISITOR_COMPLETE);
      this.emitter.emit(EVENTS.VISITOR_COMPLETED, { recipe: result });

      // 切换下一位访客（延迟，让动画跑完）
      this._clearNextTimer();
      this._nextTimer = setTimeout(() => {
        this._nextTimer = null;
        // 期间玩家可能已退出游戏，此时不能把 phase 拉回 PLAYING
        if (this.state.phase !== PHASES.VISITOR_COMPLETE) return;
        this._nextVisitor();
      }, 700);
    } else {
      // 配方失败 → 温和提示，连击归零
      this.emitter.emit(EVENTS.RECIPE_FAILED, result);
      this.state.resetCombo();
      this.emitter.emit(EVENTS.COMBO_CHANGED, { combo: 0 });
      this.packageMgr.clearAll();  // 清空槽位，让玩家重新来
    }
  }

  _clearNextTimer() {
    if (this._nextTimer) {
      clearTimeout(this._nextTimer);
      this._nextTimer = null;
    }
  }

  _nextVisitor() {
    const nxt = this.visitors.pick();
    this.state.setCurrentVisitor(nxt.id);
    this.state.setRushOrder(Math.random() < GAME_CONFIG.rushChance);
    this.packageMgr.clearAll();
    this.state.setPhase(PHASES.PLAYING);
    this.emitter.emit(EVENTS.VISITOR_CHANGED, { visitor: nxt, rush: this.state.rushOrder });
  }

  _finalizeRound() {
    // 防止重复结算（TIME_UP 与手动调用可能叠加）
    if (this.state.phase === PHASES.RESULT) return;

    // 把本轮结果汇总并写入持久化存档
    const s = this.state.snapshot();
    const tier = s.roundDuration || GAME_CONFIG.duration;
    const p = { ...this.state.persistent };
    p.totalGames += 1;
    if (!p.bestScores) p.bestScores = {};
    const prevBest = p.bestScores[tier] || 0;
    const isNewBest = s.score > prevBest && s.score > 0;                     // 是否刷新本档纪录
    if (s.score > prevBest) p.bestScores[tier] = s.score;                   // 排行榜按档位
    if (s.score > p.bestScore) p.bestScore = s.score;                       // 全局最佳（兼容旧数据）
    p.totalStamps += s.stampsThisRound;
    p.totalCoins  += s.coinsThisRound;
    // 合并解锁
    const set = new Set([...(p.unlockedVisitors || []), ...this.collection.unlockedSoFar()]);
    p.unlockedVisitors = [...set];

    this.state.setPersistent(p);
    this.storage.save(p);

    // 图鉴集齐奖励（全部角色解锁时一次性发放）
    if (this.meta.checkCollectAll(this.visitors.all().length)) {
      this.emitter.emit(EVENTS.COLLECT_ALL_DONE, { reward: 300 });
    }

    this.state.setPhase(PHASES.RESULT);
    this.emitter.emit(EVENTS.GAME_FINISHED, {
      score:          s.score,
      tier,
      maxCombo:       s.maxCombo,
      completed:      s.completedVisitors,
      stamps:         s.stampsThisRound,
      coins:          s.coinsThisRound,
      bestScore:      p.bestScores[tier] || 0,
      isNewBest,
    });
  }
}

GameEngine._instance = null;
