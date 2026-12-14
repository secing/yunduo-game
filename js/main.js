// ============================================================================
// main.js · 启动入口
// 1. 数据校验（开发期拦截错误）
// 2. 实例化 GameEngine（单例）
// 3. UI 路由：根据事件切换页面
// 4. 平台生命周期：后台 pause / 前台 resume
// ============================================================================

import { GameEngine }            from './core/GameEngine.js';
import { EVENTS }                from './core/EventManager.js';
import { PlatformAdapter }       from './platform/PlatformAdapter.js';

import { HomeUI }        from './ui/HomeUI.js';
import { GameUI }        from './ui/GameUI.js';
import { VisitorUI }     from './ui/VisitorUI.js';
import { PackageUI }     from './ui/PackageUI.js';
import { ResultUI }      from './ui/ResultUI.js';
import { CollectionUI }  from './ui/CollectionUI.js';
import { FeedbackBridge } from './ui/FeedbackBridge.js';
import { SoundManager }   from './modules/SoundManager.js';
import { Toast }          from './ui/Toast.js';

// ---- 数据校验 ----
import { VISITORS } from './data/visitors.js';
import { ITEMS }    from './data/items.js';
import { RECIPES }  from './data/recipes.js';

function validateData() {
  const errors = [];
  const ids = new Set();
  const itemIds = new Set(ITEMS.map(i => i.id));
  const recipeIds = new Set(RECIPES.map(r => r.id));

  for (const v of VISITORS) {
    if (ids.has(v.id)) errors.push(`访客 ID 重复: ${v.id}`);
    ids.add(v.id);
    const reqIds = v.requestIds || (v.requestId ? [v.requestId] : []);
    if (reqIds.length === 0) errors.push(`访客 ${v.id} 缺少 requestIds`);
    for (const rid of reqIds) {
      if (!recipeIds.has(rid)) errors.push(`访客 ${v.id} 的愿望配方 ${rid} 不存在`);
    }
    if (!v.emoji && !v.avatar) errors.push(`访客 ${v.id} 缺少 emoji/avatar`);
  }

  // 每个配方都应至少出现在一位访客的愿望里，避免"永远抽不到"
  const usedRecipes = new Set();
  for (const v of VISITORS) {
    for (const rid of (v.requestIds || (v.requestId ? [v.requestId] : []))) usedRecipes.add(rid);
  }
  for (const r of RECIPES) {
    if (!usedRecipes.has(r.id)) errors.push(`配方 ${r.id} 未被任何访客使用`);
  }
  ids.clear();
  for (const it of ITEMS) {
    if (ids.has(it.id)) errors.push(`道具 ID 重复: ${it.id}`);
    ids.add(it.id);
    if (!it.emoji && !it.icon) errors.push(`道具 ${it.id} 缺少 emoji/icon`);
  }
  ids.clear();
  for (const r of RECIPES) {
    if (ids.has(r.id)) errors.push(`配方 ID 重复: ${r.id}`);
    ids.add(r.id);
    for (const ing of r.ingredients) {
      if (!itemIds.has(ing)) errors.push(`配方 ${r.id} 引用了不存在的道具 ID ${ing}`);
    }
  }

  if (errors.length > 0) {
    console.error('[main.js] 数据校验失败：');
    errors.forEach(e => console.error('  ✗', e));
    throw new Error('数据校验失败，见控制台');
  } else {
    console.log(`[main.js] 数据校验通过 ✓ (${VISITORS.length} 访客 / ${ITEMS.length} 道具 / ${RECIPES.length} 配方)`);
  }
}

try { validateData(); }
catch (err) {
  // 数据错误直接抛，阻断启动（开发期安全）
  document.body.innerHTML = `<div style="padding:24px;color:#F49E9E;font-family:monospace">${err.message}</div>`;
  throw err;
}

// ---- 启动 ----
const app = document.getElementById('app');
const engine = new GameEngine();

// 音效 + 反馈桥接（统一转事件 → 音频 / Toast / 动效）
const sound = new SoundManager();
engine.sound = sound;          // 让 UI 层（音效开关）能直接控制
const feedback = new FeedbackBridge(engine, sound);

// 全局点击音效：按钮 / 道具卡 / 音效开关（音效关闭时 SoundManager 会自动静默）
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, .item-card, .sound-toggle')) {
    sound.play('click', { volume: 0.5 });
  }
}, { passive: true });

// UI 实例管理
let currentUI = null;
let currentSubUI = null;

function mountHome() {
  disposeAll();
  currentUI = new HomeUI(app, engine);
  currentUI.mount();
}

function mountGame() {
  disposeAll();
  currentUI = new GameUI(app, engine);
  currentUI.mount();
  // GameUI 创建了 .page 容器，里面挂 Visitor + Package
  const pageEl = currentUI.el;
  currentSubUI = {
    visitor: new VisitorUI(app, engine),
    package: new PackageUI(app, engine),
  };
  currentSubUI.visitor.mount(pageEl);
  currentSubUI.package.mount(pageEl);
  maybeShowTutorial();
}

/** 首次进入游戏时的 3 步引导（只出现一次） */
function maybeShowTutorial() {
  const p = engine.state.persistent || {};
  if (p.tutorialSeen) return;
  p.tutorialSeen = true;
  engine.storage.save(p);
  const steps = [
    '① 轻触道具，自动放进包裹槽',
    '② 集齐 3 件后点「提交包裹」',
    '③ 连续答对累积连击，分数更高',
  ];
  steps.forEach((text, i) => {
    setTimeout(() => Toast.show(text, 'info', { duration: 2000 }), 700 + i * 1700);
  });
}

function mountResult(data) {
  disposeAll();
  currentUI = new ResultUI(app, engine);
  currentUI.mount(data);      // 直接把结算数据传进去，避免"订阅晚于派发"导致空白
}

function mountCollection() {
  disposeAll();
  currentUI = new CollectionUI(app, engine);
  currentUI.mount();
}

function disposeAll() {
  if (currentSubUI) {
    Object.values(currentSubUI).forEach(u => u.dispose && u.dispose());
    currentSubUI = null;
  }
  if (currentUI) { currentUI.dispose(); currentUI = null; }
}

// ---- 事件路由 ----
engine.emitter.on(EVENTS.GAME_STARTED,      () => mountGame());
engine.emitter.on(EVENTS.GAME_FINISHED,     (data) => mountResult(data));
engine.emitter.on('UI:go_home', () => {
  engine.abort();             // 中止本局（停表 / 清状态），防止后台切回触发结算
  mountHome();
});
engine.emitter.on('UI:go_collection', () => {
  engine.abort();
  mountCollection();
});

// ---- 平台生命周期 ----
PlatformAdapter.onBackground(() => {
  if (engine.getPhase() === 'PLAYING') engine.pause();
  feedback.onBackground();
});
PlatformAdapter.onForeground(() => {
  if (engine.getPhase() === 'GAME_PAUSED') engine.resume();
  feedback.onForeground();
});

// ---- 首次渲染 ----
mountHome();

// 暴露到 window，方便浏览器控制台调试
window.__game = engine;
window.__sound = sound;
console.log('[main.js] ☁️ 云朵邮局 已启动');
