// ============================================================================
// Icons · 内联线性图标集
// 统一 24×24 viewBox / stroke=currentColor / 1.8px / 圆头端点
// 用途：替换界面里的 emoji（📖 🔊 📮 🏠 …），保证跨平台视觉一致
// 用法：icon('book', 18) / ICONS.book（默认 18px）
// ============================================================================

const BODIES = {
  book: `
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/>
    <path d="M20 18v3H6.5A2.5 2.5 0 0 1 4 18.5"/>
    <path d="M8 7.5h8M8 11h5"/>`,

  soundOn: `
    <path d="M4 9.2v5.6h2.9L11.5 19V5L6.9 9.2z"/>
    <path d="M15 9.3a3.8 3.8 0 0 1 0 5.4"/>
    <path d="M17.6 6.6a7.6 7.6 0 0 1 0 10.8"/>`,

  soundOff: `
    <path d="M4 9.2v5.6h2.9L11.5 19V5L6.9 9.2z"/>
    <path d="M15.5 10l4.5 4.5M20 10l-4.5 4.5"/>`,

  send: `
    <path d="M21 3L10.6 13.4"/>
    <path d="M21 3l-6.4 18-4-7.6L3 9.4z"/>`,

  home: `
    <path d="M4 10.6L12 3.2l8 7.4"/>
    <path d="M6.2 9.4V21h11.6V9.4"/>
    <path d="M10.4 21v-6h3.2v6"/>`,

  replay: `
    <path d="M20 12a8 8 0 1 1-2.3-5.6"/>
    <path d="M20.2 4.2v5h-5"/>`,

  trophy: `
    <path d="M8 4h8v4.6a4 4 0 0 1-8 0z"/>
    <path d="M8 5.6H5.6A2.4 2.4 0 0 0 8 10"/>
    <path d="M16 5.6h2.4A2.4 2.4 0 0 1 16 10"/>
    <path d="M12 12.6V16"/>
    <path d="M9.6 20h4.8l-.7-4h-3.4z"/>`,

  bulb: `
    <path d="M12 3a5.6 5.6 0 0 0-3.2 10.2c.6.4.9 1 .9 1.8v.8h4.6V15c0-.8.3-1.4.9-1.8A5.6 5.6 0 0 0 12 3z"/>
    <path d="M9.8 18.6h4.4M10.6 21h2.8"/>`,

  back: `<path d="M14.5 5.5L8 12l6.5 6.5"/>`,

  star: `<path d="M12 3.6l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.8l5.9-.9z"/>`,

  medal: `
    <circle cx="12" cy="14.5" r="5.5"/>
    <path d="M9 4.6l1.6 5.2M15 4.6l-1.6 5.2"/>
    <path d="M9 4.6h6l-.7 2.2H9.7z"/>`,
};

const wrap = (body, size = 18) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" ` +
  `stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ` +
  `stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

/** 取指定尺寸的图标 SVG 字符串 */
export function icon(name, size = 18) {
  const body = BODIES[name];
  return body ? wrap(body, size) : '';
}

/** 默认 18px 的图标表 */
export const ICONS = Object.fromEntries(
  Object.keys(BODIES).map(name => [name, icon(name, 18)])
);

/** 生成「图标 + 文本」的组合内容 */
export function iconLabel(svg, text) {
  return `${svg}<span>${text}</span>`;
}
