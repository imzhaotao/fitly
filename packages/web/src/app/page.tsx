import { getImageProps } from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { db } from '@/lib/supabase';
import { readWorkspace } from '@/lib/workspace';
import { TEMPLATES } from '@/plan/templates';
import { TemplateButton } from './TemplateButton';

export const dynamic = 'force-dynamic';

/** 示例户型图（scripts/gen-sample-plans.py 生成的原创布局） */
const SAMPLES = [
  { id: 'a', name: '一室一厅', area: '约 48㎡' },
  { id: 'b', name: '两室一厅', area: '约 76㎡' },
  { id: 'c', name: '三室两厅', area: '约 108㎡' },
];

async function myPlans() {
  const ws = await readWorkspace();
  if (!ws) return [];
  const { data } = await db()
    .from('plans')
    .select('id, name, updated_at')
    .eq('workspace_id', ws)
    .order('updated_at', { ascending: false })
    .limit(10);
  return data ?? [];
}

/** 模板卡片上的示意小图：左侧客餐厅，右侧厨房与卧室 */
function Thumb({ id }: { id: string }) {
  return (
    <div className="relative h-[150px] overflow-hidden rounded-[10px] bg-[#e9e2d6]">
      <div className="absolute inset-y-0 left-[54%] w-px bg-[#d9d0c2]" />
      <div className="absolute left-[54%] right-0 top-1/2 h-px bg-[#d9d0c2]" />
      {id === 'kids' ? (
        <>
          <div className="absolute left-[10%] top-1/2 h-[38%] w-[12%] rounded-md bg-[#8a9a8c]" />
          <div className="absolute left-[30%] top-[48%] h-[40%] w-[22%] rounded-xl bg-[#9fb0a3]" />
        </>
      ) : (
        <>
          <div className="absolute left-[10%] top-[45%] h-[45%] w-[14%] rounded-md bg-[#c9bba8]" />
          <div className="absolute left-[24%] top-[72%] h-[18%] w-[9%] rounded-md bg-[#c9bba8]" />
          <div className="absolute left-[50%] top-1/2 h-[35%] w-[4%] rounded-md bg-[#a67c52]" />
        </>
      )}
    </div>
  );
}

