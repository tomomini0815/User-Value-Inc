import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ExternalLink, Maximize2, Monitor, Smartphone, Sparkles, X } from 'lucide-react';
import { AI_DEMO_CATEGORIES, AI_DEMOS } from '../constants';
import { AIDemoCategoryId, AIDemoItem, PageId } from '../types';

interface AIDemoShowcaseProps {
  onNavigate?: (page: PageId) => void;
  sectionLabel?: string;
  compact?: boolean;
}

const prefetchedUrls = new Set<string>();
const prefetchDemo = (url: string) => {
  if (!url || prefetchedUrls.has(url)) return;
  prefetchedUrls.add(url);
  try {
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = url;
    document.head.appendChild(link);
  } catch {
    // ignore prefetch errors
  }
};

const withPreviewParam = (url: string) =>
  url.includes('?') ? `${url}&preview=1` : `${url}?preview=1`;

const LazyDemoFrame: React.FC<{
  src: string;
  title: string;
  subtitle?: string;
  paused: boolean;
  isMobile: boolean;
  mobileActive: boolean;
  accentColor?: string;
}> = ({ src, title, subtitle, paused, isMobile, mobileActive, accentColor }) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const [desktopInView, setDesktopInView] = useState(false);

  useEffect(() => {
    if (isMobile) {
      setDesktopInView(false);
      return;
    }

    const el = hostRef.current;
    if (!el) return;

    const previewUrl = withPreviewParam(src);
    const preObs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          prefetchDemo(previewUrl);
          preObs.disconnect();
        }
      },
      { rootMargin: '900px 0px' }
    );
    preObs.observe(el);

    const obs = new IntersectionObserver(
      (entries) => {
        setDesktopInView(entries.some((e) => e.isIntersecting));
      },
      { rootMargin: '420px 0px' }
    );
    obs.observe(el);
    return () => {
      preObs.disconnect();
      obs.disconnect();
    };
  }, [src, isMobile]);

  const shouldMount = !paused && (isMobile ? mobileActive : desktopInView);
  const accent = accentColor || '#0ea5e9';
  const previewSrc = withPreviewParam(src);

  return (
    <div
      ref={hostRef}
      onPointerEnter={() => prefetchDemo(src)}
      className="w-full h-full relative overflow-hidden"
      style={{
        background: `radial-gradient(circle at 50% 40%, ${accent}44 0%, ${accent}14 48%, #050e20 85%)`,
      }}
    >
      {/* Lightweight ambient backdrop visible while off-center on mobile or during initial paint */}
      {!shouldMount && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center pointer-events-none">
          <span className="font-sans text-xl font-medium tracking-[-0.02em] text-white/90">
            {title}
          </span>
          {subtitle && (
            <span className="mt-1 text-xs text-[rgba(224,242,254,0.7)] max-w-[230px] line-clamp-1">
              {subtitle}
            </span>
          )}
        </div>
      )}

      {shouldMount && (
        <iframe
          src={previewSrc}
          title={title}
          tabIndex={-1}
          className={
            isMobile
              ? 'w-full h-full border-0 pointer-events-none select-none'
              : 'w-[250%] h-[250%] origin-top-left scale-[0.4] border-0 pointer-events-none select-none'
          }
        />
      )}
    </div>
  );
};

