import { localRects, type FurnitureItem } from '@fitly/layout-engine';

/** 布沙发的一个部件：本地毫米坐标（x 右、y 朝前、z 为底面高度），r 为圆角半径 */
export interface SofaPart {
  kind: 'leg' | 'base' | 'arm' | 'backFrame' | 'backCushion' | 'seat' | 'chaise';
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  r: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** 精修模型需要的最小外形；更小时用简化模型 */
export const MIN_DETAILED = { w: 1000, d: 500, h: 600 };

/**
 * 参数化布沙发：所有部件都落在 Plan 给出的占地（含贵妃位）与高度之内，
 * 外轮廓的长、深、高分别等于 item.w、item.d（+ 贵妃深度）和 item.h。
 * 3D 只改变“看起来像什么”，不改变尺寸真值。
 */
export function sofaParts(item: Pick<FurnitureItem, 'w' | 'd' | 'h' | 'variant' | 'chaiseW' | 'chaiseD'>): SofaPart[] {
  const { w, d, h } = item;
  const parts: SofaPart[] = [];
  // 太小的规格（手动输入或旧数据）放不下扶手、坐垫和靠垫：退回一个尺寸完全一致的简化软包体，避免负尺寸与越界
  if (w < MIN_DETAILED.w || d < MIN_DETAILED.d || h < MIN_DETAILED.h) {
    parts.push({ kind: 'base', x: 0, y: 0, z: 0, w, d, h, r: 40 });
    const chaise = localRects(item as FurnitureItem)[1];
    if (chaise) {
      parts.push({ kind: 'chaise', x: (chaise.x0 + chaise.x1) / 2, y: (chaise.y0 + chaise.y1) / 2, z: 0, w: chaise.x1 - chaise.x0, d: chaise.y1 - chaise.y0, h: Math.min(h, 450), r: 40 });
    }
    return clampRadius(parts);
  }
  const legH = h >= 600 ? 110 : Math.round(h * 0.12);
  const seatH = clamp(Math.round(h * 0.53), 300, 460);
  const baseTop = seatH - 140;
  const arm = clamp(Math.round(w * 0.072), 110, 190);
  const armH = Math.min(h - 120, seatH + 190);
  const backT = clamp(Math.round(d * 0.2), 140, 200);
  const hw = w / 2;
  const hd = d / 2;

  // 木腿：四角内收
  const legInset = 70;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      parts.push({ kind: 'leg', x: sx * (hw - legInset), y: sy * (hd - legInset), z: 0, w: 36, d: 36, h: legH, r: 0 });
    }
  }
  // 底座
  parts.push({ kind: 'base', x: 0, y: 0, z: legH, w, d, h: baseTop - legH, r: 28 });
  // 靠背框：顶面正好在 h
  parts.push({ kind: 'backFrame', x: 0, y: -hd + backT / 2, z: legH, w, d: backT, h: h - legH, r: 45 });
  // 扶手
  for (const sx of [-1, 1]) {
    parts.push({ kind: 'arm', x: sx * (hw - arm / 2), y: 0, z: legH, w: arm, d, h: armH - legH, r: 60 });
  }
  // 坐垫与靠垫：两扶手之间均分
  const inner = w - arm * 2;
  const n = inner > 1900 ? 3 : inner > 1100 ? 2 : 1;
  const gap = 14;
  const cw = (inner - gap * (n - 1)) / n;
  const seatD = d - backT - 10;
  const backCushionT = clamp(Math.round(d * 0.17), 120, 180);
  const backCushionTop = h - 50;
  for (let i = 0; i < n; i++) {
    const cx = -inner / 2 + cw / 2 + i * (cw + gap);
    parts.push({ kind: 'seat', x: cx, y: -hd + backT + seatD / 2, z: baseTop, w: cw, d: seatD, h: seatH - baseTop, r: 55 });
    parts.push({
      kind: 'backCushion',
      x: cx,
      y: -hd + backT + backCushionT / 2,
      z: seatH - 10,
      w: cw,
      d: backCushionT,
      h: backCushionTop - (seatH - 10),
      r: 60,
    });
  }
  // L 型贵妃位
  const chaise = localRects(item as FurnitureItem)[1];
  if (chaise) {
    const cw2 = chaise.x1 - chaise.x0;
    const cd = chaise.y1 - chaise.y0;
    const cx = (chaise.x0 + chaise.x1) / 2;
    const cy = (chaise.y0 + chaise.y1) / 2;
    for (const sx of [-1, 1]) {
      parts.push({ kind: 'leg', x: cx + sx * (cw2 / 2 - legInset), y: cy + cd / 2 - legInset, z: 0, w: 36, d: 36, h: legH, r: 0 });
    }
    parts.push({ kind: 'base', x: cx, y: cy, z: legH, w: cw2, d: cd, h: baseTop - legH, r: 28 });
    parts.push({ kind: 'chaise', x: cx, y: cy - 5, z: baseTop, w: cw2 - 10, d: cd - 10, h: seatH - baseTop, r: 55 });
  }
  return clampRadius(parts);
}

/** 圆角不超过最短边的一半减一点余量，避免小尺寸时几何翻折 */
function clampRadius(parts: SofaPart[]): SofaPart[] {
  return parts.map((p) => ({ ...p, r: Math.max(0, Math.min(p.r, Math.min(p.w, p.d, p.h) / 2 - 2)) }));
}

/** 部件整体包围盒（本地坐标），用于校验与 Plan 尺寸一致 */
export function partsBounds(parts: SofaPart[]) {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of parts) {
    x0 = Math.min(x0, p.x - p.w / 2);
    x1 = Math.max(x1, p.x + p.w / 2);
    y0 = Math.min(y0, p.y - p.d / 2);
    y1 = Math.max(y1, p.y + p.d / 2);
    z0 = Math.min(z0, p.z);
    z1 = Math.max(z1, p.z + p.h);
  }
  return { x0, x1, y0, y1, z0, z1 };
}
