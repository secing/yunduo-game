// ============================================================================
// 道具数据
// MVP：12 种道具，分 5 大类
// ============================================================================

export const ITEMS = [
  // ---- 花卉 ----
  { id: 'item_flower',    name: '鲜花',   emoji: '🌸', icon: 'item_flower.png',    category: 'flower',      rarity: 'common' },
  { id: 'item_rose',      name: '玫瑰',   emoji: '🌹', icon: 'item_rose.png',      category: 'flower',      rarity: 'common' },
  { id: 'item_dandelion', name: '蒲公英', emoji: '🌼', icon: 'item_dandelion.png', category: 'flower',      rarity: 'common' },

  // ---- 食物 ----
  { id: 'item_honey',     name: '蜂蜜',   emoji: '🍯', icon: 'item_honey.png',     category: 'food',        rarity: 'common' },
  { id: 'item_cake',      name: '蛋糕',   emoji: '🎂', icon: 'item_cake.png',      category: 'food',        rarity: 'common' },
  { id: 'item_candy',     name: '糖果',   emoji: '🍬', icon: 'item_candy.png',     category: 'food',        rarity: 'common' },

  // ---- 文具 ----
  { id: 'item_letter',    name: '信纸',   emoji: '📜', icon: 'item_letter.png',    category: 'stationery',  rarity: 'common' },
  { id: 'item_envelope',  name: '信封',   emoji: '✉️', icon: 'item_envelope.png',  category: 'stationery',  rarity: 'common' },
  { id: 'item_stamp',     name: '邮票',   emoji: '🏷️', icon: 'item_stamp.png',     category: 'stationery',  rarity: 'common' },

  // ---- 自然 ----
  { id: 'item_star',      name: '星星',   emoji: '⭐', icon: 'item_star.png',      category: 'nature',      rarity: 'common' },
  { id: 'item_moon',      name: '月亮',   emoji: '🌙', icon: 'item_moon.png',      category: 'nature',      rarity: 'common' },
  { id: 'item_rainbow',   name: '彩虹',   emoji: '🌈', icon: 'item_rainbow.png',   category: 'nature',      rarity: 'common' },
];