const AIDemoShowcase: React.FC<AIDemoShowcaseProps> = ({
  onNavigate,
  sectionLabel = '// 04 AI SHOWCASE ｜ AIで作れるもの',
  compact = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<AIDemoCategoryId>('all');
  const [previewDemo, setPreviewDemo] = useState<AIDemoItem | null>(null);
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches
      : false
  );
  const [activeMobileIds, setActiveMobileIds] = useState<string[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches);
    };
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: AI_DEMOS.length };
    for (const demo of AI_DEMOS) {
      map[demo.category] = (map[demo.category] || 0) + 1;
    }
    return map;
  }, []);

  const filteredDemos = useMemo(() => {
    if (selectedCategory === 'all') return AI_DEMOS;
    return AI_DEMOS.filter((demo) => demo.category === selectedCategory);
  }, [selectedCategory]);

  // On mobile, keep up to 2 lightweight live demo iframes mounted (the visible card + the immediate next card)
  // so scrolling feels instant while staying safely under iOS Safari / WebKit memory limits.
  useEffect(() => {
    if (!isMobile) {
      setActiveMobileIds([]);
      return;
    }

    let timer: number | undefined;
    const pickActiveCards = () => {
      const container = gridRef.current;
      if (!container) return;
      const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-demo-card]'));
      const vh = window.innerHeight || 800;
      const midY = vh * 0.5;
      const candidates: Array<{ id: string; dist: number; idx: number }> = [];

      cards.forEach((card, idx) => {
        const rect = card.getBoundingClientRect();
        // Consider cards within viewport + 280px ahead so the next card pre-renders just before entry
        if (rect.bottom < -120 || rect.top > vh + 280) return;
        const center = (rect.top + rect.bottom) * 0.5;
        const id = card.dataset.demoCard;
        if (id) candidates.push({ id, dist: Math.abs(center - midY), idx });
      });

      candidates.sort((a, b) => a.dist - b.dist);
      const nextIds = candidates.slice(0, 2).map((c) => c.id);

      // Prefetch the immediate next card's HTML so it appears right away as the user scrolls down
      if (candidates.length > 0) {
        const maxIdx = Math.max(...candidates.slice(0, 2).map((c) => c.idx));
        const upcoming = filteredDemos[maxIdx + 1];
        if (upcoming) prefetchDemo(withPreviewParam(upcoming.demoUrl));
      }

      setActiveMobileIds((prev) =>
        prev.length === nextIds.length && prev.every((id, i) => id === nextIds[i]) ? prev : nextIds
      );
    };

    const schedulePick = () => {
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(pickActiveCards, 35);
    };

    pickActiveCards();
    window.addEventListener('scroll', schedulePick, { passive: true });
    window.addEventListener('resize', schedulePick);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('scroll', schedulePick);
      window.removeEventListener('resize', schedulePick);
    };
  }, [isMobile, selectedCategory, filteredDemos]);

  // Silently prefetch the first 4 demo preview documents during idle time right after landing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      AI_DEMOS.slice(0, isMobile ? 2 : 4).forEach((d) => prefetchDemo(withPreviewParam(d.demoUrl)));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isMobile]);

  const activeCategoryLabel =
    AI_DEMO_CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? 'すべて';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (previewDemo) {
      setViewportMode('desktop');
      document.documentElement.dataset.demoModalOpen = '1';
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = 'hidden';
    } else {
      delete document.documentElement.dataset.demoModalOpen;
      if (dialog.open) {
        dialog.close();
      }
      document.body.style.overflow = '';
    }
    return () => {
      delete document.documentElement.dataset.demoModalOpen;
      document.body.style.overflow = '';
    };
  }, [previewDemo]);

  return (
    <section
      id="ai-demos"
      className={
        compact
          ? 'scroll-mt-28'
          : 'py-24 md:py-32 relative scroll-mt-28'
      }
    >
      <div className={compact ? '' : 'max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10'}>
        {/* Section Header */}
        <div className="border-b border-[rgba(196,178,255,0.15)] pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="font-mono text-xs text-[#38bdf8] tracking-[0.2em] uppercase mb-3 flex items-center gap-2">
              <Sparkles size={14} className="text-[#7dd3fc]" />
              <span>{sectionLabel}</span>
            </div>
            <h2 className="font-sans text-[clamp(24px,6.4vw,48px)] font-light text-[#f0f9ff] tracking-[-0.028em] leading-[1.15] whitespace-nowrap">
              AIで作れる<span className="nl-serif text-[#38bdf8] text-[1.15em] mx-1">interactive</span>デモ。
            </h2>
          </div>
          <p className="font-sans text-sm md:text-[16px] text-[rgba(236,232,255,0.72)] max-w-md leading-relaxed">
            AI駆動型開発とUI設計を掛け合わせると、ここまでのリッチな表現や動くプロトタイプを短期間で形にできます。業種タブから気になるデモをお試しください。
          </p>
        </div>

        {/* Industry Filter Tabs */}
        <div
          role="tablist"
          aria-label="業種別フィルター"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 mb-8"
        >
          {AI_DEMO_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id;
            const count = counts[category.id] || 0;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(category.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-[10px] text-xs sm:text-sm font-sans font-medium whitespace-nowrap border transition-all duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8] ${
                  isSelected
                    ? 'bg-[#0ea5e9] text-white border-[rgba(186,230,253,0.45)] shadow-[0_8px_24px_rgba(14,165,233,0.4)]'
                    : 'bg-[rgba(56,189,248,0.1)] text-[rgba(224,242,254,0.78)] border-[rgba(186,230,253,0.2)] backdrop-blur-md hover:border-[rgba(186,230,253,0.4)] hover:text-white hover:bg-[rgba(56,189,248,0.18)]'
                }`}
              >
                <span>{category.label}</span>
                <span
                  className={`font-mono text-[11px] px-1.5 py-0.2 rounded-md ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[rgba(170,150,255,0.14)] text-[#c9b4ff]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Demo Cards Grid */}
        {filteredDemos.length > 0 ? (
          <div ref={gridRef} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredDemos.map((demo) => (
              <article
                key={demo.id}
                data-demo-card={demo.id}
                className="group relative rounded-2xl nl-glass nl-glass-hover transition-all duration-300 overflow-hidden flex flex-col hover:-translate-y-1"
              >
                {/* Live Preview Frame */}
                <div
                  onClick={() => setPreviewDemo(demo)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setPreviewDemo(demo);
                    }
                  }}
                  aria-label={`${demo.title} のインタラクティブデモを拡大表示`}
                  className="relative w-full aspect-[16/10] bg-[#0b0626] overflow-hidden border-b border-[rgba(205,190,255,0.16)] cursor-pointer"
                >
                  {/* Scaled desktop iframe preview (mounted only when visible and modal closed to avoid WebGL context exhaustion) */}
                  <LazyDemoFrame
                    src={demo.demoUrl}
                    title={demo.title}
                    subtitle={demo.subtitle}
                    paused={previewDemo !== null}
                    isMobile={isMobile}
                    mobileActive={activeMobileIds.includes(demo.id)}
                    accentColor={demo.accentColor}
                  />

                  {/* Top overlay badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#0d0830]/85 border border-[rgba(205,190,255,0.28)] text-[11px] font-sans font-medium text-[#f4f2ff] backdrop-blur-md">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#5ee6a8] shadow-[0_0_8px_#5ee6a8] nl-live-dot" />
                      {demo.categoryLabel}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#0d0830]/80 border border-[rgba(205,190,255,0.2)] text-[10px] font-mono text-[rgba(236,232,255,0.85)] backdrop-blur-md">
                      {demo.buildEstimate}
                    </span>
                  </div>

                  {/* Hover play / expand CTA */}
                  <div className="absolute inset-0 bg-[#0d0830]/0 group-hover:bg-[#0d0830]/35 transition-colors duration-300 flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#14163f] font-sans text-xs sm:text-sm font-semibold shadow-[0_10px_30px_rgba(8,3,30,0.5)]">
                      <Maximize2 size={15} />
                      <span>インタラクティブデモを開く</span>
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col gap-4 flex-grow">
                  <div>
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-sans text-2xl font-medium tracking-[-0.02em] text-[#f4f2ff] group-hover:text-white transition-colors">
                        {demo.title}
                      </h3>
                      <span className="font-mono text-[11px] text-[#8d94ff] uppercase tracking-wider shrink-0">
                        LIVE DEMO
                      </span>
                    </div>
                    <p className="font-sans text-sm font-medium text-[#b9b2ff] mt-1">
                      {demo.subtitle}
                    </p>
                    <p className="font-sans text-xs sm:text-sm text-[rgba(236,232,255,0.72)] leading-relaxed mt-2.5">
                      {demo.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-auto">
                    {demo.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-[rgba(170,150,255,0.1)] border border-[rgba(190,170,255,0.14)] text-[rgba(236,232,255,0.78)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Card Footer Actions */}
                  <div className="pt-4 border-t border-[rgba(196,178,255,0.15)] flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewDemo(demo)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white font-sans text-xs sm:text-sm font-medium transition-all shadow-[0_6px_20px_rgba(14,165,233,0.38)] cursor-pointer"
                    >
                      <Maximize2 size={14} />
                      <span>この場でデモを操作</span>
                    </button>

                    <a
                      href={demo.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-medium text-[rgba(236,232,255,0.75)] hover:text-white transition-colors"
                    >
                      <span>新しいタブで開く</span>
                      <ExternalLink size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}

            {/* Companion "Add / Request Your Industry Demo" card */}
            <div
              className={`rounded-2xl border border-dashed border-[rgba(196,178,255,0.22)] nl-glass p-6 sm:p-8 flex flex-col justify-between gap-6 ${
                filteredDemos.length % 2 === 0 ? 'lg:col-span-2 lg:flex-row lg:items-center' : ''
              }`}
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#8d94ff] bg-[rgba(170,150,255,0.12)] border border-[rgba(190,170,255,0.16)] px-3 py-1 rounded-md">
                  <Sparkles size={12} />
                  MORE DEMOS COMING SOON
                </span>
                <h3 className="font-sans text-xl sm:text-2xl font-normal text-[#f4f2ff] leading-snug">
                  他の業種デモも随時追加中。<br />
                  貴社向けの試作デモもお作りします。
                </h3>
                <p className="font-sans text-sm text-[rgba(236,232,255,0.68)] leading-relaxed">
                  医療・教育など、業界特有のUIや演出をAI駆動開発でスピーディにプロトタイプ化できます。「こんなサイトやアプリは作れる？」という段階からお気軽にご相談ください。
                </p>
              </div>

              <div className="pt-4 lg:pt-0 border-t lg:border-t-0 border-[rgba(196,178,255,0.15)] flex items-center justify-between gap-4 shrink-0">
                <span className="font-mono text-xs text-[rgba(220,214,255,0.45)] lg:hidden">
                  PROTOTYPE / POC
                </span>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        window.sessionStorage.setItem('uv_contact_preset', 'デモ制作相談');
                      } catch {
                        // ignore storage errors
                      }
                      onNavigate('contact');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] border border-[rgba(186,230,253,0.4)] bg-white/[0.04] hover:bg-white/15 text-white font-sans text-xs sm:text-sm font-medium transition-all cursor-pointer"
                  >
                    <span>デモ制作を相談する</span>
                    <ArrowRight size={15} />
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Empty state for categories without demos yet */
          <div className="rounded-2xl border border-dashed border-[rgba(196,178,255,0.22)] nl-glass p-8 sm:p-12 text-center flex flex-col items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-[#8d94ff] bg-[rgba(170,150,255,0.12)] border border-[rgba(190,170,255,0.16)] px-3 py-1 rounded-md">
              <Sparkles size={13} />
              COMING SOON
            </span>
            <h3 className="font-sans text-lg sm:text-xl font-medium text-[#f4f2ff]">
              「{activeCategoryLabel}」のAIデモを現在準備中です
            </h3>
            <p className="font-sans text-sm text-[rgba(236,232,255,0.68)] max-w-md leading-relaxed">
              こちらの業種向けデモも順次公開予定です。具体的なご要望があれば、貴社テーマに合わせた試作デモをご提案できます。
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="px-5 py-2.5 rounded-[10px] border border-[rgba(205,190,255,0.25)] bg-white/[0.04] hover:bg-white/10 text-[#f4f2ff] font-sans text-xs sm:text-sm font-medium transition-colors cursor-pointer"
              >
                すべてのデモを見る
              </button>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      window.sessionStorage.setItem('uv_contact_preset', 'デモ制作相談');
                    } catch {
                      // ignore storage errors
                    }
                    onNavigate('contact');
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white font-sans text-xs sm:text-sm font-medium transition-all cursor-pointer"
                >
                  <span>この業種で相談する</span>
                  <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Fullscreen Preview Modal */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setPreviewDemo(null);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) {
            setPreviewDemo(null);
          }
        }}
        className="backdrop:bg-black/80 backdrop:backdrop-blur-md bg-transparent p-2 sm:p-4 md:p-6 m-auto max-w-[96vw] w-[1400px] max-h-[94vh] h-[90vh] overflow-visible open:flex flex-col"
      >
        {previewDemo && (
          <div className="w-full h-full rounded-2xl border border-cyan-400/35 bg-[#040913] shadow-[0_30px_100px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-cyan-500/20 bg-[#03070d] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-400/35 text-[11px] font-sans font-semibold text-cyan-200 shrink-0">
                  {previewDemo.categoryLabel}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-base sm:text-lg font-bold text-white truncate">
                    {previewDemo.title}
                    <span className="font-sans text-xs font-normal text-slate-400 ml-2 hidden sm:inline">
                      — {previewDemo.subtitle}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Desktop / Mobile preview switch */}
                <div className="hidden sm:flex items-center rounded-full border border-cyan-500/25 bg-[#050c18] p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewportMode('desktop')}
                    aria-label="デスクトップ表示"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                      viewportMode === 'desktop'
                        ? 'bg-cyan-400 text-black font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Monitor size={13} />
                    <span>PC</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewportMode('mobile')}
                    aria-label="モバイル表示"
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                      viewportMode === 'mobile'
                        ? 'bg-cyan-400 text-black font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Smartphone size={13} />
                    <span>SP</span>
                  </button>
                </div>

                <a
                  href={previewDemo.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-200 text-xs font-sans font-semibold transition-colors"
                >
                  <span className="hidden sm:inline">別タブで開く</span>
                  <ExternalLink size={13} />
                </a>

                <button
                  type="button"
                  onClick={() => setPreviewDemo(null)}
                  aria-label="プレビューを閉じる"
                  className="w-8 h-8 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 text-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Interactive Iframe Area */}
            <div className="flex-grow bg-[#02050a] flex items-center justify-center overflow-hidden p-0 sm:p-2">
              <iframe
                key={`${previewDemo.id}-${viewportMode}`}
                src={previewDemo.demoUrl}
                title={`${previewDemo.title} インタラクティブデモ`}
                className={
                  viewportMode === 'mobile'
                    ? 'w-[390px] max-w-full h-full rounded-2xl border border-cyan-500/30 shadow-2xl bg-black'
                    : 'w-full h-full rounded-lg border-0 bg-black'
                }
              />
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};

export default AIDemoShowcase;
