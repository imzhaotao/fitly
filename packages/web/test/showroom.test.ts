import { collisionsOf, roomOfItem } from '@fitly/layout-engine';
import { describe, expect, it } from 'vitest';
import { validatePlan } from '../src/lib/validatePlan';
import { createShowroomPlan } from '../src/plan/showroom';
import { MIN_DETAILED, partsBounds, sofaParts } from '../src/scene/sofaGeometry';

describe('示例客厅样板', () => {
  const plan = createShowroomPlan();

  it('数据固定：两次生成完全一致（服务端与浏览器一致）', () => {
    expect(JSON.stringify(createShowroomPlan())).toBe(JSON.stringify(plan));
  });

  it('能通过保存接口的校验', () => {
    expect(validatePlan(plan)).toBe(true);
  });

  it('家具都在客厅里，且互不重叠、不穿墙', () => {
    for (const f of plan.furniture) {
      expect(roomOfItem(plan, f), f.id).toBe('r-living');
      const c = collisionsOf(plan, f);
      expect(c.itemIds, f.id).toEqual([]);
      expect(c.wall, f.id).toBe(false);
    }
  });
});

describe('布沙发模型与 Plan 尺寸一致', () => {
  it.each([
    [2000, 880, 850],
    [2400, 950, 820],
    [3200, 1000, 760],
    [1500, 800, 700],
  ])('直排 %i × %i × %i：外轮廓误差 ≤ 1 mm', (w, d, h) => {
    const b = partsBounds(sofaParts({ w, d, h, variant: 'standard' }));
    expect(Math.abs(b.x1 - b.x0 - w)).toBeLessThanOrEqual(1);
    expect(Math.abs(b.y1 - b.y0 - d)).toBeLessThanOrEqual(1);
    expect(b.z0).toBe(0);
    expect(Math.abs(b.z1 - h)).toBeLessThanOrEqual(1);
  });

  it('L 型：深度 = 主体 + 贵妃位，且贵妃在左侧', () => {
    const b = partsBounds(sofaParts({ w: 2800, d: 900, h: 850, variant: 'l-shape-left', chaiseW: 700, chaiseD: 650 }));
    expect(b.x1 - b.x0).toBeCloseTo(2800, 0);
    expect(b.y1 - b.y0).toBeCloseTo(1550, 0);
    expect(b.z1).toBeCloseTo(850, 0);
  });

  it('圆角不超过部件最短边的一半（否则几何会翻折）', () => {
    for (const p of sofaParts({ w: 1500, d: 800, h: 700, variant: 'standard' })) {
      expect(p.r * 2, p.kind).toBeLessThanOrEqual(Math.min(p.w, p.d, p.h));
    }
  });

  // 编辑器允许输入极小尺寸（宽 ≥100、深 ≥10、高 ≥5），旧数据也可能有；任何部件都不能出现负尺寸或越出 Plan 外轮廓
  it.each([
    [100, 10, 5],
    [999, 900, 850],
    [2400, 499, 850],
    [2400, 900, 599],
    [1000, 500, 600],
    [6000, 3000, 3000],
  ])('边界规格 %i × %i × %i：部件尺寸为正且外轮廓一致', (w, d, h) => {
    const parts = sofaParts({ w, d, h, variant: 'standard' });
    for (const p of parts) {
      expect(p.w, p.kind).toBeGreaterThan(0);
      expect(p.d, p.kind).toBeGreaterThan(0);
      expect(p.h, p.kind).toBeGreaterThan(0);
      expect(p.r, p.kind).toBeGreaterThanOrEqual(0);
    }
    const b = partsBounds(parts);
    expect(Math.abs(b.x1 - b.x0 - w)).toBeLessThanOrEqual(1);
    expect(Math.abs(b.y1 - b.y0 - d)).toBeLessThanOrEqual(1);
    expect(b.z0).toBe(0);
    expect(Math.abs(b.z1 - h)).toBeLessThanOrEqual(1);
  });

  it('小于精修门槛时退回单个简化软包体', () => {
    expect(sofaParts({ w: 900, d: 900, h: 850, variant: 'standard' })).toHaveLength(1);
    expect(sofaParts({ w: MIN_DETAILED.w, d: MIN_DETAILED.d, h: MIN_DETAILED.h, variant: 'standard' }).length).toBeGreaterThan(5);
  });
});
