import type { Metadata } from 'next';
import Editor from '@/editor/Editor';
import { createShowroomPlan, SHOWROOM_CAMERA } from '@/plan/showroom';

export const metadata: Metadata = {
  title: '试摆示例客厅 · Fitly',
  description: '一间 4.2 × 5.6 m 的暖橡木客厅：拖动沙发、改尺寸、看净空与挡插座提醒。示例不会保存，可一键存为自己的方案。',
};

/**
 * 本地交互样板：方案在浏览器内存里，不读写数据库、不发埋点。
 * ?shot=1 只渲染 3D 画面，用于生成首页静态预览图。
 */
export default async function TryPage({ searchParams }: { searchParams: Promise<{ shot?: string; az?: string; el?: string; d?: string }> }) {
  const { shot, az, el, d } = await searchParams;
  // 截图时可用 ?az=&el=（度）&d=（距离系数）微调机位，默认使用样板间的展示机位
  const num = (v: string | undefined, d: number) => (v != null && Number.isFinite(Number(v)) ? Number(v) : d);
  const camera = {
    ...SHOWROOM_CAMERA,
    azimuthDeg: num(az, SHOWROOM_CAMERA.azimuthDeg),
    elevationDeg: num(el, SHOWROOM_CAMERA.elevationDeg),
    distance: num(d, SHOWROOM_CAMERA.distance),
  };
  return <Editor planId="showroom-local" initialPlan={createShowroomPlan()} canEdit mode="local" showcase={camera} capture={shot === '1'} />;
}
