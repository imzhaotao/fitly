import type { Plan } from '@fitly/layout-engine';

/**
 * 示例客厅（暖橡木样板间）：一间 4.2 × 5.6 m 的客厅，南墙大窗，北墙入户门。
 * 全部 ID 固定，方便服务端渲染与浏览器端得到同一份数据（无随机数、无时间戳）。
 */
export const SHOWROOM_ID = 'showroom';

/** 样板间的展示机位：从北侧略偏东、较低的位置看向沙发与南窗，画面中心落在沙发和茶几之间 */
export const SHOWROOM_CAMERA = { azimuthDeg: 155, elevationDeg: 30, distance: 0.95, targetMm: { x: 1500, y: 3000 } };

const W = 4400;
const D = 5800;
const T = 200;

export function createShowroomPlan(): Plan {
  return {
    id: 'showroom-local',
    version: 1,
    unit: 'mm',
    calibrated: true,
    meta: { name: '示例客厅 · 暖橡木', areaSqm: 23.5, layout: '单间客厅', templateId: SHOWROOM_ID },
    rooms: [
      {
        id: 'r-living',
        space: 'living',
        name: '客厅',
        polygon: [
          { x: T / 2, y: T / 2 },
          { x: W - T / 2, y: T / 2 },
          { x: W - T / 2, y: D - T / 2 },
          { x: T / 2, y: D - T / 2 },
        ],
        floorMaterial: 'wood',
      },
    ],
    walls: [
      { id: 'w-n', a: { x: 0, y: 0 }, b: { x: W, y: 0 }, thickness: T, exterior: true },
      { id: 'w-e', a: { x: W, y: 0 }, b: { x: W, y: D }, thickness: T, exterior: true },
      { id: 'w-s', a: { x: 0, y: D }, b: { x: W, y: D }, thickness: T, exterior: true },
      { id: 'w-w', a: { x: 0, y: 0 }, b: { x: 0, y: D }, thickness: T, exterior: true },
    ],
    openings: [
      { id: 'o-entry', wallId: 'w-n', kind: 'door', offset: 3200, width: 900, height: 2100, swing: { side: 'left', hinge: 'end' } },
      { id: 'o-window', wallId: 'w-s', kind: 'window', offset: 900, width: 2400, height: 1900, sillHeightMm: 400 },
    ],
    anchors: [
      { id: 'a-sofa-l', kind: 'socket', wallId: 'w-w', offset: 1450, side: 'right', heightMm: 300, confirmed: false },
      { id: 'a-sofa-r', kind: 'socket', wallId: 'w-w', offset: 4350, side: 'right', heightMm: 300, confirmed: false },
      { id: 'a-tv', kind: 'socket', wallId: 'w-e', offset: 2900, side: 'left', heightMm: 650, confirmed: false },
      { id: 'a-switch', kind: 'switch', wallId: 'w-n', offset: 2950, side: 'left', heightMm: 1300, confirmed: false },
    ],
    fixtures: [],
    furniture: [
      { id: 'sofa', type: 'sofa', x: 575, y: 2900, w: 2400, d: 950, h: 820, rotation: -90, variant: 'standard', materialPreset: '#c9b9a3' },
      { id: 'rug', type: 'rug', x: 1950, y: 2900, w: 2400, d: 1700, h: 10, rotation: -90, materialPreset: '#e2d7c6' },
      { id: 'tea-table', type: 'teaTable', x: 1800, y: 2900, w: 1100, d: 550, h: 400, rotation: -90, materialPreset: '#b5855a' },
      { id: 'tv-cabinet', type: 'tvCabinet', x: 4100, y: 2900, w: 2000, d: 400, h: 450, rotation: 90, materialPreset: '#b5855a' },
      { id: 'tv', type: 'tv', x: 4260, y: 2900, w: 1670, d: 80, h: 960, rotation: 90, z: 900 },
      { id: 'lamp', type: 'lamp', x: 330, y: 4450, w: 400, h: 1600, d: 400, rotation: 0 },
    ],
  };
}
