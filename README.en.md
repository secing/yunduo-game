# Cloud Post Office · 云朵邮局

> **What kind of mood would you like to mail today?**

A cozy, light-strategy interactive game built for [Douyin Interactive Spaces](https://bytedance.larkoffice.com/wiki/IoDqwLUjeiLyEYkX5z3cKBAyncc). You run a post office floating on clouds: animal villagers arrive with wishes, you combine three items into a package, complete commissions, earn stamps and coins, and unlock characters in the collection book.

![HTML5](https://img.shields.io/badge/HTML5-%23E34F26.svg?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-%231572B6.svg?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JS-ES6%2B-F7DF1E?logo=javascript&logoColor=black)

---

## Table of Contents

- [Project Status](#project-status)
- [Core Gameplay](#core-gameplay)
- [Core Loop](#core-loop)
- [Numbers & Balance](#numbers--balance)
- [Feature Checklist](#feature-checklist)
- [Tech Architecture](#tech-architecture)
- [Directory Layout](#directory-layout)
- [Quick Start](#quick-start)
- [Testing](#testing)
- [Developer Guide](#developer-guide)
- [Configuration](#configuration)
- [Development Phases](#development-phases)
- [Compatibility & Fallbacks](#compatibility--fallbacks)
- [License](#license)

---

## Project Status

**Version 0.5 — gameplay, art, special events, platform adaptation, progression and daily systems are complete.**

| Module                                                     | Status | Notes                                                          |
| ---------------------------------------------------------- | ------ | -------------------------------------------------------------- |
| Core gameplay (visitor / items / recipes / slots / submit) | ✅ Done | Full 60-second round                                           |
| Score / combo / stamps / coins / result page               | ✅ Done | Values below                                                   |
| Collection book & unlocks                                  | ✅ Done | Persisted locally                                              |
| Local save                                                 | ✅ Done | LocalStorage with in-memory fallback                           |
| Art assets                                                 | ✅ Done | 39 hand-authored SVGs (6 characters / 32 items / 1 scene)      |
| Feedback motion                                            | ✅ Done | Slot pulse, fail shake, visitor slide-in, score float, toasts  |
| Sound                                                      | ✅ Done | Real-time Web Audio synthesis (no audio files, instant toggle) |
| Special events (P1)                                        | ✅ Done | Double Score / Cloud Clock / Combo Fire                        |
| Progression (post office level)                            | ✅ Done | Spend coins to permanently add time / score                    |
| Daily check-in & tasks                                     | ✅ Done | 7-day streak loop + 3 daily tasks                              |
| Rush orders (random bonus)                                 | ✅ Done | 8% chance, extra +50 score / +10 coins                         |
| Douyin Interactive adaptation                              | ✅ Done | Share / vibrate / fullscreen / lifecycle with web fallbacks    |
| Automated tests                                            | ✅ Done | 16 E2E assertions green, 0 console errors                      |

**Out of scope:** backend, user accounts, cloud sync, realtime multiplayer, paid gacha.

---

## Core Gameplay

Players complete as many commissions as possible before time runs out. Pick a **1 / 2 / 3 / 5 minute** round before starting (1 minute by default; best scores are tracked per tier):

1. **Visitor arrives** — one of 6 animal villagers shows up with a wish and a hint.
2. **Pick items** — the item tray shows 8 of 32 items; **tap to auto-place** or **drag into a specific slot**.
3. **Build the package** — place 3 items on the bench.
4. **Submit** — correct recipe → success feedback, score, combo +1; wrong recipe → gentle hint and slot shake, combo resets but no score is lost.
5. **Rewards** — stamps, coins, and a chance to unlock a new character.

> The tray **always contains every ingredient required by the current visitor's recipe**, so a commission is always completable. Other valid recipes are also accepted, so free-form play still scores.

**Target platform:** mobile portrait-first, desktop-friendly. No backend, no account, no network needed for core play.

---

## Core Loop

```text
Visitor arrives
      ↓
Show character + wish
      ↓
Tap or drag items
      ↓
Fill 3 package slots
      ↓
Submit → recipe check
      ↓
Success / friendly-fail feedback
      ↓
Grant score, combo, stamps, coins
      ↓
(maybe special event / collection unlock)
      ↓
Next visitor
      ↓
Time up → result page → play again
```

---

## Numbers & Balance

### Score

| Item                  | Value                                      |
| --------------------- | ------------------------------------------ |
| Recipe base score     | 100 (Starry Chest / Ocean Wish: 200)       |
| Rare visitor bonus    | +100                                       |
| Special visitor bonus | +200                                       |
| Combo bonus           | +20 per level (1st +0, 2nd +20, 3rd +40 …) |

Final score = (recipe + rarity + combo) × event multiplier

### Rewards

| Item   | Value                                        |
| ------ | -------------------------------------------- |
| Stamps | 1 (rare +1, special +2)                      |
| Coins  | 10 + 5 × (combo − 1) (rare +20, special +30) |

### Special events (P1)

Rolled after each successful commission (only one active at a time):

| Event        | Chance | Effect              | Duration |
| ------------ | ------ | ------------------- | -------- |
| Double Score | 8%     | Score ×2            | 5 s      |
| Cloud Clock  | 5%     | +5 s remaining time | Instant  |
| Combo Fire   | 10%    | Combo bonus ×1.5    | 8 s      |

While a timed event is active, a badge with the remaining seconds is shown in the top-right corner.

### Collection unlocks

After 3 completed commissions, each success has a **40%** chance to unlock a not-yet-owned visitor.

### Progression & Daily

| System | Rules |
|---|---|
| Post office level | Upgrade with coins, max Lv.10; cost = 100 × current level |
| Level bonuses | +2 seconds per level, +3% score per level |
| Daily check-in | 7-day loop: 30 / 40 / 50 / 60 / 80 / 100 / 150 coins; a missed day resets the streak |
| Daily tasks | 5 commissions (60 coins) · 3-combo (50) · 1 rush order (40); auto-granted on completion |
| Rush order | Each visitor has an 8% chance to carry ⚡; +50 score and +10 coins on success |
| Combo milestones | 3 / 5 / 8 / 12 / 16 / 20 / 25 combo grant coins or extra time with a banner (long rounds stay rewarding) |
| Share reward | First share each day grants +20 coins (button hidden if unsupported) |
| Full collection | Unlocking all 6 visitors grants a one-time +300 coins |

### Titles (by score per minute)

> Final score is normalized to "score per minute", so 1/2/3/5-minute tiers share one title scale and long rounds no longer earn the top title trivially.

| Score / min | Title              |
| ----- | ------------------ |
| 0+    | Rookie Postman     |
| 100+  | Cloud Postman      |
| 500+  | Warm Little Angel  |
| 1000+ | Star Collector     |
| 2000+ | Post Office Master |

---

## Feature Checklist

**P0 (all done)**

- ✅ Home page, start entry, best score display
- ✅ 60-second timed round
- ✅ Random visitors (6, rarity-weighted, repeat-limited)
- ✅ Wish / dialogue / ingredient hint
- ✅ 32 items, 8-slot tray that guarantees required ingredients
- ✅ Three-slot package bench
- ✅ Recipe matching (24 recipes, order-independent by default)
- ✅ Tap-to-place / drag-to-slot / tap-slot-to-remove
- ✅ Success & fail feedback with sound
- ✅ Score and combo
- ✅ Result page (title, stats, play again, back home)
- ✅ Local progress save
- ✅ Sound toggle
- ✅ Mobile touch + desktop mouse

**P1 (all done)**

- ✅ Collection book (locked silhouettes)
- ✅ 3 special events
- ✅ Rare / special visitor bonuses
- ✅ Douyin share / vibrate / fullscreen / lifecycle
- ✅ Post office level (meta progression)
- ✅ Daily check-in + daily tasks
- ✅ Rush orders / combo milestones / full-collection reward
- ✅ First-run 3-step tutorial

---

## Tech Architecture

**Pure web stack — HTML5 + CSS3 + vanilla JavaScript (ES6+).**
No Vue / React, no bundler, no build step.

### Layered design

```text
┌──────────────────────────────────────────┐
│                 UI Layer                 │
│ HomeUI / GameUI / VisitorUI / PackageUI  │
│ ResultUI / CollectionUI / Toast / Icons  │
│ FeedbackBridge (events → FX/audio/toast) │
├──────────────────────────────────────────┤
│              Game Modules Layer          │
│ Visitor / Item / Recipe / Package / Score│
│ Reward / Collection / GameEvent / Sound  │
├──────────────────────────────────────────┤
│                Core Layer                │
│ GameEngine / GameState / TimerManager    │
│ EventManager / StorageManager            │
├──────────────────────────────────────────┤
│                Data Layer                │
│ visitors / items / recipes / events      │
├──────────────────────────────────────────┤
│             Platform Adapter             │
│ PlatformAdapter (Douyin tt.* + web)      │
└──────────────────────────────────────────┘
```

Dependency direction: **UI → Modules → Core → Data**; PlatformAdapter injects capabilities sideways.

### Key design decisions

- Core logic never touches platform APIs directly
- New content is added through **data files**, not engine edits
- Countdown uses **absolute timestamps**, immune to tab throttling
- Timer broadcasts **only when the second changes** (no duplicate cues)
- Event bus supports unsubscription; UIs dispose cleanly
- No `<img>` is ever given an empty `src`; failures fall back to emoji/SVG
- Respects `prefers-reduced-motion`
- Sound is **synthesized with Web Audio** (no audio assets required)

### Theme colors

| Name                  | Value     | Usage                     |
| --------------------- | --------- | ------------------------- |
| Primary sky-blue      | `#91C9F7` | Main button, title accent |
| Secondary mauve       | `#F7CDE5` | Secondary button, combo   |
| Background cream      | `#FFF7EF` | Page background           |
| Accent yellow         | `#FFD98A` | Score, rewards            |
| Text deep-purple-gray | `#554C64` | Body text                 |
| Success mint          | `#A7DDBB` | Success feedback          |
| Danger coral          | `#F49E9E` | Error, urgent             |

---

## Directory Layout

```text
yunduo-game/
├── index.html                  # Entry (no-cache meta + asset version query)
├── server.mjs                  # Node static server (no-cache headers, recommended)
├── start.bat                   # One-click launcher for Windows (port 9080)
├── package.json                # type:module + playwright (tests only)
├── README.md                   # Chinese docs
├── README.en.md                # This file
├── docs/
│   └── ARCHITECTURE_CN.md      # Full architecture doc (Chinese)
├── assets/
│   ├── images/
│   │   ├── backgrounds/
│   │   │   └── bg_cloud_post.svg      # Home scene
│   │   ├── characters/                # 6 character avatars (SVG, 128×128)
│   │   │   ├── character_rabbit.svg
│   │   │   ├── character_bear.svg
│   │   │   ├── character_star.svg
│   │   │   ├── character_cloud.svg
│   │   │   ├── character_whale.svg
│   │   │   └── character_firefly.svg
│   │   ├── items/                     # 32 item icons (SVG, 64×64)
│   │   ├── decorations/
│   │   └── effects/
│   ├── audio/                         # Reserved (sound is synthesized)
│   └── fonts/
├── css/
│   ├── reset.css
│   ├── common.css              # CSS variables + shared components
│   ├── layout.css
│   ├── animation.css
│   └── game.css                # Home / Game / Result / Collection styles
└── js/
    ├── main.js                 # Boot: validation + routing + lifecycle
    ├── config.js               # Central game params + colors
    ├── core/
    │   ├── GameEngine.js       # State machine, flow coordination, abort()
    │   ├── GameState.js        # State container + mutators
    │   ├── EventManager.js     # Cancellable event bus
    │   ├── TimerManager.js     # Timestamp countdown, per-second broadcast
    │   └── StorageManager.js   # LocalStorage + in-memory fallback
    ├── modules/
    │   ├── VisitorManager.js
    │   ├── ItemManager.js      # Includes guaranteed-ingredient sampling
    │   ├── RecipeManager.js    # Sorted-key, order-independent matching
    │   ├── PackageManager.js   # 3-slot bench
    │   ├── ScoreManager.js     # Score + combo + event multipliers
    │   ├── RewardManager.js
    │   ├── CollectionManager.js
    │   ├── GameEventManager.js # P1 events (trigger / expire / cleanup)
    │   ├── MetaManager.js      # Progression / check-in / daily tasks / share
    │   └── SoundManager.js     # Web Audio synth + toggle
    ├── ui/
    │   ├── BaseUI.js
    │   ├── HomeUI.js
    │   ├── GameUI.js           # Top bar: timer / score / combo
    │   ├── VisitorUI.js
    │   ├── PackageUI.js        # Slots + tray + tap/drag
    │   ├── ResultUI.js
    │   ├── CollectionUI.js
    │   ├── Toast.js
    │   ├── FeedbackBridge.js   # Events → sound / toasts
    │   └── Icons.js            # Inline line-icon set (replaces emoji)
    ├── data/
    │   ├── visitors.js
    │   ├── items.js
    │   ├── recipes.js
    │   ├── events.js
    │   └── rewards.js
    └── platform/
        └── PlatformAdapter.js
```

---

## Quick Start

**No bundler.** Pick any static server:

```bash
# Option 1 (recommended): Node server with no-cache headers
node server.mjs 9080

# Option 2: Python
python -m http.server 8080
```

On Windows you can simply double-click **`start.bat`** (kills previous instance, starts on 9080; pure ASCII, no encoding issues).

Open:

- Local: `http://127.0.0.1:9080/index.html`
- LAN devices: `http://<your-lan-ip>:9080/index.html`

> ⚠️ Opening via `file://` blocks ES module imports in most browsers — always use a static server.
> If the page looks stale, hard-refresh with `Ctrl + F5`.

---

## Testing

Requires Node 18+ and `npm install` (for playwright). Test scripts are local-only (git-ignored):

```bash
node test_smoke.mjs     # Data integrity + event bus + recipe matching + slots (15 checks)
node test_e2e.mjs       # End-to-end: home → game → submit → timer → result (16 checks)
node test_debug.mjs     # Asset loading + 3 interaction paths + broken-image scan
```

Current baseline:

| Check                                 | Result     |
| ------------------------------------- | ---------- |
| JS syntax (`node --check`)            | 0 failures |
| Smoke tests                           | 15 / 15    |
| E2E (headless Chromium 390×844)       | 16 / 16    |
| Tap / drag / remove interactions      | All pass   |
| Broken images / 404s / console errors | 0          |

---

## Developer Guide

### Add a new visitor

Edit `js/data/visitors.js`:

```javascript
{
  id: 'visitor_007',
  name: 'Deer Courier',
  emoji: '🦌',                       // fallback when the image fails
  avatar: 'character_deer.svg',      // place in assets/images/characters/
  personality: 'shy',
  rarity: 'common',                  // common | rare | special
  requestIds: ['recipe_025', 'recipe_001'],  // several wishes, one is drawn per visit
  dialogue: 'Could you mail a confession letter for me…?'
}
```

No engine changes needed. Refresh to apply. The material hint is generated from the active recipe, so no manual `hint` is required; give each visitor 3–4 recipes and make sure every recipe is referenced by at least one visitor, otherwise it can never be drawn.

### Add a new item

Edit `js/data/items.js`:

```javascript
{
  id: 'item_marshmallow',
  name: 'Marshmallow',
  emoji: '🍡',
  icon: 'item_marshmallow.svg',      // place in assets/images/items/
  category: 'food',                  // flower | food | stationery | nature | decor
  rarity: 'common'
}
```

### Add a new recipe

Edit `js/data/recipes.js`:

```javascript
{
  id: 'recipe_025',
  name: 'Sweet Marshmallow',
  ingredients: ['item_marshmallow', 'item_honey', 'item_star'],
  reward: 100,
  successText: 'The deer beams with marshmallows!',
  orderMatters: false,
  allowRepeat: false
}
```

`RecipeManager` validates ingredient counts and IDs at startup.

### Tune parameters

Edit `GAME_CONFIG` in `js/config.js`:

| Key                                | Meaning                |
| ---------------------------------- | ---------------------- |
| `duration`                         | Default tier (seconds) |
| `durationTiers`                    | Selectable tiers (60/120/180/300 s) |
| `slotCount`                        | Slots on the bench (3) |
| `score.normal`                     | Base commission score  |
| `score.comboBonusPerStep`          | Combo step bonus       |
| `reward.baseStamps` / `baseCoins`  | Base rewards           |
| `visitor.specialRate` / `rareRate` | Rarity probabilities   |

### Startup validation

`main.js` checks:

1. Duplicate IDs across data files
2. Every visitor `requestIds` entry exists and every recipe is referenced by at least one visitor
3. Every recipe ingredient exists
4. Every visitor/item has an emoji or image

Failures print explicit console errors and halt startup.

---

## Development Phases

| Phase                  | Focus                                                       | Status    |
| ---------------------- | ----------------------------------------------------------- | --------- |
| **1. Init**            | Directory, HTML/CSS skeleton, responsive                    | ✅ Done    |
| **2. Core Gameplay**   | State machine, visitors, items, recipes, slots, drag, timer | ✅ Done    |
| **3. Rewards**         | Score, combo, stamps/coins, result page, local save         | ✅ Done    |
| **4. Art & Animation** | Characters, backgrounds, icons, motion, sound               | ✅ Done    |
| **5. Test & Platform** | Touch, mouse, background pause, Douyin tt.* adaptation      | ✅ Done    |
| **6. Publish**         | Environment validation, demo video, submission              | ⏳ Pending |

---

## Compatibility & Fallbacks

| Capability               | Fallback                                                             |
| ------------------------ | -------------------------------------------------------------------- |
| LocalStorage unavailable | In-memory save for the session                                       |
| Image fails to load      | Emoji / inline SVG placeholder, never a broken-image icon            |
| Web Audio unavailable    | Silently skip sound, gameplay unaffected                             |
| Douyin APIs missing      | Web Share / Vibration fallback; capability hidden if neither exists  |
| Touch devices            | Pointer Events; tap vs drag distinguished by threshold               |
| App backgrounded         | Timer pauses automatically, resumes on return (timestamp-calibrated) |
| `prefers-reduced-motion` | All animations reduced to ~0                                         |
| Stale browser cache      | No-cache headers from `server.mjs` + `?v=` asset versions            |

---

## License

**MIT License** for code.

Art assets, character designs, music and copy are original or legitimately licensed — they carry their own terms. Please verify licensing before reusing any media.