async function MyPlans() {
  const plans = await myPlans().catch(() => []);
  if (plans.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 mt-7 text-[17px] font-semibold">我的方案</h2>
      <ul className="m-0 list-none divide-y divide-line rounded-xl bg-panel p-0">
        {plans.map((p) => (
          <li key={p.id} className="flex justify-between gap-3 px-3.5 py-3">
            <Link href={`/plan/${p.id}`}>{p.name}</Link>
            <span className="text-xs text-muted">{new Date(p.updated_at).toLocaleString('zh-CN', { hour12: false })}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * 首屏：示例客厅的真实渲染截图（/try?shot=1 生成，见 scripts/capture-showroom.sh），
 * 主入口直接进入可交互的示例客厅，上传户型图作为第二入口。
 */
function Hero() {
  const alt = '示例客厅的 3D 实时渲染：暖橡木地板、2.4 米布沙发、茶几与南向大窗';
  // 各自带 sizes：桌面图占右侧 7/12 栏（容器 980 − 两侧 16 − 栏距 40），窄屏图占满内容宽。
  // 不用 preload（<link> 不带 media，会让桌面也下载窄屏图）；首屏用 eager + 高优先级，浏览器只取命中的那一个 source。
  const wideSizes = '(min-width: 1012px) 530px, calc(58vw - 42px)';
  const narrowSizes = 'calc(100vw - 32px)';
  const {
    props: { srcSet: wide },
  } = getImageProps({ alt, sizes: wideSizes, src: '/showroom/hero-wide.jpg', width: 2400, height: 1500, quality: 75 });
  const { props: img } = getImageProps({
    alt,
    sizes: narrowSizes,
    src: '/showroom/hero-narrow.jpg',
    width: 780,
    height: 1040,
    quality: 75,
    loading: 'eager',
    fetchPriority: 'high',
  });
  return (
    <section className="grid gap-x-10 gap-y-4 pt-5 [grid-template-areas:'t'_'f'_'c'] desk:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] desk:items-end desk:pt-10 desk:[grid-template-areas:'t_f'_'c_f']">
      <div className="[grid-area:t] desk:self-end">
        <h1 className="m-0 text-[clamp(28px,3.6vw,42px)] font-extrabold leading-[1.15] tracking-tight">
          <span className="whitespace-nowrap">买之前，</span>
          <br />
          <span className="whitespace-nowrap">先在你家 3D 试一下</span>
        </h1>
        <p className="mb-0 mt-3 max-w-[440px] text-[15px] leading-relaxed text-muted">
          拖动沙发、改尺寸，挡门、挡插座、过道太窄会在你摆的那一刻按实际尺寸算出来。
        </p>
      </div>

      <figure className="relative m-0 overflow-hidden rounded-[20px] bg-[#e9e2d6] shadow-card [grid-area:f]">
        <picture>
          <source media="(min-width: 900px)" srcSet={wide} sizes={wideSizes} />
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <img {...img} className="block aspect-[3/4] h-auto max-h-[50dvh] w-full object-cover desk:aspect-[8/5] desk:max-h-none" />
        </picture>
        <figcaption className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/92 px-2.5 py-1 text-xs font-semibold text-ink shadow-float backdrop-blur">
          示例客厅 4.2 × 5.6 m
        </figcaption>
      </figure>

      <div className="flex flex-col gap-2.5 [grid-area:c] desk:self-start desk:pb-2">
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/try"
            className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-ink px-4 text-[15px] desk:gap-2 desk:px-5 font-semibold text-white no-underline shadow-card transition-transform active:scale-[0.98] desk:flex-none"
          >
            试摆示例客厅 <span aria-hidden>→</span>
          </Link>
          <Link
            href="/trace"
            className="inline-flex h-12 flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-line bg-panel px-4 text-[15px] desk:px-5 text-ink no-underline transition-transform active:scale-[0.98] desk:flex-none"
          >
            上传我家户型图
          </Link>
        </div>
        <p className="m-0 text-xs text-muted">示例不用登录、不会保存；想留着继续改，进去后点“存为方案”。</p>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-[980px] px-4 pb-12 pt-5">
      <header className="flex items-center justify-between">
        <span className="text-lg font-extrabold tracking-wide">Fitly</span>
      </header>

      <Hero />

      <section>
        <h2 className="mb-3 mt-10 text-[17px] font-semibold">用你家的户型图开始</h2>
        <Link
          href="/trace"
          className="flex items-center gap-3 rounded-2xl bg-ink p-4 text-white no-underline shadow-card"
        >
          <span className="text-3xl">📐</span>
          <span className="flex-1">
            <strong className="block">上传户型图，自动识别墙和房间</strong>
            <span className="text-[13px] text-white/70">售楼处、中介给的平面图都可以。自动读尺寸、识别墙和房间名，几分钟生成你家的 3D 户型；图片只在你的浏览器里处理。</span>
          </span>
          <span className="text-white/70">›</span>
        </Link>
        <div className="mt-3">
          <span className="text-xs text-muted">手边没有户型图？点一张示例看看效果：</span>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            {SAMPLES.map((x) => (
              <Link key={x.id} href={`/trace?sample=${x.id}`} className="overflow-hidden rounded-xl bg-panel no-underline shadow-card transition-opacity active:opacity-60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/samples/plan-${x.id}-thumb.jpg`} alt={x.name} className="block aspect-square w-full object-cover" loading="lazy" />
                <span className="block px-2 py-1.5 text-[13px]">
                  {x.name}
                  <span className="ml-1 text-xs text-muted">{x.area}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 mt-7 text-[17px] font-semibold">没有户型图？从一套设计模板开始</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-4">
          {TEMPLATES.filter((t) => !t.hidden).map((t) => (
            <div key={t.id} className="flex flex-col gap-2 rounded-2xl bg-panel p-3.5 shadow-card">
              <Thumb id={t.id} />
              <h3 className="mb-0 mt-1 text-base font-semibold">{t.name}</h3>
              <p className="m-0 text-[13px] text-muted">{t.summary}</p>
              <div className="flex flex-wrap gap-1.5">
                {t.tags.map((x) => (
                  <span key={x} className="rounded-full bg-soft-2 px-[7px] py-px text-[11px] text-muted">
                    {x}
                  </span>
                ))}
              </div>
              <div className="mt-auto">
                <TemplateButton templateId={t.id} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">户型：客餐厅 + 厨房 + 卧室，开间、进深都能改；墙上的插座、燃气点位可以改成你家实测的高度。</p>
      </section>


      {/* “我的方案”要查数据库，单独流式加载，不挡住页面其他部分 */}
      <Suspense fallback={<div className="mt-7 h-[120px] animate-pulse rounded-xl bg-soft-2" />}>
        <MyPlans />
      </Suspense>

      <footer className="mt-10 text-xs text-muted">
        Fitly 只做软装与家具布局试装。涉及水电、燃气、防水的提醒只给检查项和提问清单，实际施工以现场师傅、物业或燃气公司确认为准。
      </footer>
    </div>
  );
}
