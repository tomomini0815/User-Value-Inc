import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { PageId } from '../types';
import { PROJECTS } from '../constants';
import AIDemoShowcase from '../components/AIDemoShowcase';
import { BrandMark } from '../components/BrandLogo';

interface HomeProps {
  onNavigate: (page: PageId) => void;
}

/* Deterministic seeded chart generator (Nectarline §8.2) */
const buildSeries = (n: number, seed: number, base: number, amp: number, trend: number) => {
  let s = seed;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280;
    const v = base + (trend * i) / (n - 1) + Math.sin(i * 0.9 + seed) * amp * 0.5 + (r - 0.5) * amp;
    out.push(v);
  }
  return out;
};

const smoothPath = (pts: [number, number][]) => {
  if (!pts.length) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = ((x0 + x1) / 2).toFixed(1);
    d += ` C ${mx} ${y0.toFixed(1)}, ${mx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
};

const BRIEF_CODE = `{
  "studio": "user-value.inc",
  "mode": "ai-accelerated-craft",
  "sprint_days": 14,
  "deliverables": [{
    "id": "uv.product.01",
    "stack": ["React", "TypeScript", "WebGL"],
    "design": {
      "system": "glass-minimal",
      "prototype": "interactive",
      "quality": { "review": "human-led" }
    }
  }]
}`;

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const dashRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);

  const [dashVisible, setDashVisible] = useState(false);
  const [stepsVisible, setStepsVisible] = useState(false);
  const [typedCode, setTypedCode] = useState('');
  const [codeStarted, setCodeStarted] = useState(false);
  const [activeRange, setActiveRange] = useState<'7D' | '30D' | '90D'>('30D');

  const reducedMotion =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Intersection observers for dashboard draw-in, steps highlight, and code typing */
  useEffect(() => {
    if (reducedMotion) {
      setDashVisible(true);
      setStepsVisible(true);
      setTypedCode(BRIEF_CODE);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (entry.target === dashRef.current) setDashVisible(true);
          if (entry.target === stepsRef.current) setStepsVisible(true);
          if (entry.target === codeRef.current) setCodeStarted(true);
        });
      },
      { threshold: 0.2 }
    );

    if (dashRef.current) obs.observe(dashRef.current);
    if (stepsRef.current) obs.observe(stepsRef.current);
    if (codeRef.current) obs.observe(codeRef.current);
    return () => obs.disconnect();
  }, [reducedMotion]);

  /* Typewriter loop for project_brief.json */
  useEffect(() => {
    if (!codeStarted || reducedMotion) return;
    let i = 0;
    let timer: number;

    const tick = () => {
      if (i <= BRIEF_CODE.length) {
        setTypedCode(BRIEF_CODE.slice(0, i));
        const ch = BRIEF_CODE[i - 1];
        i++;
        timer = window.setTimeout(tick, ch === '\n' ? 120 : 22);
      } else {
        timer = window.setTimeout(() => {
          i = 0;
          setTypedCode('');
          tick();
        }, 3200);
      }
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [codeStarted, reducedMotion]);

  /* Deterministic chart paths */
  const charts = useMemo(() => {
    const sparks = [
      { label: '開発スピード', value: '3.2x', delta: '+42%', up: true, color: '#38bdf8', data: buildSeries(14, 3, 20, 7, 10) },
      { label: 'UI満足度', value: '98.4%', delta: '+4.8pt', up: true, color: '#22d3ee', data: buildSeries(14, 7, 18, 6, 9) },
      { label: '初期構築期間', value: '14日〜', delta: '−60%', up: false, color: '#60a5fa', data: buildSeries(14, 11, 22, 6, -6) },
      { label: '稼働プロダクト', value: '24+', delta: '+5', up: true, color: '#34d399', data: buildSeries(14, 5, 12, 4, 14) },
    ].map((sp) => {
      const min = Math.min(...sp.data);
      const max = Math.max(...sp.data);
      const pts: [number, number][] = sp.data.map((v, idx) => [
        (idx * 200) / 13,
        28 - ((v - min) / Math.max(max - min, 1)) * 24,
      ]);
      const line = smoothPath(pts);
      return { ...sp, line, area: `${line} L 200 30 L 0 30 Z` };
    });

    const spend = buildSeries(30, 2, 90, 26, 60);
    const win = buildSeries(30, 9, 70, 22, 30);
    const maxV = Math.max(...spend, ...win) + 10;
    const toPts = (arr: number[]): [number, number][] =>
      arr.map((v, i) => [(i * 600) / 29, 190 - 12 - (v / maxV) * 160]);
    const spendPts = toPts(spend);
    const winPts = toPts(win);
    const spendLine = smoothPath(spendPts);
    const winLine = smoothPath(winPts);

    return {
      sparks,
      spendLine,
      spendArea: `${spendLine} L 600 190 L 0 190 Z`,
      winLine,
      winArea: `${winLine} L 600 190 L 0 190 Z`,
      marker: spendPts[22],
    };
  }, []);

  const formatMix = [
    { name: 'Web Apps / SaaS', val: 38, color: '#38bdf8' },
    { name: 'UI/UX Design', val: 27, color: '#60a5fa' },
    { name: 'AI-Driven MVP', val: 19, color: '#22d3ee' },
    { name: 'Mobile Apps', val: 10, color: '#34d399' },
    { name: 'Interactive LP', val: 6, color: '#93c5fd' },
  ];

  const scrollToStudio = () => {
    document.getElementById('studio')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToDemos = () => {
    document.getElementById('ai-showcase')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative w-full text-[#f4f2ff]">
      {/* ============================================================
          8.1 HERO — Full viewport with masked headline & scroll card
      ============================================================ */}
      <section
        id="hero"
        className="relative z-10 min-h-[100svh] flex flex-col justify-end px-5 sm:px-8 md:px-14 lg:px-16 pb-8 sm:pb-12 md:pb-14 pt-28"
      >
        {/* Bottom-left soft dark readability scrim so hero copy pops crisply over the bright blue pond */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] z-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(3,12,28,0) 0%, rgba(3,12,28,0.46) 52%, rgba(2,9,22,0.78) 100%)',
          }}
        />

        <div className="relative z-10 max-w-[1360px] w-full mx-auto flex flex-col md:flex-row md:items-end justify-between gap-8">
          {/* Left: Headline, Subline, CTA Buttons */}
          <div className="max-w-[740px]">
            <h1 className="font-normal sm:font-light text-[clamp(52px,14vw,86px)] leading-[0.94] tracking-[-0.028em] text-white drop-shadow-[0_4px_24px_rgba(2,10,28,0.62)]">
              <span className="block overflow-hidden pb-1.5 whitespace-nowrap">
                <motion.span
                  initial={{ opacity: 0, y: '105%' }}
                  animate={{ opacity: 1, y: '0%' }}
                  transition={{ duration: 1.05, delay: 0.2, ease: [0.2, 0.75, 0.2, 1] }}
                  className="block"
                >
                  Crafting
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-1.5 whitespace-nowrap">
                <motion.span
                  initial={{ opacity: 0, y: '105%' }}
                  animate={{ opacity: 1, y: '0%' }}
                  transition={{ duration: 1.05, delay: 0.34, ease: [0.2, 0.75, 0.2, 1] }}
                  className="block"
                >
                  User Value
                </motion.span>
              </span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.58, ease: [0.2, 0.75, 0.2, 1] }}
              className="mt-4 text-[19px] sm:text-[22px] md:text-[24px] font-medium text-white tracking-[-0.005em] drop-shadow-[0_2px_14px_rgba(2,10,28,0.65)]"
            >
              Digital Product Studio<sup className="text-[0.55em] ml-0.5">®</sup>
              <span className="block text-[15px] sm:text-[17px] text-[#e0f2fe] mt-2 font-normal leading-relaxed">
                Webサイト・LP制作、アプリ開発、UI/UXデザイン、AI駆動型MVPをひとつの静かなスタジオで。
              </span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.7, ease: [0.2, 0.75, 0.2, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <button
                type="button"
                onClick={scrollToDemos}
                className="inline-flex items-center justify-center h-[48px] px-5 rounded-[11px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white text-[15px] font-medium shadow-[0_8px_26px_rgba(14,165,233,0.4)] hover:shadow-[0_10px_34px_rgba(56,189,248,0.55)] hover:-translate-y-0.5 transition-all duration-250 cursor-pointer"
              >
                動くデモを見る
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pricing')}
                className="inline-flex items-center justify-center h-[48px] px-5 rounded-[11px] border border-[rgba(186,230,253,0.42)] bg-white/[0.04] hover:bg-white/[0.12] text-[#f0f9ff] text-[15px] font-medium backdrop-blur-md hover:-translate-y-0.5 transition-all duration-250 cursor-pointer"
              >
                料金の目安を見る
              </button>
            </motion.div>
          </div>

          {/* Right: Translucent Iridescent Soap-Bubble Scroll Cue */}
          <motion.button
            type="button"
            onClick={scrollToStudio}
            aria-label="Scroll down and discover"
            initial={{ opacity: 0, scale: 0.78, y: 18 }}
            animate={{
              opacity: 1,
              y: [0, -11, 0, -5, 0],
              scaleX: [1, 1.038, 0.972, 1.02, 1],
              scaleY: [1, 0.968, 1.032, 0.985, 1],
            }}
            transition={{
              opacity: { duration: 0.85, delay: 0.75, ease: [0.2, 0.75, 0.2, 1] },
              y: { duration: 4.2, delay: 1.1, repeat: Infinity, ease: 'easeInOut' },
              scaleX: { duration: 4.2, delay: 1.1, repeat: Infinity, ease: 'easeInOut' },
              scaleY: { duration: 4.2, delay: 1.1, repeat: Infinity, ease: 'easeInOut' },
            }}
            whileHover={{ scale: 1.08, transition: { type: 'spring', stiffness: 320, damping: 14 } }}
            whileTap={{ scale: 0.93, transition: { type: 'spring', stiffness: 400, damping: 16 } }}
            className="group relative self-end w-[118px] h-[118px] sm:w-[152px] sm:h-[152px] flex items-center justify-center rounded-full text-white cursor-pointer shrink-0 backdrop-blur-[2px] border border-[rgba(224,242,254,0.48)]"
            style={{
              background:
                'radial-gradient(circle at 30% 26%, rgba(255,255,255,0.42) 0%, rgba(186,230,253,0.16) 24%, rgba(56,189,248,0.05) 56%, rgba(165,243,252,0.13) 82%, rgba(224,242,254,0.32) 100%)',
              boxShadow:
                'inset 0 0 18px rgba(255,255,255,0.42), inset 10px 10px 24px rgba(125,211,252,0.28), inset -10px -12px 22px rgba(147,197,253,0.24), 0 12px 34px rgba(14,165,233,0.2), 0 0 18px rgba(224,242,254,0.22)',
            }}
          >
            {/* Soap-bubble glossy specular highlight (top-left) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[14%] left-[19%] w-[28%] h-[13%] rounded-full bg-white/65 blur-[1.5px] -rotate-[34deg]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[28%] left-[14%] w-2 h-2 rounded-full bg-white/80 blur-[0.5px]"
            />
            {/* Bottom-right soft aqua rim bounce reflection */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[13%] right-[17%] w-[24%] h-[9%] rounded-full bg-[rgba(125,211,252,0.45)] blur-[2px] -rotate-[32deg]"
            />

            {/* Rotating Circular Text */}
            <svg
              viewBox="0 0 160 160"
              className="relative w-full h-full animate-[spin_20s_linear_infinite] drop-shadow-[0_1px_6px_rgba(3,18,44,0.45)]"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="heroScrollCirclePath"
                  d="M 80, 80 m -60, 0 a 60,60 0 1,1 120,0 a 60,60 0 1,1 -120,0"
                />
              </defs>
              <text
                fill="#ffffff"
                fontSize="15.5"
                letterSpacing="3.3"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                <textPath href="#heroScrollCirclePath" startOffset="0%">
                  SCROLL DOWN • SCROLL DOWN •
                </textPath>
              </text>
            </svg>

            {/* Pulsing Minimalist Downward Chevron */}
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[58%] flex items-center justify-center"
            >
              <span className="block w-5 h-5 sm:w-6 sm:h-6 border-l-[1.5px] border-b-[1.5px] border-white -rotate-45 drop-shadow-[0_1px_6px_rgba(3,18,44,0.5)] nl-bob" />
            </span>
          </motion.button>
        </div>
      </section>

      {/* ============================================================
          8.2 STUDIO — Statement, 4-col Stats, Animated Dashboard
      ============================================================ */}
      <section id="studio" className="relative z-10 px-4 sm:px-6 md:px-12 lg:px-16 pt-36 md:pt-56 pb-24 md:pb-36">
        <div className="max-w-[1260px] mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
            className="font-light text-[clamp(24px,6.4vw,52px)] leading-[1.16] tracking-[-0.028em] text-[#f0f9ff] max-w-[1100px] mx-auto"
          >
            <span className="block whitespace-nowrap">対話から実装、グロースまで</span>
            <span className="block whitespace-nowrap text-[#38bdf8]">一貫して伴走する</span>
            <span className="block whitespace-nowrap">
              デジタルプロダクト <span className="nl-serif text-[1.12em]">studio.</span>
            </span>
          </motion.h2>

          <p className="mt-5 text-[16px] md:text-[18px] leading-[1.6] text-[rgba(224,242,254,0.74)] max-w-[600px] mx-auto">
            複雑な業務フローや新しい事業アイデアを、迷いなく心地よく使える体験へ。設計・デザイン・最新技術を一つの体制で届けます。
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center justify-center gap-2 h-[48px] px-6 rounded-[11px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white text-[15px] font-medium shadow-[0_8px_26px_rgba(14,165,233,0.38)] hover:shadow-[0_10px_34px_rgba(56,189,248,0.52)] hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <span>アイデア・現状を話してみる</span>
              <ArrowRight size={15} />
            </button>
          </div>

          {/* 4-column Hairline Stats */}
          <div className="mt-16 md:mt-20 max-w-[1060px] mx-auto grid grid-cols-2 md:grid-cols-4 border-y border-[rgba(148,210,255,0.18)] text-left">
            {[
              { num: '14日〜', cap: 'AI駆動型MVPの\n最短立ち上げ期間' },
              { num: '100%', cap: 'ヒアリングから実装まで\n自社メンバーが一貫対応' },
              { num: '5+', cap: '企画・開発・運営する\n自社オリジナルプロダクト' },
              { num: '0%', cap: '不透明な中間マージン\nダイレクトな伴走体制' },
            ].map((st, idx) => (
              <div
                key={st.num}
                className={`p-5 md:p-6 ${
                  idx % 2 === 1 ? 'border-l border-[rgba(148,210,255,0.18)]' : ''
                } ${idx >= 2 ? 'border-t md:border-t-0 md:border-l border-[rgba(148,210,255,0.18)]' : ''}`}
              >
                <div className="font-light text-[30px] md:text-[40px] leading-none tracking-[-0.03em] text-[#f0f9ff]">
                  {st.num}
                </div>
                <p className="mt-2.5 text-[13px] md:text-[14px] leading-[1.45] text-[rgba(186,230,253,0.62)] whitespace-pre-line">
                  {st.cap}
                </p>
              </div>
            ))}
          </div>

          {/* Interactive Product Dashboard Mockup (Nectarline §8.2) */}
          <div
            id="dash"
            ref={dashRef}
            className="mt-16 md:mt-20 max-w-[1220px] mx-auto rounded-2xl border border-[rgba(148,210,255,0.2)] overflow-hidden text-left relative shadow-[0_50px_140px_rgba(2,10,28,0.75),0_0_0_7px_rgba(56,189,248,0.05),inset_0_1px_0_rgba(255,255,255,0.1)]"
            style={{
              background: 'linear-gradient(180deg, rgba(10,30,62,0.84), rgba(6,18,40,0.92))',
              backdropFilter: 'blur(22px)',
            }}
          >
            {/* Top 1px highlight */}
            <div
              className="absolute top-0 left-[10%] right-[10%] h-px pointer-events-none"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(125,211,252,0.75), transparent)' }}
            />

            {/* Dashboard Top Bar */}
            <div className="h-[54px] px-4 md:px-5 flex items-center gap-4 border-b border-[rgba(148,210,255,0.12)] text-[13px]">
              <div className="flex items-center gap-2 font-medium text-[#f0f9ff]">
                <BrandMark className="w-5 h-5 shrink-0" />
                <span>User Value</span>
              </div>
              <div className="hidden md:flex items-center gap-2 text-[rgba(186,230,253,0.52)]">
                <span>Projects</span>
                <span>/</span>
                <span className="text-[#f0f9ff] font-medium">Product Delivery Studio</span>
              </div>
              <div className="flex-1" />
              <div className="hidden lg:flex items-center justify-between w-[220px] h-8 px-3 rounded-lg bg-[rgba(56,189,248,0.08)] border border-[rgba(148,210,255,0.14)] text-[12px] text-[rgba(186,230,253,0.55)]">
                <span className="flex items-center gap-2">
                  <Search size={13} />
                  <span>Search projects</span>
                </span>
                <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06]">⌘K</kbd>
              </div>
              <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-md font-mono text-[11px] text-[rgba(224,242,254,0.86)] bg-[rgba(56,189,248,0.12)] border border-[rgba(148,210,255,0.18)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399] nl-live-dot" />
                Live
              </span>
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold text-white"
                style={{ background: 'linear-gradient(135deg, #0284c7, #38bdf8)' }}
              >
                UV
              </span>
            </div>

            {/* Dashboard Body */}
            <div className="grid grid-cols-1 md:grid-cols-[196px_1fr]">
              {/* Sidebar */}
              <aside className="hidden md:flex flex-col gap-0.5 p-3.5 border-r border-[rgba(148,210,255,0.1)] text-[13px]">
                <div className="font-mono text-[10px] tracking-[0.1em] text-[rgba(186,230,253,0.48)] px-2.5 pb-1.5">
                  WORKSPACE
                </div>
                {[
                  { name: 'Performance', active: true },
                  { name: 'Projects', count: '24' },
                  { name: 'Prototypes', count: '5' },
                  { name: 'Design Sys' },
                ].map((item) => (
                  <div
                    key={item.name}
                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg ${
                      item.active
                        ? 'bg-[rgba(14,165,233,0.18)] text-white shadow-[inset_2px_0_0_#38bdf8]'
                        : 'text-[rgba(224,242,254,0.68)]'
                    }`}
                  >
                    <span>{item.name}</span>
                    {item.count && <span className="font-mono text-[10px] text-[rgba(186,230,253,0.48)]">{item.count}</span>}
                  </div>
                ))}

                <div className="font-mono text-[10px] tracking-[0.1em] text-[rgba(186,230,253,0.48)] px-2.5 pt-4 pb-1.5">
                  CAPABILITIES
                </div>
                {[
                  { name: 'Web Apps', count: 'React' },
                  { name: 'Mobile', count: 'iOS' },
                  { name: 'AI MVP', count: 'Fast' },
                  { name: 'UI Audit', count: 'UX' },
                ].map((item) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between px-2.5 py-2 rounded-lg text-[rgba(224,242,254,0.68)]"
                  >
                    <span>{item.name}</span>
                    <span className="font-mono text-[10px] text-[rgba(186,230,253,0.48)]">{item.count}</span>
                  </div>
                ))}
              </aside>

              {/* Main Panel */}
              <div className="p-4 sm:p-5 space-y-3.5">
                {/* Main Header */}
                <div className="flex flex-wrap items-center gap-3">
                  <h3 className="text-[18px] sm:text-[21px] font-normal tracking-[-0.015em] text-[#f0f9ff]">
                    Studio performance
                  </h3>
                  <span className="hidden sm:inline-flex items-center h-6 px-2.5 rounded-md font-mono text-[11px] text-[#5eead4] bg-[rgba(45,212,191,0.1)] border border-[rgba(45,212,191,0.2)]">
                    ▲ 18.4% delivery velocity
                  </span>
                  <div className="flex-1" />
                  <div className="flex items-center p-0.5 rounded-lg bg-[rgba(56,189,248,0.08)] border border-[rgba(148,210,255,0.14)]">
                    {(['7D', '30D', '90D'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setActiveRange(r)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors cursor-pointer ${
                          activeRange === r ? 'bg-[rgba(56,189,248,0.22)] text-white' : 'text-[rgba(186,230,253,0.58)]'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="hidden sm:inline-flex items-center h-8 px-3.5 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] text-white text-[12px] font-medium transition-colors cursor-pointer"
                  >
                    + 新規相談
                  </button>
                </div>

                {/* KPI Tiles */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
                  {charts.sparks.map((sp, i) => (
                    <div
                      key={sp.label}
                      className="p-3.5 rounded-[10px] bg-[rgba(12,42,84,0.42)] border border-[rgba(148,210,255,0.13)]"
                    >
                      <div className="text-[11px] sm:text-[12px] text-[rgba(186,230,253,0.58)]">{sp.label}</div>
                      <div className="mt-1.5 flex items-baseline justify-between gap-2">
                        <span className="text-[20px] sm:text-[24px] font-normal tracking-[-0.02em] text-[#f0f9ff]">
                          {sp.value}
                        </span>
                        <span
                          className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                            sp.up
                              ? 'text-[#5eead4] bg-[rgba(45,212,191,0.12)]'
                              : 'text-[#7dd3fc] bg-[rgba(56,189,248,0.14)]'
                          }`}
                        >
                          {sp.delta}
                        </span>
                      </div>
                      <svg viewBox="0 0 200 30" preserveAspectRatio="none" className="w-full h-7 mt-2 overflow-visible">
                        <defs>
                          <linearGradient id={`sg-${i}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={sp.color} stopOpacity="0.35" />
                            <stop offset="100%" stopColor={sp.color} stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d={sp.area}
                          fill={`url(#sg-${i})`}
                          style={{
                            opacity: dashVisible ? 1 : 0,
                            transition: 'opacity 1s ease 0.7s',
                          }}
                        />
                        <path
                          d={sp.line}
                          fill="none"
                          stroke={sp.color}
                          strokeWidth="1.6"
                          vectorEffect="non-scaling-stroke"
                          pathLength={1}
                          strokeDasharray={1}
                          strokeDashoffset={dashVisible ? 0 : 1}
                          style={{
                            transition: `stroke-dashoffset 1.6s cubic-bezier(.2,.7,.2,1) ${i * 0.08}s`,
                          }}
                        />
                      </svg>
                    </div>
                  ))}
                </div>

                {/* Chart Row */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.75fr_1fr] gap-3">
                  <div className="p-4 rounded-[10px] bg-[rgba(12,42,84,0.36)] border border-[rgba(148,210,255,0.13)]">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[13px] font-medium text-[rgba(224,242,254,0.82)]">
                        Delivery &amp; UX quality
                      </span>
                      <div className="flex items-center gap-4 text-[11px] text-[rgba(186,230,253,0.6)]">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-[2px] bg-[#38bdf8]" />
                          Velocity
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-[2px] bg-[#2dd4bf]" />
                          UX Score
                        </span>
                      </div>
                    </div>
                    <svg viewBox="0 0 600 190" preserveAspectRatio="none" className="w-full h-[140px] sm:h-[180px]">
                      <defs>
                        <linearGradient id="areaSpend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="areaWin" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.24" />
                          <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[0, 1, 2, 3, 4].map((g) => (
                        <line
                          key={g}
                          x1="0"
                          x2="600"
                          y1={12 + g * 41.5}
                          y2={12 + g * 41.5}
                          stroke="rgba(148,210,255,0.1)"
                          strokeWidth="1"
                        />
                      ))}
                      <path
                        d={charts.spendArea}
                        fill="url(#areaSpend)"
                        style={{ opacity: dashVisible ? 1 : 0, transition: 'opacity 1s ease 0.8s' }}
                      />
                      <path
                        d={charts.winArea}
                        fill="url(#areaWin)"
                        style={{ opacity: dashVisible ? 1 : 0, transition: 'opacity 1s ease 0.9s' }}
                      />
                      <path
                        d={charts.spendLine}
                        fill="none"
                        stroke="#38bdf8"
                        strokeWidth="2"
                        vectorEffect="non-scaling-stroke"
                        pathLength={1}
                        strokeDasharray={1}
                        strokeDashoffset={dashVisible ? 0 : 1}
                        style={{ transition: 'stroke-dashoffset 1.8s cubic-bezier(.2,.7,.2,1)' }}
                      />
                      <path
                        d={charts.winLine}
                        fill="none"
                        stroke="#2dd4bf"
                        strokeWidth="1.6"
                        vectorEffect="non-scaling-stroke"
                        pathLength={1}
                        strokeDasharray={1}
                        strokeDashoffset={dashVisible ? 0 : 1}
                        style={{ transition: 'stroke-dashoffset 1.8s cubic-bezier(.2,.7,.2,1) 0.2s' }}
                      />
                      <g style={{ opacity: dashVisible ? 1 : 0, transition: 'opacity 0.9s ease 0.9s' }}>
                        <line
                          x1={charts.marker[0]}
                          x2={charts.marker[0]}
                          y1="12"
                          y2="178"
                          stroke="rgba(186,230,253,0.3)"
                          strokeDasharray="3 3"
                        />
                        <circle
                          cx={charts.marker[0]}
                          cy={charts.marker[1]}
                          r="4.5"
                          fill="#061a36"
                          stroke="#7dd3fc"
                          strokeWidth="2"
                        />
                      </g>
                    </svg>
                  </div>

                  {/* Format Mix Bars */}
                  <div className="p-4 rounded-[10px] bg-[rgba(12,42,84,0.36)] border border-[rgba(148,210,255,0.13)] flex flex-col justify-between">
                    <span className="text-[13px] font-medium text-[rgba(224,242,254,0.82)]">
                      Capability mix
                    </span>
                    <div className="space-y-3.5 mt-4">
                      {formatMix.map((bar) => (
                        <div key={bar.name}>
                          <div className="flex justify-between text-[12px] mb-1.5">
                            <span className="text-[rgba(224,242,254,0.82)]">{bar.name}</span>
                            <span className="font-mono text-[rgba(186,230,253,0.55)]">{bar.val}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[rgba(148,210,255,0.12)] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: dashVisible ? `${(bar.val / 38) * 100}%` : '0%',
                                background: `linear-gradient(90deg, ${bar.color}, ${bar.color}aa)`,
                                transition: 'width 1.4s cubic-bezier(.2,.7,.2,1)',
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live Projects Table */}
                <div className="rounded-[10px] border border-[rgba(148,210,255,0.13)] overflow-hidden text-[12px]">
                  <div className="grid grid-cols-[2fr_1fr_1fr] md:grid-cols-[2.2fr_1.2fr_1fr_1fr] px-4 py-2.5 bg-[rgba(12,42,84,0.44)] font-mono text-[10.5px] uppercase tracking-[0.06em] text-[rgba(186,230,253,0.58)]">
                    <span>Product</span>
                    <span>Category</span>
                    <span className="hidden md:block">Stack</span>
                    <span>Status</span>
                  </div>
                  {PROJECTS.slice(0, 4).map((proj) => (
                    <a
                      key={proj.id}
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid grid-cols-[2fr_1fr_1fr] md:grid-cols-[2.2fr_1.2fr_1fr_1fr] items-center px-4 py-3 border-t border-[rgba(148,210,255,0.1)] text-[rgba(224,242,254,0.82)] hover:bg-[rgba(56,189,248,0.06)] transition-colors"
                    >
                      <span className="font-medium text-[#f0f9ff] truncate pr-2">{proj.title}</span>
                      <span className="truncate pr-2 text-[rgba(186,230,253,0.65)]">{proj.tags[0]}</span>
                      <span className="hidden md:block font-mono text-[11px] text-[rgba(186,230,253,0.58)]">
                        {proj.tags[1] || 'Web'}
                      </span>
                      <span>
                        <span className="inline-flex items-center gap-1.5 h-5 px-2 rounded font-mono text-[10px] text-[#5eead4] bg-[rgba(45,212,191,0.1)] border border-[rgba(45,212,191,0.2)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] nl-live-dot" />
                          Live
                        </span>
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          8.3 PACKAGES & SERVICES — Typewriter Brief + 3 Cards + Steps
      ============================================================ */}
      <section id="packs" className="relative z-10 px-4 sm:px-6 md:px-12 lg:px-16 py-24 md:py-36">
        <div className="max-w-[1360px] mx-auto">
          {/* Split Row: Headline + Borderless Typewriter Code */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-10 lg:gap-16 items-end mb-14 md:mb-16">
            <div className="flex flex-col">
              <h2 className="font-light text-[clamp(22px,5.6vw,50px)] leading-[1.14] tracking-[-0.028em] text-[#f0f9ff] max-w-[680px]">
                <span className="block whitespace-nowrap">速く描き、丁寧に組み上げ、</span>
                <span className="block whitespace-nowrap">
                  長く愛される <span className="text-[#38bdf8]">product <span className="nl-serif text-[1.15em]">value.</span></span>
                </span>
              </h2>
              <p className="mt-5 text-[16px] md:text-[18px] leading-[1.6] text-[rgba(236,232,255,0.72)] max-w-[560px]">
                目的に合わせて選べる開発パッケージからスタートし、貴社のビジネスモデルに合わせて柔軟にカスタマイズします。
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex items-center justify-center h-[48px] px-5 rounded-[11px] bg-white text-[#14163f] text-[15px] font-medium hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  すべてのサービスを見る
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center justify-center h-[48px] px-5 rounded-[11px] bg-[#11143f] border border-[rgba(160,160,255,0.22)] text-[#f4f2ff] text-[15px] font-medium hover:-translate-y-0.5 transition-transform cursor-pointer"
                >
                  無料相談を予約
                </button>
              </div>
            </div>

            {/* Borderless Typewriter Code Block */}
            <div ref={codeRef} aria-hidden="true" className="w-full">
              <div className="flex items-center justify-between h-8 font-mono text-[12px] text-[rgba(236,232,255,0.72)]">
                <span>project_brief.json</span>
                <span>Studio Spec 2.6</span>
              </div>
              <pre className="py-3 font-mono text-[12px] sm:text-[13px] leading-[1.6] text-[rgba(214,204,255,0.78)] h-[230px] overflow-hidden whitespace-pre">
                {typedCode}
                {!reducedMotion && (
                  <span className="inline-block w-[0.55em] h-[1.1em] align-[-0.15em] ml-0.5 bg-[rgba(214,204,255,0.8)] animate-pulse" />
                )}
              </pre>
              <div className="pt-2 flex items-center justify-between font-mono text-[12px] text-[rgba(220,214,255,0.5)]">
                <span>sprint uv.product.01</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#5ee6a8] shadow-[0_0_8px_#5ee6a8] nl-live-dot" />
                  ready
                </span>
              </div>
            </div>
          </div>

          {/* 3 Package Cards (Slim, no index/icons) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[
              {
                lead: true,
                eyebrow: 'WEB SITE / LP / APP',
                title: 'Webサイト・LP・Webアプリ開発',
                body: 'コーポレートサイトや高CVRなLP制作から、React / Next.js を軸にした業務システム・SaaS開発まで一貫して構築します。',
                cap: '制作・開発期間目安',
                metric: '2週間〜4ヶ月',
                page: 'service_web' as PageId,
              },
              {
                lead: false,
                eyebrow: 'MOBILE & UI/UX',
                title: 'モバイルアプリ・UI/UX設計',
                body: 'iOS / Android アプリ開発からWeb・プロダクトのUI/UX設計まで。初めて触る人でも迷わない心地よい体験を設計します。',
                cap: '対応領域',
                metric: 'iOS / Android / Web',
                page: 'service_app' as PageId,
              },
              {
                lead: false,
                eyebrow: 'AI-DRIVEN LP / MVP',
                title: 'AI駆動・高速LP / MVP開発',
                body: '最新のAI開発と丁寧な品質監修を掛け合わせ、LP・Webサイトや新規事業MVPを最短数週間で市場投入します。',
                cap: '最短ローンチ',
                metric: '14日〜',
                page: 'ai_services' as PageId,
              },
            ].map((card) => (
              <button
                type="button"
                key={card.eyebrow}
                onClick={() => onNavigate(card.page)}
                className={`group text-left rounded-xl p-6 flex flex-col justify-between gap-5 transition-all duration-500 hover:-translate-y-1.5 cursor-pointer ${
                  card.lead
                    ? 'border border-[rgba(186,230,253,0.42)] shadow-[0_24px_64px_rgba(14,165,233,0.3)]'
                    : 'nl-glass nl-glass-hover'
                }`}
                style={
                  card.lead
                    ? { background: 'linear-gradient(155deg, #38bdf8 0%, #0ea5e9 52%, #0284c7 100%)' }
                    : undefined
                }
              >
                <div>
                  <span
                    className={`block font-mono text-[11px] tracking-[0.1em] ${
                      card.lead ? 'text-white/85' : 'text-[#7dd3fc]'
                    }`}
                  >
                    {card.eyebrow}
                  </span>
                  <h3 className="mt-2 text-[22px] sm:text-[24px] font-normal leading-[1.22] tracking-[-0.02em] text-white">
                    {card.title}
                  </h3>
                  <p
                    className={`mt-2.5 text-[14px] leading-[1.6] ${
                      card.lead ? 'text-white/90' : 'text-[rgba(224,242,254,0.74)]'
                    }`}
                  >
                    {card.body}
                  </p>
                </div>

                <div
                  className={`pt-4 border-t flex items-end justify-between gap-3 ${
                    card.lead ? 'border-white/25' : 'border-[rgba(186,230,253,0.16)]'
                  }`}
                >
                  <div>
                    <span
                      className={`block text-[11px] ${
                        card.lead ? 'text-white/80' : 'text-[rgba(186,230,253,0.58)]'
                      }`}
                    >
                      {card.cap}
                    </span>
                    <span className="block font-light text-[22px] tracking-[-0.025em] text-white mt-0.5">
                      {card.metric}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-white shrink-0">
                    <span>詳しく見る</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* 3-Step Strip with Animated Highlight Line */}
          <ol ref={stepsRef} className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { n: '01', title: '課題整理とプロトタイプ', desc: '目的とユーザー像を整理し、動くイメージを早期に共有します。' },
              { n: '02', title: '透明な設計と高速実装', desc: 'デザインシステムとモダン技術で、品質とスピードを両立します。' },
              { n: '03', title: 'リリースと継続グロース', desc: '公開後の利用データをもとに、改善と機能拡張へ伴走します。' },
            ].map((s, i) => (
              <li
                key={s.n}
                className="relative pt-5 border-t border-[rgba(148,210,255,0.18)] flex gap-4 text-[15px] leading-[1.5] text-[rgba(224,242,254,0.74)]"
              >
                <span
                  className="absolute top-[-1px] left-0 h-px pointer-events-none"
                  style={{
                    width: stepsVisible ? '60%' : '0%',
                    background: 'linear-gradient(90deg, #38bdf8, transparent)',
                    transition: `width 1.4s cubic-bezier(.2,.7,.2,1) ${i * 0.12}s`,
                  }}
                />
                <span className="font-mono text-[12px] text-[#38bdf8] pt-1">{s.n}</span>
                <div>
                  <strong className="block font-medium text-[#f0f9ff] mb-1">{s.title}</strong>
                  <span>{s.desc}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================================================
          8.4 USE CASES — Stepped Diagonal Staircase (Translucent 3D Crystal Glass)
      ============================================================ */}
      <section id="uses" className="relative z-10 px-4 sm:px-6 md:px-12 lg:px-16 py-20 md:py-32">
        <div className="max-w-[1360px] mx-auto relative">
          {/* Heading Block (Top-Right on Desktop, Normal Flow on Mobile) */}
          <div className="lg:absolute lg:right-0 lg:top-0 lg:w-[540px] lg:text-right mb-10 lg:mb-0 z-20">
            <h2 className="font-light text-[clamp(23px,5.8vw,48px)] leading-[1.14] tracking-[-0.028em] text-[#f0f9ff]">
              <span className="block whitespace-nowrap">プロダクトを</span>
              <span className="block whitespace-nowrap">
                <span className="nl-serif text-[#38bdf8] text-[1.15em] mr-1.5">craft</span>するすべてのチームへ。
              </span>
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[rgba(224,242,254,0.74)] lg:ml-auto max-w-[420px]">
              フェーズや組織規模に合わせて、必要な機能と体制だけを過不足なくご提供します。
            </p>
          </div>

          {/* 4 Staircase Cards with 3D Translucent Crystal-Glass Icons */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:block lg:relative lg:h-[670px] gap-5">
            {[
              {
                title: 'スタートアップ・新規事業',
                body: 'アイデアを最速で市場検証できるMVPやLPへ。AI駆動開発とデザイン力で初期立ち上げを加速します。',
                chips: ['高速MVP', 'LP・Webサイト'],
                lgStyle: 'lg:left-0 lg:top-0',
                icon3d: (
                  /* 3D Translucent Crystal Prism Star */
                  <svg viewBox="0 0 48 48" className="w-11 h-11 drop-shadow-[0_6px_14px_rgba(56,189,248,0.35)]" fill="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="g3d1Top" x1="10" y1="6" x2="34" y2="30" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                        <stop offset="45%" stopColor="#bae6fd" stopOpacity="0.58" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.22" />
                      </linearGradient>
                      <linearGradient id="g3d1Bot" x1="24" y1="20" x2="38" y2="42" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="#0369a1" stopOpacity="0.72" />
                      </linearGradient>
                      <radialGradient id="g3d1Core" cx="42%" cy="38%" r="55%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="55%" stopColor="#7dd3fc" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <path d="M24 5L29.5 18.5L43 24L29.5 29.5L24 43L18.5 29.5L5 24L18.5 18.5L24 5Z" fill="url(#g3d1Top)" stroke="rgba(224,242,254,0.72)" strokeWidth="1" />
                    <path d="M24 24L43 24L29.5 29.5L24 43L24 24Z" fill="url(#g3d1Bot)" />
                    <path d="M24 5L24 24L5 24L18.5 18.5L24 5Z" fill="rgba(255,255,255,0.28)" />
                    <circle cx="24" cy="24" r="6" fill="url(#g3d1Core)" />
                    <path d="M24 5L24 43M5 24L43 24" stroke="rgba(255,255,255,0.38)" strokeWidth="0.75" />
                  </svg>
                ),
              },
              {
                title: '事業会社・DX推進',
                body: '複雑な社内業務やレガシー画面を整理し、現場が毎日ストレスなく使えるWebシステムへ刷新します。',
                chips: ['業務効率化', 'ダッシュボード'],
                lgStyle: 'lg:left-[25%] lg:top-[115px]',
                icon3d: (
                  /* 3D Translucent Isometric Glass Cube */
                  <svg viewBox="0 0 48 48" className="w-11 h-11 drop-shadow-[0_6px_14px_rgba(56,189,248,0.35)]" fill="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="g3d2Top" x1="10" y1="8" x2="38" y2="22" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
                        <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.45" />
                      </linearGradient>
                      <linearGradient id="g3d2Left" x1="8" y1="16" x2="24" y2="42" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#bae6fd" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#0284c7" stopOpacity="0.32" />
                      </linearGradient>
                      <linearGradient id="g3d2Right" x1="24" y1="24" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.38" />
                        <stop offset="100%" stopColor="#075985" stopOpacity="0.68" />
                      </linearGradient>
                    </defs>
                    {/* Inner glowing crystal core */}
                    <path d="M24 17L31 21V29L24 33L17 29V21L24 17Z" fill="rgba(125,211,252,0.55)" stroke="rgba(255,255,255,0.7)" strokeWidth="0.8" />
                    {/* Outer 3D glass cube faces */}
                    <path d="M24 7L40 16L24 25L8 16L24 7Z" fill="url(#g3d2Top)" stroke="rgba(255,255,255,0.75)" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M8 16L24 25V42L8 33V16Z" fill="url(#g3d2Left)" stroke="rgba(186,230,253,0.55)" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M40 16L24 25V42L40 33V16Z" fill="url(#g3d2Right)" stroke="rgba(186,230,253,0.45)" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M24 7V25" stroke="rgba(255,255,255,0.45)" strokeWidth="0.75" />
                  </svg>
                ),
              },
              {
                title: 'SaaSプロダクト運営',
                body: '解約率改善やデザインシステム整備、新機能のUI設計からフロントエンド実装まで継続伴走します。',
                chips: ['UI/UX監査', 'デザインシステム'],
                lgStyle: 'lg:left-[50%] lg:top-[230px]',
                icon3d: (
                  /* 3D Stacked Translucent Crystal Glass Layers */
                  <svg viewBox="0 0 48 48" className="w-11 h-11 drop-shadow-[0_6px_14px_rgba(56,189,248,0.35)]" fill="none" aria-hidden="true">
                    <defs>
                      <linearGradient id="g3d3Layer1" x1="8" y1="28" x2="40" y2="42" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#0284c7" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
                      </linearGradient>
                      <linearGradient id="g3d3Layer2" x1="8" y1="18" x2="40" y2="33" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.58" />
                        <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.28" />
                      </linearGradient>
                      <linearGradient id="g3d3Layer3" x1="10" y1="7" x2="38" y2="23" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                        <stop offset="55%" stopColor="#bae6fd" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.3" />
                      </linearGradient>
                    </defs>
                    <path d="M24 25L41 33.5L24 42L7 33.5L24 25Z" fill="url(#g3d3Layer1)" stroke="rgba(186,230,253,0.45)" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M24 16.5L41 25L24 33.5L7 25L24 16.5Z" fill="url(#g3d3Layer2)" stroke="rgba(224,242,254,0.62)" strokeWidth="1" strokeLinejoin="round" />
                    <path d="M24 8L41 16.5L24 25L7 16.5L24 8Z" fill="url(#g3d3Layer3)" stroke="rgba(255,255,255,0.85)" strokeWidth="1" strokeLinejoin="round" />
                    <ellipse cx="21" cy="14.5" rx="5" ry="1.8" fill="rgba(255,255,255,0.55)" />
                  </svg>
                ),
              },
              {
                title: '制作・開発パートナー',
                body: 'フロントエンド設計やインタラクティブ演出、プロトタイプ制作の専門パートナーとして協業します。',
                chips: ['React / TS', 'WebGL演出'],
                lgStyle: 'lg:left-[75%] lg:top-[345px]',
                icon3d: (
                  /* 3D Translucent Crystal Orb & Tilted Glass Ring */
                  <svg viewBox="0 0 48 48" className="w-11 h-11 drop-shadow-[0_6px_14px_rgba(56,189,248,0.35)]" fill="none" aria-hidden="true">
                    <defs>
                      <radialGradient id="g3d4Orb" cx="32%" cy="28%" r="68%">
                        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
                        <stop offset="30%" stopColor="#bae6fd" stopOpacity="0.52" />
                        <stop offset="68%" stopColor="#0ea5e9" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#075985" stopOpacity="0.62" />
                      </radialGradient>
                      <linearGradient id="g3d4Ring" x1="4" y1="24" x2="44" y2="24" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.9" />
                        <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#bae6fd" stopOpacity="0.9" />
                      </linearGradient>
                    </defs>
                    {/* Back half of ring */}
                    <path d="M7 28C9 21 17 17 26 17.5C35 18 41 21.5 41 25.5" stroke="rgba(186,230,253,0.45)" strokeWidth="1.4" strokeLinecap="round" />
                    {/* Translucent 3D glass sphere */}
                    <circle cx="24" cy="24" r="12.5" fill="url(#g3d4Orb)" stroke="rgba(224,242,254,0.72)" strokeWidth="1" />
                    {/* Specular bubble highlight */}
                    <ellipse cx="19.5" cy="18.2" rx="4" ry="2.1" transform="rotate(-32 19.5 18.2)" fill="rgba(255,255,255,0.78)" />
                    <circle cx="15.8" cy="22.5" r="1.2" fill="rgba(255,255,255,0.75)" />
                    {/* Front half of crystal ring */}
                    <path d="M41 25.5C40.5 30 32.5 32.5 22.5 31.8C13 31.1 6.5 28.5 7 24.5" stroke="url(#g3d4Ring)" strokeWidth="1.8" strokeLinecap="round" />
                  </svg>
                ),
              },
            ].map((uc) => (
              <div
                key={uc.title}
                className={`group relative nl-glass nl-glass-hover rounded-2xl p-6 flex flex-col transition-all duration-500 hover:-translate-y-2.5 lg:absolute lg:w-[24%] overflow-hidden ${uc.lgStyle}`}
              >
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[11px] tracking-[0.16em] uppercase text-[#7dd3fc] pt-1">
                      USE CASE
                    </span>
                    <div className="transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-0.5">
                      {uc.icon3d}
                    </div>
                  </div>
                  <h3 className="mt-3 lg:mt-4 text-[23px] font-normal tracking-[-0.02em] leading-[1.24] text-[#f0f9ff]">
                    {uc.title}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-[1.6] text-[rgba(224,242,254,0.76)]">
                    {uc.body}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {uc.chips.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center h-6 px-2.5 rounded-md font-mono text-[11px] text-[#e0f2fe] bg-[rgba(56,189,248,0.12)] border border-[rgba(186,230,253,0.22)]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="relative z-10 mt-4 pt-3.5 border-t border-[rgba(186,230,253,0.18)] w-full inline-flex items-center justify-end gap-2 text-[14px] font-medium text-[#f0f9ff] hover:text-[#7dd3fc] transition-colors cursor-pointer"
                >
                  <span>この領域を相談する</span>
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          8.5 AI SHOWCASE — Interactive Demos by Industry
      ============================================================ */}
      <div id="ai-showcase" className="scroll-mt-24">
        <AIDemoShowcase
          onNavigate={onNavigate}
          sectionLabel="AI SHOWCASE ｜ AIで作れるもの"
        />
      </div>

      {/* ============================================================
          8.6 CALL TO ACTION — Centered Frosted Glass Panel
      ============================================================ */}
      <section id="end" className="relative z-10 px-4 sm:px-6 md:px-12 lg:px-16 pt-28 md:pt-40 pb-10">
        <div
          className="max-w-[880px] mx-auto rounded-[18px] p-9 sm:p-12 md:p-14 text-center relative overflow-hidden border border-[rgba(186,230,253,0.24)] backdrop-blur-[22px] shadow-[0_30px_80px_rgba(2,10,28,0.48)]"
          style={{
            background: 'linear-gradient(180deg, rgba(14,116,184,0.34), rgba(6,36,78,0.36))',
          }}
        >
          {/* Top 1px highlight */}
          <div
            className="absolute top-0 left-[15%] right-[15%] h-px pointer-events-none"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(186,230,253,0.85), transparent)' }}
          />

          <h2 className="font-light text-[clamp(30px,8vw,68px)] leading-[1.06] tracking-[-0.032em] text-[#f0f9ff]">
            <span className="block whitespace-nowrap">Start Building</span>
            <span className="block whitespace-nowrap">
              <span className="nl-serif text-[#7dd3fc] text-[1.12em]">Your Vision</span> Now.
            </span>
          </h2>
          <p className="mt-5 text-[15px] sm:text-[17px] leading-[1.6] text-[rgba(224,242,254,0.78)] max-w-[520px] mx-auto">
            まだ頭の中にあるアイデアの段階でも大丈夫です。まずはオンラインで気軽にお話をお聞かせください。
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center justify-center h-[49px] px-6 rounded-[11px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white text-[15px] font-medium shadow-[0_8px_26px_rgba(14,165,233,0.42)] hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              無料相談・お問い合わせ
            </button>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex items-center justify-center h-[49px] px-6 rounded-[11px] border border-[rgba(186,230,253,0.42)] bg-white/[0.04] hover:bg-white/[0.12] text-[#f0f9ff] text-[15px] font-medium hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              料金プランを見る
            </button>
          </div>

          <p className="mt-6 font-mono text-[12px] tracking-[0.02em] text-[rgba(220,214,255,0.55)]">
            初回相談無料 · 最短当日返信 · 全国オンライン対応
          </p>
        </div>
      </section>
    </div>
  );
};

export default Home;
