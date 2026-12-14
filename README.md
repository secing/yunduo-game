# 云朵邮局 · Cloud Post Office

> 今天给谁寄一份好心情？

一个治愈系轻养成、轻策略互动小游戏，面向 [抖音互动空间](https://bytedance.larkoffice.com/wiki/IoDqwLUjeiLyEYkX5z3cKBAyncc) 开发。
玩家经营一家建在云朵上的邮局，小动物和云朵居民带着愿望来访，玩家根据愿望选择材料、组合包裹、完成委托，赚取邮票、金币，并逐步解锁角色图鉴。

[![TRAE × 抖音互动空间](https://img.shields.io/badge/TRAE-%E6%8A%96%E9%9F%B3%E4%BA%92%E5%8A%A8%E7%A9%BA%E9%97%B4-F97316)](https://forum.trae.cn/t/topic/611218)
![HTML5](https://img.shields.io/badge/HTML5-%23E34F26.svg?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-%231572B6.svg?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JS-ES6%2B-F7DF1E?logo=javascript&logoColor=black)

---

## 目录

- [核心玩法](#核心玩法)
- [核心循环](#核心循环)
- [MVP 范围](#mvp-范围)
- [技术架构](#技术架构)
- [目录结构](#目录结构)
- [快速启动](#快速启动)
- [开发指南](#开发指南)
- [配置说明](#配置说明)
- [开发阶段规划](#开发阶段规划)
- [兼容性与降级](#兼容性与降级)
- [参与 TRAE 活动](#参与-trae-活动)
- [许可证](#许可证)

---

## 核心玩法

玩家在 **60 秒限时内** 尽可能多地完成委托：

1. **访客到访** — 6 种小动物居民随机来到云朵邮局，带着各自的愿望。
2. **选择材料** — 下方展示 12 种道具（鲜花、蜂蜜、信纸、星星……），支持 **拖动** 或 **点击选择** 两种操作。
3. **组合包裹** — 把道具拖到 **三个槽位** 的包裹制作台上，按配方组合。
4. **提交匹配** — 配方正确 → 成功反馈、得分、连击；配方错误 → 温和提示，不惩罚。
5. **结算奖励** — 获得邮票、金币、解锁新角色（本地图鉴）。

**支持平台：** 手机竖屏优先，桌面浏览器也能玩。MVP 阶段无后端、无账号系统、核心玩法不依赖网络。

---

## 核心循环

```text
居民到访
   ↓
展示角色与愿望
   ↓
选择或拖动材料
   ↓
将材料放入三个包裹槽位
   ↓
提交包裹并检查配方
   ↓
成功或友好失败反馈
   ↓
发放分数与奖励
   ↓
下一位居民
   ↓
时间结束后结算
```

---

## MVP 范围

**必须实现（P0）：**

- 首页与开始入口
- 60 秒限时游戏
- 访客随机生成（6 个访客）
- 访客愿望展示
- 道具展示、选择、拖动（12 种道具）
- 三槽位包裹制作台
- 配方匹配（12 个配方）
- 委托完成反馈动画
- 得分与连击
- 游戏结束与结算页
- 本地进度保存（LocalStorage）
- 音效开关
- 手机触摸 + 桌面鼠标操作

**建议实现（P1）：**

- 角色图鉴页
- 3 种特殊事件
- 稀有 / 特殊访客加成

**不开发：**

- 独立后端 / 账号 / 云同步 / 实时联机 / 付费抽奖

---

## 技术架构

原生 Web 技术栈：**HTML5 + CSS3 + 原生 JavaScript (ES6+)**。
不引入 Vue / React 等框架，保持轻量和可控。

### 总体分层

```text
┌─────────────────────────────────────┐
│               UI 层                  │
│ HomeUI / GameUI / ResultUI / 图鉴 UI │
├─────────────────────────────────────┤
│              游戏模块层              │
│ Visitor / Item / Recipe / Score      │
│ Package / Reward / Collection        │
├─────────────────────────────────────┤
│               核心层                 │
│ GameEngine / GameState / Timer       │
│ EventManager / StorageManager        │
├─────────────────────────────────────┤
│               数据层                 │
│ visitors / items / recipes / events  │
├─────────────────────────────────────┤
│              平台适配层              │
│ PlatformAdapter                      │
└─────────────────────────────────────┘
```

依赖方向：**UI → 游戏模块 → 核心层 → 数据层；平台适配层横向注入能力**。

### 关键约束

- 核心逻辑 **不依赖** 平台专有 API
- 所有平台能力通过 `PlatformAdapter` 统一调用
- 新增内容优先通过 **数据配置** 完成（新增访客 / 道具 / 配方不改核心引擎）
- 计时器按 **时间戳** 计算剩余时间，不依赖固定间隔累减
- 事件监听支持取消注册，防止重复回调
- 尊重 `prefers-reduced-motion` 系统设置

### 颜色规范

| 名称 | 值 | |
|---|---|---|
| Primary 天蓝 | `#91C9F7` | 主按钮、标题强调 |
| Secondary 粉紫 | `#F7CDE5` | 次按钮、连击 |
| Background 奶油 | `#FFF7EF` | 页面背景 |
| Accent 奶油黄 | `#FFD98A` | 分数、奖励 |
| Text 深紫灰 | `#554C64` | 正文 |
| Success 薄荷 | `#A7DDBB` | 成功反馈 |
| Danger 珊瑚 | `#F49E9E` | 错误、紧急 |

---

## 目录结构

```text
yunduo-game/
├── index.html                  # HTML 入口
├── README.md                   # 中文文档（你正在看的）
├── README.en.md                # English documentation
├── docs/
│   └── ARCHITECTURE_CN.md      # 完整工程架构设计文档
├── assets/
│   ├── images/
│   │   ├── backgrounds/        # 背景（云朵、邮局、场景）
│   │   ├── characters/         # 访客角色头像
│   │   ├── items/              # 道具图标
│   │   ├── decorations/        # 邮局装饰
│   │   └── effects/            # 特效帧（粒子、封装动画）
│   ├── audio/
│   │   ├── bgm.mp3             # 背景音乐
│   │   ├── click.mp3           # 点击
│   │   ├── success.mp3         # 配方成功
│   │   └── reward.mp3          # 奖励发放
│   └── fonts/
├── css/
│   ├── reset.css               # 极简重置
│   ├── common.css              # 通用样式 + CSS 变量
│   ├── layout.css              # 页面骨架布局
│   ├── animation.css           # 关键帧动画
│   └── game.css                # 首页 / 游戏 / 结算 / 图鉴 专属样式
└── js/
    ├── main.js                 # 启动入口，实例化 GameEngine
    ├── config.js               # 集中游戏参数与主题色
    ├── core/
    │   ├── GameEngine.js       # 主引擎：状态机、协调所有模块
    │   ├── GameState.js        # 状态容器 + 变更方法
    │   ├── EventManager.js     # 模块间事件总线（可取消注册）
    │   ├── TimerManager.js     # 倒计时（时间戳驱动，精确）
    │   └── StorageManager.js   # LocalStorage 统一读写
    ├── modules/
    │   ├── VisitorManager.js   # 访客生成、随机、去重
    │   ├── ItemManager.js      # 道具数据 / 分类
    │   ├── RecipeManager.js    # 配方匹配（按道具 ID + 无序比较）
    │   ├── PackageManager.js   # 三槽位包裹制作台
    │   ├── ScoreManager.js     # 得分 + 连击计算
    │   ├── RewardManager.js    # 邮票 / 金币奖励
    │   └── CollectionManager.js# 角色图鉴解锁状态
    ├── ui/
    │   ├── HomeUI.js
    │   ├── GameUI.js
    │   ├── VisitorUI.js
    │   ├── PackageUI.js
    │   ├── ResultUI.js
    │   └── CollectionUI.js
    ├── data/
    │   ├── visitors.js         # 6 个访客角色数据
    │   ├── items.js            # 12 种道具数据
    │   ├── recipes.js          # 12 个配方数据
    │   ├── events.js           # 特殊事件数据（P1）
    │   └── rewards.js          # 奖励配置
    └── platform/
        └── PlatformAdapter.js  # 平台能力隔离与降级
```

> 说明：`assets/images/*`、`assets/audio/*` 下当前只有 `.gitkeep` 占位，正式素材会在「美术和动画」阶段补充。

---

## 快速启动

项目 **无构建工具**、**无 Node 依赖**。任何一种本地静态服务器即可运行：

```bash
# 方式 1：Python
python -m http.server 8080

# 方式 2：Node (需要先装 live-server)
npx live-server --port=8080

# 方式 3：VS Code Live Server 插件
# 右键 index.html → "Open with Live Server"
```

打开浏览器访问 `http://localhost:8080/index.html` 即可。

> ⚠️ 直接 `file://` 打开也行，但部分浏览器会拦截 ES Module 的 `import`，推荐用静态服务器。

---

## 开发指南

### 添加一个新访客

编辑 `js/data/visitors.js`：

```javascript
{
  id: 'visitor_007',
  name: '云鲸宝宝',
  avatar: 'character_whale.png',
  personality: 'curious',
  requestId: 'recipe_013',          // 必须关联有效配方
  dialogue: '我想寄一包甜甜的棉花糖！',
  rarity: 'common'                  // common | rare | special
}
```

无需改任何核心代码，刷新即可生效。

### 添加一个新道具

编辑 `js/data/items.js`：

```javascript
{
  id: 'item_marshmallow',
  name: '棉花糖',
  icon: 'item_marshmallow.png',
  category: 'food',                 // flower | food | stationery | nature | decor
  rarity: 'common'
}
```

### 添加一个新配方

编辑 `js/data/recipes.js`：

```javascript
{
  id: 'recipe_013',
  name: '甜甜的棉花糖',
  ingredients: ['item_marshmallow', 'item_honey', 'item_star'],
  reward: 100,                       // 基础分
  successText: '云鲸宝宝抱着棉花糖笑了！',
  orderMatters: false,               // 道具是否按顺序摆放（默认 false）
  allowRepeat: false
}
```

`RecipeManager` 会在启动时校验配方引用的道具 ID 都存在。

### 修改游戏参数

编辑 `js/config.js` 的 `GAME_CONFIG` 常量：

| 参数 | 位置 | 说明 |
|---|---|---|
| `duration` | `config.js` | 单局时长（秒） |
| `slotCount` | `config.js` | 槽位数（目前固定 3） |
| `score.normal` | `config.js` | 普通委托基础分 |
| `reward.baseStamps` | `config.js` | 每次完成邮票数 |
| `visitor.specialRate` | `config.js` | 特殊访客出现概率 |

### 数据校验

启动时 `main.js` 会依次执行：

1. 检查所有 data 文件中的 ID 是否重复
2. 检查访客引用的 `requestId`（配方）是否存在
3. 检查配方中的 `ingredients` 道具 ID 是否都存在
4. 检查图片资源路径是否为空

发现错误会在控制台输出 **明确的错误信息**，开发环境下阻止启动。

---

## 开发阶段规划

| 阶段 | 内容 | 验收 |
|---|---|---|
| **1. 项目初始化** | 目录、HTML/CSS 骨架、响应式 | 本地浏览器正常打开 |
| **2. 核心玩法** | 状态机、访客、道具、配方、槽位、拖动、倒计时 | 能完整玩一局 |
| **3. 奖励系统** | 得分、连击、邮票金币、结算、本地存储 | 分数正确、重开状态干净 |
| **4. 美术和动画** | 角色、背景、图标、动画、音效 | 动画不阻断交互 |
| **5. 测试与平台适配** | 手机触摸 / 桌面鼠标 / 后台计时 / 异常输入 | 18 项 P0 测试全部通过 |
| **6. 发布准备** | 活动环境验证、演示视频、投稿 | 通过抖音互动空间审核 |

详细设计参见 [docs/ARCHITECTURE_CN.md](docs/ARCHITECTURE_CN.md)。

---

## 兼容性与降级

| 能力 | 降级策略 |
|---|---|
| LocalStorage 不可用 | 使用内存存储，提示用户"进度本次有效" |
| Canvas 不支持 | 粒子特效跳过，核心玩法正常 |
| 触摸设备 | 优先 Pointer Events；兜底点击选择模式 |
| 平台分享 API 不可用 | `PlatformAdapter.share()` 返回 `not_supported`，UI 隐藏分享按钮 |
| 图片 / 音效加载失败 | 占位 SVG / 静音播放，控制台记录错误 |
| `prefers-reduced-motion` | 自动降低所有动画时长至 ~0 |

---

## 参与 TRAE 活动

本项目是 [TRAE × 抖音互动空间有奖征集](https://forum.trae.cn/t/topic/611218) 的参赛作品。

- 活动时间：2026-12-10 ~ 2026-12-22
- 投稿板块：TRAE 社区「案例与作品」
- 话题标签：`TRAE玩转互动空间`

发布目标：

1. 完成作品并通过抖音互动空间审核
2. 在社区发帖展示玩法、录屏和 TRAE 开发过程
3. 发布带话题的抖音视频，挂载互动空间锚点

---

## 许可证

MIT License —— 代码开源。**美术素材、角色设计、音乐与文案为原创或合法授权，使用时需遵守各自许可。**
