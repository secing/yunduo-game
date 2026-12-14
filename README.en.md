# Cloud Post Office · 云朵邮局

> **What kind of mood would you like to mail today?**

A cozy, light-养成 (collection) interactive game built for [Douyin Interactive Spaces](https://bytedance.larkoffice.com/wiki/IoDqwLUjeiLyEYkX5z3cKBAyncc) — a new content format where users **play**, not just watch. The game is HTML-based, instant-play inside Douyin, and needs no download.

[![TRAE × Douyin Interactive Space](https://img.shields.io/badge/TRAE-Douyin%20Interactive-F97316)](https://forum.trae.cn/t/topic/611218)
![HTML5](https://img.shields.io/badge/HTML5-%23E34F26.svg?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-%231572B6.svg?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JS-ES6%2B-F7DF1E?logo=javascript&logoColor=black)

---

## Table of Contents

- [Core Gameplay](#core-gameplay)
- [Core Loop](#core-loop)
- [MVP Scope](#mvp-scope)
- [Tech Architecture](#tech-architecture)
- [Directory Layout](#directory-layout)
- [Quick Start](#quick-start)
- [Developer Guide](#developer-guide)
- [Configuration](#configuration)
- [Development Phases](#development-phases)
- [Compatibility & Fallbacks](#compatibility--fallbacks)
- [TRAE Campaign](#trae-campaign)
- [License](#license)

---

## Core Gameplay

Players run a post office floating on clouds. Animal villagers arrive with wishes. Players **combine three items into a package** and submit it to match the correct recipe. Everything must be finished within **60 seconds**.

1. Visitor arrives (6 animal characters, randomly picked).
2. Drag (or tap-select) items to fill **three package slots**.
3. Submit — matched recipe → success, score, combo; wrong recipe → gentle hint, no penalty.
4. Earn **stamps** and **coins**, unlock characters in the collection book.

**Target platform:** mobile portrait-first, works on desktop too. No backend, no account, no network required for core gameplay in MVP.

---

## Core Loop

```text
Visitor arrives
      ↓
Shows character + wish
      ↓
Pick / drag items
      ↓
Drop into 3 package slots
      ↓
Submit → recipe check
      ↓
Success or friendly-fail feedback
      ↓
Grant score + reward
      ↓
Next visitor
      ↓
Game ends → settlement
```

---

## MVP Scope

**Must-have (P0):**

- Home page with start entry
- 60-second timed game
- Random visitor generation (6 visitors)
- Visitor wish display
- Item grid, drag + click operations (12 items)
- Three-slot package bench
- Recipe matching (12 recipes, order-independent by default)
- Commission completion feedback animation
- Score + combo system
- Game-over result page
- Local progress save (LocalStorage)
- Sound toggle
- Mobile touch + desktop mouse input

**Nice-to-have (P1):** collection book, 3 special events, rare / special visitor bonuses.

**Out of scope:** backend, user accounts, cloud sync, real-time multiplayer, paid gacha.

---

## Tech Architecture

**Pure Web stack — HTML5 + CSS3 + vanilla JavaScript (ES6+).**
No Vue / React, no bundler, no Node backend. Keep it small and auditable.

### Layered Design

```text
┌─────────────────────────────────────┐
│               UI Layer               │
│ HomeUI / GameUI / ResultUI / BookUI │
├─────────────────────────────────────┤
│            Game Modules Layer        │
│ Visitor / Item / Recipe / Score      │
│ Package / Reward / Collection        │
├─────────────────────────────────────┤
│               Core Layer             │
│ GameEngine / GameState / Timer       │
│ EventManager / StorageManager        │
├─────────────────────────────────────┤
│               Data Layer             │
│ visitors / items / recipes / events  │
├─────────────────────────────────────┤
│           Platform Adapter Layer     │
│ PlatformAdapter                      │
└─────────────────────────────────────┘
```

Dependency direction: **UI → Modules → Core → Data**. PlatformAdapter injects environment capabilities sideways.

### Non-negotiables

- Core game logic **must not** depend on any platform-specific API
- All platform capabilities go through `PlatformAdapter`
- New content must be added via **data files**, never by editing the engine
- Timer uses **timestamp-delta**, never a naive decrement interval
- Event listeners are **cancellable** — no duplicate callbacks
- Respects `prefers-reduced-motion`

### Theme Colors

| Name | Value | Usage |
|---|---|---|
| Primary sky-blue | `#91C9F7` | Main button, title accent |
| Secondary mauve | `#F7CDE5` | Secondary button, combo |
| Background cream | `#FFF7EF` | Page background |
| Accent yellow | `#FFD98A` | Score, rewards |
| Text deep-purple-gray | `#554C64` | Body text |
| Success mint | `#A7DDBB` | Success feedback |
| Danger coral | `#F49E9E` | Error, urgent |

---

## Directory Layout

```text
yunduo-game/
├── index.html
├── README.md                   # Chinese
├── README.en.md                # This file
├── docs/
│   └── ARCHITECTURE_CN.md      # Full architecture doc (Chinese)
├── assets/
│   ├── images/
│   │   ├── backgrounds/
│   │   ├── characters/
│   │   ├── items/
│   │   ├── decorations/
│   │   └── effects/
│   ├── audio/
│   │   ├── bgm.mp3
│   │   ├── click.mp3
│   │   ├── success.mp3
│   │   └── reward.mp3
│   └── fonts/
├── css/
│   ├── reset.css
│   ├── common.css              # CSS variables + shared components
│   ├── layout.css
│   ├── animation.css
│   └── game.css                # Home / Game / Result / Book styles
└── js/
    ├── main.js
    ├── config.js                # Central game params + colors
    ├── core/
    │   ├── GameEngine.js       # State machine, module coordinator
    │   ├── GameState.js        # State container + mutators
    │   ├── EventManager.js     # Cancellable event bus
    │   ├── TimerManager.js     # Timestamp-driven countdown
    │   └── StorageManager.js   # LocalStorage wrapper
    ├── modules/
    │   ├── VisitorManager.js
    │   ├── ItemManager.js
    │   ├── RecipeManager.js    # Order-independent matching via sorted-ingredient key
    │   ├── PackageManager.js   # 3-slot bench
    │   ├── ScoreManager.js
    │   ├── RewardManager.js
    │   └── CollectionManager.js
    ├── ui/
    │   ├── HomeUI.js
    │   ├── GameUI.js
    │   ├── VisitorUI.js
    │   ├── PackageUI.js
    │   ├── ResultUI.js
    │   └── CollectionUI.js
    ├── data/
    │   ├── visitors.js
    │   ├── items.js
    │   ├── recipes.js
    │   ├── events.js           # P1
    │   └── rewards.js
    └── platform/
        └── PlatformAdapter.js
```

> Note: `assets/images/*` and `assets/audio/*` currently hold `.gitkeep` placeholders. Art assets land during Phase 4.

---

## Quick Start

**No bundler, no npm install required.** Any static server works:

```bash
# Python
python -m http.server 8080

# Node
npx live-server --port=8080

# VS Code
# Right-click index.html → "Open with Live Server"
```

Then open `http://localhost:8080/index.html`.

> ⚠️ Opening directly via `file://` may block ES `import` on some browsers. Use a static server.

---

## Developer Guide

### Add a new visitor

Edit `js/data/visitors.js`:

```javascript
{
  id: 'visitor_007',
  name: 'Baby Whale',
  avatar: 'character_whale.png',
  personality: 'curious',
  requestId: 'recipe_013',          // must point to a valid recipe
  dialogue: 'I want to mail a marshmallow gift!',
  rarity: 'common'                  // common | rare | special
}
```

No core code changes needed. Refresh to pick it up.

### Add a new item

Edit `js/data/items.js`:

```javascript
{
  id: 'item_marshmallow',
  name: 'Marshmallow',
  icon: 'item_marshmallow.png',
  category: 'food',                 // flower | food | stationery | nature | decor
  rarity: 'common'
}
```

### Add a new recipe

Edit `js/data/recipes.js`:

```javascript
{
  id: 'recipe_013',
  name: 'Marshmallow Gift',
  ingredients: ['item_marshmallow', 'item_honey', 'item_star'],
  reward: 100,
  successText: 'The baby whale beams with marshmallows!',
  orderMatters: false,
  allowRepeat: false
}
```

`RecipeManager` validates at startup that every ingredient ID exists.

### Tune game parameters

Edit `GAME_CONFIG` in `js/config.js`:

| Key | Default | Meaning |
|---|---|---|
| `duration` | `60` | Seconds per round |
| `slotCount` | `3` | Slots on the package bench |
| `score.normal` | `100` | Base commission score |
| `reward.baseStamps` | `1` | Stamps per commission |
| `visitor.specialRate` | `0.1` | Probability of a special visitor |

### Startup validation

`main.js` validates at boot:

1. No duplicate IDs across data files
2. Every visitor's `requestId` points to a real recipe
3. Every recipe ingredient ID references a real item
4. No empty image paths

On failure it throws explicit console errors. Dev environment halts startup.

---

## Development Phases

| Phase | Focus | Acceptance |
|---|---|---|
| **1. Init** | Directory, HTML/CSS skeleton, responsive | Opens cleanly in browser |
| **2. Core Gameplay** | State machine, visitors, items, recipes, slots, drag, timer | Play a full round end-to-end |
| **3. Rewards** | Score, combo, stamps/coins, result page, local save | Score accurate, clean restart |
| **4. Art & Animation** | Characters, backgrounds, icons, motion, sound | Animations don't block input |
| **5. Test & Platform** | Touch, mouse, background pause, edge cases | All 18 P0 tests pass |
| **6. Publish** | Douyin environment validation, demo video, submission | Passes Interactive Space review |

See [docs/ARCHITECTURE_CN.md](docs/ARCHITECTURE_CN.md) for the full Chinese design spec.

---

## Compatibility & Fallbacks

| Capability | Fallback |
|---|---|
| LocalStorage unavailable | In-memory store, in-app warning "progress valid for this session only" |
| Canvas unsupported | Particle effects skipped, core game unaffected |
| Touch devices | Pointer Events first; tap-select as fallback |
| Platform share API missing | `PlatformAdapter.share()` returns `not_supported`, UI hides the button |
| Image / audio fails to load | Placeholder SVG / muted playback, error logged to console |
| `prefers-reduced-motion` | All animation durations auto-set to ~0 |

---

## TRAE Campaign

This project is a submission for the **[TRAE × 抖音互动空间 有奖征集](https://forum.trae.cn/t/topic/611218)**.

- Campaign window: 2026-12-10 → 2026-12-22
- Submission board: TRAE Community → 案例与作品
- Required tags: `TRAE玩转互动空间`

Publish checklist:

1. Build + pass Douyin Interactive Space review
2. Post on TRAE Community with gameplay video, screenshots, TRAE dev logs
3. Publish a Douyin video (≥20s, public) with the interactive-space anchor attached

---

## License

**MIT License** for code.

Art assets, character designs, music and copy are original or legitimately licensed — they carry their own terms. Please verify licensing before reusing any media.
