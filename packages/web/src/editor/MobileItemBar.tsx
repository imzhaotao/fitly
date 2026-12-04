'use client';

import { resolveMove, rotatePoint, type FurnitureItem, type Plan } from '@fitly/layout-engine';
import { useState, type ReactNode } from 'react';
import { CATALOG_BY_TYPE, labelOf } from '@/plan/catalog';
import { Chip, cn } from '@/ui';

type Tab = 'move' | 'rotate' | 'size';

const STEPS = [10, 50, 100];

function Stepper({ label, value, onChange, min, max, step }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-soft px-2 py-1">
      <span className="w-6 text-xs text-muted">{label}</span>
      <button className="size-9 rounded-lg border-0 bg-panel text-lg shadow-float" aria-label={`${label}减小`} disabled={value - step < min} onClick={() => onChange(value - step)}>
        −
      </button>
      <span className="min-w-[56px] text-center text-[15px] font-semibold tabular-nums">{(value / 10).toFixed(value % 10 ? 1 : 0)} cm</span>
      <button className="size-9 rounded-lg border-0 bg-panel text-lg shadow-float" aria-label={`${label}增大`} disabled={value + step > max} onClick={() => onChange(value + step)}>
        +
      </button>
    </div>
  );
}

function PadButton({ children, onClick, label, className }: { children: ReactNode; onClick: () => void; label: string; className?: string }) {
  return (
    <button aria-label={label} className={cn('h-10 rounded-xl border-0 bg-panel text-[13px] shadow-float active:bg-soft-2', className)} onClick={onClick}>
      {children}
    </button>
  );
}

/**
 * 手机底部：选中家具后的“移动 / 旋转 / 尺寸”三件事，一屏内完成；完整属性点“更多”再展开。
 * 移动以家具自身朝向为准（前 = 家具正面方向），并做碰撞：被墙或家具挡住就停在贴边位置。
 */
export function MobileItemBar({
  plan,
  item,
  warn,
  onPatch,
  onMore,
  onDone,
}: {
  plan: Plan;
  item: FurnitureItem;
  warn?: ReactNode;
  onPatch: (patch: Partial<FurnitureItem>) => void;
  onMore: () => void;
  onDone: () => void;
}) {
  const [tab, setTab] = useState<Tab>('move');
  const [step, setStep] = useState(50);
  const [blocked, setBlocked] = useState(false);
  const cat = CATALOG_BY_TYPE[item.type];

  const move = (lx: number, ly: number) => {
    const d = rotatePoint({ x: lx * step, y: ly * step }, item.rotation);
    const to = { x: Math.round(item.x + d.x), y: Math.round(item.y + d.y) };
    const next = resolveMove(plan, item, { x: item.x, y: item.y }, to);
    const moved = Math.hypot(next.x - item.x, next.y - item.y) >= 1;
    setBlocked(!moved || Math.hypot(next.x - to.x, next.y - to.y) > 1);
    if (moved) onPatch({ x: Math.round(next.x), y: Math.round(next.y) });
  };
  const rotate = (deg: number) => onPatch({ rotation: (((item.rotation + deg) % 360) + 540) % 360 - 180 });

  return (
    <div className="flex w-full flex-col gap-2 rounded-2xl bg-panel/97 px-3 pb-2.5 pt-2 shadow-card backdrop-blur desk:hidden" data-testid="mobile-item-bar">
      {warn}
      <div className="flex items-center gap-2">
        <strong className="truncate">{labelOf(item)}</strong>
        <span className="text-xs text-muted tabular-nums">
          {Math.round(item.w / 10)}×{Math.round(item.d / 10)}×{Math.round(item.h / 10)} cm
        </span>
        <button className="ml-auto rounded-full border-0 bg-transparent px-2 py-1 text-[13px] text-muted" onClick={onMore}>
          更多
        </button>
        <Chip on onClick={onDone}>
          完成
        </Chip>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-soft p-1" role="tablist">
        {(
          [
            ['move', '移动'],
            ['rotate', '旋转'],
            ['size', '尺寸'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            className={cn('rounded-lg border-0 py-1.5 text-[13px]', tab === k ? 'bg-panel font-semibold shadow-float' : 'bg-transparent text-muted')}
            onClick={() => setTab(k)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'move' && (
        <div className="flex items-center gap-2">
          <div className="grid flex-1 grid-cols-3 gap-1.5">
            <span />
            <PadButton label="往前" onClick={() => move(0, 1)}>
              ↑ 往前
            </PadButton>
            <span />
            <PadButton label="沿长边向一侧" onClick={() => move(-1, 0)}>
              ◀
            </PadButton>
            <PadButton label="往后" onClick={() => move(0, -1)}>
              ↓ 靠后
            </PadButton>
            <PadButton label="沿长边向另一侧" onClick={() => move(1, 0)}>
              ▶
            </PadButton>
          </div>
          <div className="flex flex-col items-center gap-1">
            <span className="text-[11px] text-muted">每次</span>
            {STEPS.map((v) => (
              <Chip key={v} on={step === v} className="px-2 py-0.5 text-xs" onClick={() => setStep(v)}>
                {v / 10} cm
              </Chip>
            ))}
          </div>
        </div>
      )}
      {tab === 'move' && blocked && <p className="m-0 text-xs text-warn-ink">已贴到墙或其他家具，再往这边就挡住了</p>}

      {tab === 'rotate' && (
        <div className="flex items-center gap-1.5">
          <PadButton label="逆时针 90 度" className="flex-1" onClick={() => rotate(-90)}>
            ⟲ 90°
          </PadButton>
          <PadButton label="逆时针 15 度" className="flex-1" onClick={() => rotate(-15)}>
            −15°
          </PadButton>
          <span className="min-w-[48px] text-center text-[15px] font-semibold tabular-nums">{Math.round(item.rotation)}°</span>
          <PadButton label="顺时针 15 度" className="flex-1" onClick={() => rotate(15)}>
            +15°
          </PadButton>
          <PadButton label="顺时针 90 度" className="flex-1" onClick={() => rotate(90)}>
            90° ⟳
          </PadButton>
        </div>
      )}

      {tab === 'size' && (
        <div className="flex flex-col gap-1.5">
          {cat?.presets && (
            <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none]">
              {cat.presets.map((p) => (
                <Chip key={p.label} on={p.w === item.w && p.d === item.d} onClick={() => onPatch({ w: p.w, d: p.d, h: p.h })}>
                  {p.label}
                </Chip>
              ))}
            </div>
          )}
          <Stepper label="宽" value={item.w} min={300} max={6000} step={50} onChange={(w) => onPatch({ w })} />
          <Stepper label="深" value={item.d} min={100} max={3000} step={50} onChange={(d) => onPatch({ d })} />
          <Stepper label="高" value={item.h} min={10} max={3000} step={50} onChange={(h) => onPatch({ h })} />
        </div>
      )}
    </div>
  );
}
