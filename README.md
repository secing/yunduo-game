# 云朵邮局 · Cloud Post Office

> 今天给谁寄一份好心情？

一个治愈系轻养成、轻策略互动小游戏，面向 [抖音互动空间](https://bytedance.larkoffice.com/wiki/IoDqwLUjeiLyEYkX5z3cKBAyncc) 开发。
玩家经营一家建在云朵上的邮局，小动物和云朵居民带着愿望来访，玩家根据愿望选择材料、组合包裹、完成委托，赚取邮票、金币，并逐步解锁角色图鉴。

![HTML5](https://img.shields.io/badge/HTML5-%23E34F26.svg?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-%231572B6.svg?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JS-ES6%2B-F7DF1E?logo=javascript&logoColor=black)

---

## 目录

- [项目状态](#项目状态)
- [核心玩法](#核心玩法)
- [核心循环](#核心循环)
- [玩法数值](#玩法数值)
- [功能清单](#功能清单)
- [技术架构](#技术架构)
- [目录结构](#目录结构)
- [快速启动](#快速启动)
- [测试与验证](#测试与验证)
- [开发指南](#开发指南)
- [配置说明](#配置说明)
- [开发阶段规划](#开发阶段规划)
- [兼容性与降级](#兼容性与降级)
- [许可证](#许可证)

---

## 项目状态

**当前版本：v0.4 —— 核心玩法、美术素材、特殊事件、平台适配、自动化测试全部完成。**

| 模块                           | 状态    | 说明                              |
| ---------------------------- | ----- | ------------------------------- |
| 核心玩法（访客 / 道具 / 配方 / 槽位 / 提交） | ✅ 已完成 | 60 秒一局，完整可玩                     |
| 得分 / 连击 / 邮票 / 金币 / 结算       | ✅ 已完成 | 数值见下文                           |
| 角色图鉴与解锁                      | ✅ 已完成 | 本地持久化                           |
| 本地存档                         | ✅ 已完成 | LocalStorage，不可用时自动降级内存         |
| 美术素材                         | ✅ 已完成 | 39 个手绘 SVG（6 角色 / 32 道具 / 1 场景） |
| 反馈动效                         | ✅ 已完成 | 放入脉冲、失败抖动、访客滑入、分数飘字、Toast       |
| 音效                           | ✅ 已完成 | Web Audio 实时合成（零素材依赖，开关即时生效）    |
| 特殊事件（P1）                     | ✅ 已完成 | 双倍时刻 / 云朵时钟 / 火力全开              |
| 抖音互动空间适配                     | ✅ 已完成 | 分享 / 震动 / 全屏 / 生命周期，全部带 Web 兜底  |
| 自动化测试                        | ✅ 已完成 | E2E 16 项断言全绿，0 控制台错误            |

**不包含：** 独立后端、账号系统、云同步、实时联机、付费抽奖。

---

## 核心玩法

玩家在 **60 秒限时内** 尽可能多地完成委托：

1. **访客到访** — 6 位小动物居民随机来到云朵邮局，带着各自的愿望与提示。
2. **选择材料** — 下方道具栏展示 8 种道具（共 32 种），支持 **轻触自动放入** 与 **拖拽到指定槽位** 两种操作。
3. **组合包裹** — 把 3 件道具放进包裹制作台。
4. **提交匹配** — 配方正确 → 成功反馈、得分、连击 +1；配方错误 → 温和提示 + 槽位抖动，连击归零但不扣分。
5. **结算奖励** — 获得邮票、金币，并有机会解锁新角色（图鉴）。

> 道具栏会**保证包含当前访客所需配方的全部材料**，委托永远可完成；同时允许提交其他有效配方（盲玩也能得分）。

**支持平台：** 手机竖屏优先，桌面浏览器同样可玩。无后端、无账号，核心玩法不依赖网络。

---

## 核心循环

```text
居民到访
   ↓
展示角色与愿望
   ↓
轻触或拖动材料
   ↓
放入三个包裹槽位
   ↓
提交包裹并检查配方
   ↓
成功 / 友好失败反馈
   ↓
发放分数、连击、邮票、金币
   ↓
（概率触发特殊事件 / 图鉴解锁）
   ↓
下一位居民
   ↓
时间结束 → 结算页 → 再玩一次
```

---

## 玩法数值

### 得分

| 项目     | 数值                                     |
| ------ | -------------------------------------- |
| 配方基础分  | 100（星空宝箱 / 海洋愿望 200）                   |
| 稀有访客加成 | +100                                   |
| 特殊访客加成 | +200                                   |
| 连击加成   | 每级 +20（第 1 次 +0，第 2 次 +20，第 3 次 +40 …） |

最终得分 = (配方分 + 稀有度加成 + 连击加成) × 特殊事件倍率

### 奖励

| 项目  | 数值                                 |
| --- | ---------------------------------- |
| 邮票  | 1 枚（稀有 +1，特殊 +2）                   |
| 金币  | 10 + 5 × (连击等级 − 1)（稀有 +20，特殊 +30） |

### 特殊事件（P1）

每次委托成功后按概率随机触发（同时只生效一个）：

| 事件   | 概率  | 效果        | 持续  |
| ---- | --- | --------- | --- |
| 双倍时刻 | 8%  | 分数 ×2     | 5 秒 |
| 云朵时钟 | 5%  | 剩余时间 +5 秒 | 立即  |
| 火力全开 | 10% | 连击加成 ×1.5 | 8 秒 |

### 图鉴解锁

完成 ≥ 3 个委托后，每次成功有 **40%** 概率解锁一位尚未获得的访客。

### 称号（按结算分数）

| 分数    | 称号     |
| ----- | ------ |
| 0+    | 邮递员新人  |
| 100+  | 云朵邮递员  |
| 500+  | 温暖小天使  |
| 1000+ | 星星收藏家  |
| 2000+ | 邮局经营大师 |

---

## 功能清单

**P0（全部完成）**

- ✅ 首页与开始入口、最佳分数显示
- ✅ 60 秒限时游戏
- ✅ 访客随机生成（6 位，稀有度加权，避免连续重复）
- ✅ 访客愿望 / 对白 / 材料提示展示
- ✅ 32 种道具，8 格道具栏（保证含所需材料）
- ✅ 三槽位包裹制作台
- ✅ 配方匹配（24 个配方，默认无序匹配）
- ✅ 轻触放置 / 拖拽入槽 / 点击槽位取回
- ✅ 完成 / 失败反馈动效与音效
- ✅ 得分与连击
- ✅ 结算页（称号、统计、再玩一次、返回首页）
- ✅ 本地进度保存
- ✅ 音效开关
- ✅ 手机触摸 + 桌面鼠标操作

**P1（全部完成）**

- ✅ 角色图鉴页（未解锁显示占位）
- ✅ 3 种特殊事件
- ✅ 稀有 / 特殊访客加成
- ✅ 抖音分享 / 震动 / 全屏 / 生命周期适配

---

## 技术架构

原生 Web 技术栈：**HTML5 + CSS3 + 原生 JavaScript (ES6+)**。
不引入 Vue / React 等框架，保持轻量和可控；无构建步骤。

### 总体分层

```text
┌──────────────────────────────────────────┐
│                 UI 层                     │
│ HomeUI / GameUI / VisitorUI / PackageUI  │
│ ResultUI / CollectionUI / Toast / Icons  │
│ FeedbackBridge（事件 → 动效/音效/提示）   │
├──────────────────────────────────────────┤
│               游戏模块层                  │
│ Visitor / Item / Recipe / Package / Score │
│ Reward / Collection / GameEvent / Sound   │
├──────────────────────────────────────────┤
│                核心层                     │
│ GameEngine / GameState / TimerManager     │
│ EventManager / StorageManager             │
├──────────────────────────────────────────┤
│                数据层                     │
│ visitors / items / recipes / events       │
├──────────────────────────────────────────┤
│               平台适配层                  │
│ PlatformAdapter（抖音 tt.* + Web 兜底）   │
└──────────────────────────────────────────┘
```

依赖方向：**UI → 游戏模块 → 核心层 → 数据层；平台适配层横向注入能力**。

### 关键设计

- 核心逻辑 **不依赖** 平台专有 API，全部经 `PlatformAdapter`
- 新增内容优先通过 **数据配置**（不改引擎）
- 倒计时按 **绝对时间戳** 计算，切后台/节流不影响精度
- 计时器只在**秒数变化**时广播，避免重复触发提示音
- 事件总线支持取消订阅，UI 卸载时统一 `dispose()`
- 所有 `<img>` 不使用空 `src`，失败时降级为 emoji/SVG 占位
- 尊重 `prefers-reduced-motion`
- 音效使用 **Web Audio 实时合成**（无需音频文件）

### 颜色规范

| 名称            | 值         | 用途       |
| ------------- | --------- | -------- |
| Primary 天蓝    | `#91C9F7` | 主按钮、标题强调 |
| Secondary 粉紫  | `#F7CDE5` | 次按钮、连击   |
| Background 奶油 | `#FFF7EF` | 页面背景     |
| Accent 奶油黄    | `#FFD98A` | 分数、奖励    |
| Text 深紫灰      | `#554C64` | 正文       |
| Success 薄荷    | `#A7DDBB` | 成功反馈     |
| Danger 珊瑚     | `#F49E9E` | 错误、紧急    |

---

## 目录结构

```text
yunduo-game/
├── index.html                  # HTML 入口（含 no-cache meta + 资源版本号）
├── server.mjs                  # Node 静态服务器（no-cache 响应头，推荐）
├── start.bat                   # Windows 一键启动（纯 ASCII，端口 9080）
├── package.json                # type:module + playwright（仅测试用）
├── README.md                   # 中文文档（你正在看的）
├── README.en.md                # English documentation
├── docs/
│   └── ARCHITECTURE_CN.md      # 完整工程架构设计文档
├── assets/
│   ├── images/
│   │   ├── backgrounds/
│   │   │   └── bg_cloud_post.svg      # 首页云朵邮局场景
│   │   ├── characters/                # 6 个角色头像（SVG，128×128）
│   │   │   ├── character_rabbit.svg
│   │   │   ├── character_bear.svg
│   │   │   ├── character_star.svg
│   │   │   ├── character_cloud.svg
│   │   │   ├── character_whale.svg
│   │   │   └── character_firefly.svg
│   │   ├── items/                     # 32 个道具图标（SVG，64×64）
│   │   ├── decorations/
│   │   └── effects/
│   ├── audio/                         # 预留（当前音效由 Web Audio 合成）
│   └── fonts/
├── css/
│   ├── reset.css               # 极简重置
│   ├── common.css              # 通用样式 + CSS 变量
│   ├── layout.css              # 页面骨架布局
│   ├── animation.css           # 关键帧动画
│   └── game.css                # 首页 / 游戏 / 结算 / 图鉴 专属样式
└── js/
    ├── main.js                 # 启动入口：数据校验 + 路由 + 生命周期
    ├── config.js               # 集中游戏参数与主题色
    ├── core/
    │   ├── GameEngine.js       # 主引擎：状态机、流程协调、abort 中止
    │   ├── GameState.js        # 状态容器 + 变更方法
    │   ├── EventManager.js     # 模块间事件总线（可取消注册）
    │   ├── TimerManager.js     # 倒计时（时间戳驱动，按秒去重广播）
    │   └── StorageManager.js   # LocalStorage 统一读写 + 内存降级
    ├── modules/
    │   ├── VisitorManager.js   # 访客生成、稀有度加权、去重
    │   ├── ItemManager.js      # 道具数据 + 必含材料抽样
    │   ├── RecipeManager.js    # 配方匹配（排序键，无序比较）
    │   ├── PackageManager.js   # 三槽位包裹制作台
    │   ├── ScoreManager.js     # 得分 + 连击 + 事件倍率
    │   ├── RewardManager.js    # 邮票 / 金币奖励
    │   ├── CollectionManager.js# 角色图鉴解锁
    │   ├── GameEventManager.js # P1 特殊事件（触发 / 过期 / 清理）
    │   └── SoundManager.js     # Web Audio 合成音效 + 开关
    ├── ui/
    │   ├── BaseUI.js           # UI 基类（DOM 生命周期 + 事件登记）
    │   ├── HomeUI.js
    │   ├── GameUI.js           # 顶栏：计时 / 分数 / 连击
    │   ├── VisitorUI.js
    │   ├── PackageUI.js        # 槽位 + 道具栏 + 轻触/拖拽
    │   ├── ResultUI.js
    │   ├── CollectionUI.js
    │   ├── Toast.js            # 轻提示 / 分数飘字
    │   ├── FeedbackBridge.js   # 事件 → 音效 / Toast 统一桥接
    │   └── Icons.js            # 内联线性图标集（替代 emoji）
    ├── data/
    │   ├── visitors.js         # 6 个访客角色数据
    │   ├── items.js            # 32 种道具数据
    │   ├── recipes.js          # 24 个配方数据
    │   ├── events.js           # 特殊事件配置
    │   └── rewards.js          # 奖励配置
    └── platform/
        └── PlatformAdapter.js  # 平台能力隔离与降级
```

---

## 快速启动

项目 **无构建工具**，ES Module 直接运行。任选一种：

```bash
# 方式 1（推荐）：Node 静态服务器，自带 no-cache，避免改动后浏览器拿旧缓存
node server.mjs 9080

# 方式 2：Python
python -m http.server 8080
```

Windows 下可直接双击 **`start.bat`**（自动清理端口占用并启动 9080，纯 ASCII 无乱码）。

打开浏览器访问：

- 本机：`http://127.0.0.1:9080/index.html`
- 局域网设备：`http://<本机内网IP>:9080/index.html`

> ⚠️ 直接 `file://` 打开会因浏览器策略拦截 ES Module `import`，必须用静态服务器。
> 若页面看起来是旧版本，请 `Ctrl + F5` 强制刷新。

---

## 测试与验证

需要 Node 18+ 与 `npm install`（安装 playwright）。测试脚本为本地开发脚本（未入库）：

```bash
node test_smoke.mjs     # 数据完整性 + 事件总线 + 配方匹配 + 槽位（15 项）
node test_e2e.mjs       # 端到端：首页→游戏→提交→倒计时→结算（16 项）
node test_debug.mjs     # 资源加载 + 三条交互路径 + 破图检查
```

当前基线：

| 检查项                            | 结果      |
| ------------------------------ | ------- |
| JS 语法（`node --check`）          | 0 失败    |
| 冒烟测试                           | 15 / 15 |
| E2E（headless Chromium 390×844） | 16 / 16 |
| 轻触放入 / 拖拽入槽 / 点击取回             | 全部通过    |
| 图片破图 / 资源 404 / 控制台错误          | 0       |

---

## 开发指南

### 添加一个新访客

编辑 `js/data/visitors.js`：

```javascript
{
  id: 'visitor_007',
  name: '小鹿信使',
  emoji: '🦌',                       // 图片加载失败时的兜底
  avatar: 'character_deer.svg',      // 放到 assets/images/characters/
  personality: 'shy',
  rarity: 'common',                  // common | rare | special
  requestId: 'recipe_025',           // 必须关联有效配方
  dialogue: '可以帮我寄一封告白信吗……',
  hint: '玫瑰 + 信纸 + 邮票，就是心动的感觉。'
}
```

无需改核心代码，刷新即可生效。

### 添加一个新道具

编辑 `js/data/items.js`：

```javascript
{
  id: 'item_marshmallow',
  name: '棉花糖',
  emoji: '🍡',
  icon: 'item_marshmallow.svg',      // 放到 assets/images/items/
  category: 'food',                  // flower | food | stationery | nature | decor
  rarity: 'common'
}
```

### 添加一个新配方

编辑 `js/data/recipes.js`：

```javascript
{
  id: 'recipe_025',
  name: '甜甜的棉花糖',
  ingredients: ['item_marshmallow', 'item_honey', 'item_star'],
  reward: 100,                       // 基础分
  successText: '小鹿抱着棉花糖笑了！',
  orderMatters: false,               // 是否要求按顺序摆放
  allowRepeat: false
}
```

`RecipeManager` 启动时会校验配方材料数量与槽位数一致、引用的道具都存在。

### 修改游戏参数

编辑 `js/config.js` 的 `GAME_CONFIG`：

| 参数                                 | 说明        |
| ---------------------------------- | --------- |
| `duration`                         | 单局时长（秒）   |
| `slotCount`                        | 槽位数（当前 3） |
| `score.normal`                     | 普通委托基础分   |
| `score.comboBonusPerStep`          | 每级连击加成分   |
| `reward.baseStamps` / `baseCoins`  | 基础奖励      |
| `visitor.specialRate` / `rareRate` | 稀有度出现概率   |

### 启动时数据校验

`main.js` 在启动阶段会检查：

1. 所有 data 文件 ID 是否重复
2. 访客 `requestId` 是否指向真实配方
3. 配方 `ingredients` 是否都指向真实道具
4. 访客 / 道具是否至少有 `emoji` 或图片

发现错误会在控制台输出明确信息并阻止启动。

---

## 开发阶段规划

| 阶段             | 内容                              | 状态    |
| -------------- | ------------------------------- | ----- |
| **1. 项目初始化**   | 目录、HTML/CSS 骨架、响应式              | ✅ 已完成 |
| **2. 核心玩法**    | 状态机、访客、道具、配方、槽位、拖拽、倒计时          | ✅ 已完成 |
| **3. 奖励系统**    | 得分、连击、邮票金币、结算、本地存储              | ✅ 已完成 |
| **4. 美术和动画**   | 角色、背景、图标、动画、音效                  | ✅ 已完成 |
| **5. 测试与平台适配** | 手机触摸 / 桌面鼠标 / 后台计时 / 抖音 tt.* 适配 | ✅ 已完成 |
| **6. 发布准备**    | 活动环境验证、演示视频、投稿                  | ⏳ 待开始 |

---

## 兼容性与降级

| 能力                       | 降级策略                                   |
| ------------------------ | -------------------------------------- |
| LocalStorage 不可用         | 内存存档，本次会话内有效                           |
| 图片加载失败                   | emoji / 内联 SVG 占位，不出现破图                |
| 音效（Web Audio）不可用         | 静默跳过，不影响玩法                             |
| 抖音 API 缺失                | Web Share / Vibration API 兜底，均不可用则隐藏能力 |
| 触摸设备                     | Pointer Events 统一处理；轻触与拖拽自动区分          |
| 切后台                      | 自动暂停倒计时，回前台恢复（时间戳校准）                   |
| `prefers-reduced-motion` | 所有动画时长降至 ~0                            |
| 浏览器缓存旧资源                 | Node 服务器 no-cache + 资源版本号 `?v=`        |

---

## 许可证

MIT License —— 代码开源。**美术素材、角色设计、音乐与文案为原创或合法授权，使用时需遵守各自许可。**
