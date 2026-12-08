import React, { useEffect, useRef, useState } from 'react';

interface IntroLoaderProps {
  onFinish: () => void;
}

const cubicBezier = (p1x: number, p1y: number, p2x: number, p2y: number) => {
  const sampleX = (t: number) => ((1 - 3 * p2x + 3 * p1x) * t + (3 * p2x - 6 * p1x)) * t * t + 3 * p1x * t;
  const sampleY = (t: number) => ((1 - 3 * p2y + 3 * p1y) * t + (3 * p2y - 6 * p1y)) * t * t + 3 * p1y * t;
  const sampleDX = (t: number) => (3 * (1 - 3 * p2x + 3 * p1x) * t + 2 * (3 * p2x - 6 * p1x)) * t + 3 * p1x;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      const d = sampleDX(t);
      if (Math.abs(err) < 1e-4 || Math.abs(d) < 1e-5) break;
      t -= err / d;
    }
    return sampleY(Math.max(0, Math.min(1, t)));
  };
};

const easeSlit = cubicBezier(0.5, 0, 0.3, 1);
const easeCircle = cubicBezier(0.45, 0, 0.3, 1);
const easePill = cubicBezier(0.4, 0, 0.2, 1);
const easeOut = cubicBezier(0.2, 0.8, 0.2, 1);
const easeExpand = cubicBezier(0.76, 0, 0.24, 1);

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* 15 delicate flowing S-curve strokes sweeping up and to the right (dark-mode ice-blue) */
const FLOW_STROKES = [
  { d: 'M -120 820 C 260 760, 560 520, 1040 420 S 1580 180, 1860 -40', w: 1.4, o: 0.14 },
  { d: 'M -80 940 C 340 820, 620 590, 1120 460 S 1620 220, 1920 20', w: 2.2, o: 0.18 },
  { d: 'M -140 680 C 220 620, 480 420, 960 310 S 1460 110, 1780 -90', w: 1.2, o: 0.13 },
  { d: 'M 40 1040 C 440 880, 740 660, 1220 510 S 1700 280, 1980 80', w: 3.1, o: 0.16 },
  { d: 'M -160 540 C 180 480, 460 300, 900 210 S 1380 40, 1720 -140', w: 1.8, o: 0.15 },
  { d: 'M 180 1080 C 560 920, 860 720, 1320 560 S 1760 340, 2020 140', w: 2.6, o: 0.17 },
  { d: 'M -100 390 C 240 340, 520 190, 940 110 S 1380 -40, 1680 -180', w: 1.3, o: 0.12 },
  { d: 'M 320 1120 C 680 960, 980 780, 1420 620 S 1820 410, 2060 210', w: 3.6, o: 0.14 },
  { d: 'M -120 900 C 290 790, 610 560, 1080 440 S 1590 210, 1890 -10', w: 1.6, o: 0.2 },
  { d: 'M -40 760 C 310 680, 590 480, 1030 370 S 1520 150, 1820 -60', w: 2.0, o: 0.16 },
  { d: 'M 120 980 C 480 840, 790 640, 1270 490 S 1730 260, 2000 60', w: 1.3, o: 0.15 },
  { d: 'M -180 610 C 200 550, 490 360, 930 260 S 1420 70, 1750 -110', w: 2.8, o: 0.13 },
  { d: 'M 260 1060 C 620 910, 920 730, 1370 580 S 1800 370, 2040 170', w: 1.5, o: 0.18 },
  { d: 'M -60 460 C 260 400, 540 240, 980 150 S 1440 -10, 1740 -160', w: 2.4, o: 0.14 },
  { d: 'M 420 1140 C 780 990, 1080 820, 1500 660 S 1880 460, 2100 260', w: 1.7, o: 0.12 },
];

const IntroLoader: React.FC<IntroLoaderProps> = ({ onFinish }) => {
  const pillRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const maskRectRef = useRef<SVGRectElement>(null);
  const bgGroupRef = useRef<SVGGElement>(null);
  const hairlineRef = useRef<HTMLDivElement>(null);
  const pillBorderRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const leftWordRef = useRef<HTMLSpanElement>(null);
  const rightWordRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 720 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 720);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      const t = window.setTimeout(onFinish, 120);
      return () => window.clearTimeout(t);
    }

    const REVEAL_MS = 2100; // Exact Wild Pill 2.1s reveal timeline
    const HOLD_MS = 520;    // Brief beat framing the swimming koi & lotus
    const EXPAND_MS = 780;  // Smooth stadium pill -> fullscreen portal expansion
    const TOTAL_MS = REVEAL_MS + HOLD_MS + EXPAND_MS;

    const start = performance.now();
    let raf = 0;
    let finished = false;

    const frame = (now: number) => {
      const elapsed = now - start;
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      const mobile = vw <= 720;

      // Responsive type unit --fs
      const fs = mobile ? Math.min(vw * 0.2, vh * 0.13) : Math.min(vh * 0.155, vw * 0.104);

      // Phase 1: 0..1 over 2.1s (Wild Pill reveal)
      const p = clamp01(elapsed / REVEAL_MS);
      // Phase 3: 0..1 portal expansion into live hero
      const expRaw = clamp01((elapsed - (REVEAL_MS + HOLD_MS)) / EXPAND_MS);
      const exp = easeExpand(expRaw);

      if (pillRef.current && rowRef.current) {
        if (!mobile) {
          // Desktop horizontal pill: hairline (0.012) -> slit (0.16) -> circle (1.55) -> stadium (3.05)
          const pillH = 1.55 * fs;
          let pillW = 0.012 * fs;
          if (p <= 0.14) {
            pillW = 0.012 * fs;
          } else if (p <= 0.3) {
            pillW = lerp(0.012 * fs, 0.16 * fs, easeSlit((p - 0.14) / 0.16));
          } else if (p <= 0.58) {
            pillW = lerp(0.16 * fs, pillH, easeCircle((p - 0.3) / 0.28));
          } else {
            pillW = lerp(pillH, 3.05 * fs, easePill((p - 0.58) / 0.42));
          }

          // Vertical clip draws hairline from middle out over 0..14%
          const clipAmt = p < 0.14 ? (1 - easeOut(p / 0.14)) * 50 : 0;

          // Word gap: 0.026em -> 0.05em -> 0.085em
          let gapEm = 0.026;
          if (p > 0.14 && p <= 0.58) {
            gapEm = lerp(0.026, 0.05, easeCircle((p - 0.14) / 0.44));
          } else if (p > 0.58) {
            gapEm = lerp(0.05, 0.085, easePill((p - 0.58) / 0.42));
          }

          pillRef.current.style.width = `${pillW.toFixed(2)}px`;
          pillRef.current.style.height = `${pillH.toFixed(2)}px`;
          pillRef.current.style.clipPath = clipAmt > 0.05 ? `inset(${clipAmt.toFixed(2)}% 0)` : 'none';
          rowRef.current.style.gap = `${(gapEm * fs).toFixed(2)}px`;
        } else {
          // Mobile vertical pill: full width (100vw - 40px), opens vertically
          const pillW = Math.max(240, vw - 40);
          const finalH = pillW / 1.85;
          let pillH = 1.5;
          if (p <= 0.14) {
            pillH = 1.5;
          } else if (p <= 0.3) {
            pillH = lerp(1.5, finalH * 0.1, easeSlit((p - 0.14) / 0.16));
          } else if (p <= 0.58) {
            pillH = lerp(finalH * 0.1, finalH * 0.55, easeCircle((p - 0.3) / 0.28));
          } else {
            pillH = lerp(finalH * 0.55, finalH, easePill((p - 0.58) / 0.42));
          }

          const clipAmt = p < 0.14 ? (1 - easeOut(p / 0.14)) * 50 : 0;
          const gapEm = lerp(0.03, 0.1, easePill(clamp01((p - 0.14) / 0.86)));

          pillRef.current.style.width = `${pillW.toFixed(2)}px`;
          pillRef.current.style.height = `${pillH.toFixed(2)}px`;
          pillRef.current.style.clipPath = clipAmt > 0.05 ? `inset(0 ${clipAmt.toFixed(2)}%)` : 'none';
          rowRef.current.style.gap = `${(gapEm * fs).toFixed(2)}px`;
        }

        // Hairline overlay fades out between 14% and 30% as the live koi & lotus appear
        if (hairlineRef.current) {
          const hlOpacity = p <= 0.14 ? 1 : p <= 0.3 ? 1 - (p - 0.14) / 0.16 : 0;
          hairlineRef.current.style.opacity = hlOpacity.toFixed(3);
        }

        // Crisp glowing pill border fades in as the pill opens, fades out on fullscreen expansion
        if (pillBorderRef.current) {
          const borderIn = clamp01((p - 0.22) / 0.28);
          pillBorderRef.current.style.opacity = (borderIn * (1 - exp * 1.4)).toFixed(3);
        }

        // Update SVG cutout mask rect to match pillRef's exact screen coordinates
        // Then expand seamlessly to full viewport during Phase 3!
        if (maskRectRef.current) {
          const r = pillRef.current.getBoundingClientRect();
          const clipFrac = p < 0.14 ? 1 - easeOut(p / 0.14) : 0;

          let holeX = r.left;
          let holeY = r.top;
          let holeW = r.width;
          let holeH = r.height;

          if (!mobile && clipFrac > 0) {
            holeY = r.top + (r.height * clipFrac) / 2;
            holeH = r.height * (1 - clipFrac);
          } else if (mobile && clipFrac > 0) {
            holeX = r.left + (r.width * clipFrac) / 2;
            holeW = r.width * (1 - clipFrac);
          }

          // Smoothly expand hole to cover full viewport with margin
          const pad = 48;
          const x = lerp(holeX, -pad, exp);
          const y = lerp(holeY, -pad, exp);
          const w = lerp(holeW, vw + pad * 2, exp);
          const h = lerp(holeH, vh + pad * 2, exp);
          const maxR = Math.min(w, h) / 2;
          const radius = lerp(maxR, 0, Math.pow(exp, 0.75));

          maskRectRef.current.setAttribute('x', x.toFixed(2));
          maskRectRef.current.setAttribute('y', y.toFixed(2));
          maskRectRef.current.setAttribute('width', Math.max(0, w).toFixed(2));
          maskRectRef.current.setAttribute('height', Math.max(0, h).toFixed(2));
          maskRectRef.current.setAttribute('rx', Math.max(0, radius).toFixed(2));
          maskRectRef.current.setAttribute('ry', Math.max(0, radius).toFixed(2));
        }
      }

      // Flowing dark-mode S-curve lines fade in between 45% and 78%
      if (bgGroupRef.current) {
        const bgOpacity = clamp01((p - 0.45) / 0.33) * (1 - exp);
        bgGroupRef.current.style.opacity = bgOpacity.toFixed(3);
      }

      // Top minimal studio bar drops in (50% -> 86%), lifts out on expand
      if (topBarRef.current) {
        const navT = easeOut(clamp01((p - 0.5) / 0.36));
        const ty = lerp(-140, 0, navT) - exp * 120;
        topBarRef.current.style.transform = `translateY(${ty.toFixed(1)}%)`;
        topBarRef.current.style.opacity = (navT * (1 - exp * 1.4)).toFixed(3);
      }

      // Bottom bar rises (52% -> 90%), drops out on expand
      if (bottomBarRef.current) {
        const footT = easeOut(clamp01((p - 0.52) / 0.38));
        const ty = lerp(160, 0, footT) + exp * 120;
        bottomBarRef.current.style.transform = `translateY(${ty.toFixed(1)}%)`;
        bottomBarRef.current.style.opacity = (footT * (1 - exp * 1.4)).toFixed(3);
      }

      // Hairline rule draws from center (40% -> 95%)
      if (ruleRef.current) {
        const ruleT = easeOut(clamp01((p - 0.4) / 0.55));
        ruleRef.current.style.transform = `scaleX(${(ruleT * (1 - exp)).toFixed(3)})`;
      }

      // Push USER and VALUE outward and fade cleanly during fullscreen expansion
      if (leftWordRef.current && rightWordRef.current) {
        const push = exp * (mobile ? 48 : 96);
        const wordOpacity = clamp01(1 - exp * 1.55);
        if (!mobile) {
          leftWordRef.current.style.transform = `translateX(${(-push).toFixed(1)}px)`;
          rightWordRef.current.style.transform = `translateX(${push.toFixed(1)}px)`;
        } else {
          leftWordRef.current.style.transform = `translateY(${(-push).toFixed(1)}px)`;
          rightWordRef.current.style.transform = `translateY(${push.toFixed(1)}px)`;
        }
        leftWordRef.current.style.opacity = wordOpacity.toFixed(3);
        rightWordRef.current.style.opacity = wordOpacity.toFixed(3);
      }

      if (rootRef.current && expRaw > 0.82) {
        rootRef.current.style.opacity = clamp01(1 - (expRaw - 0.82) / 0.18).toFixed(3);
      }

      if (elapsed < TOTAL_MS) {
        raf = requestAnimationFrame(frame);
      } else if (!finished) {
        finished = true;
        onFinish();
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [onFinish]);

  return (
    <div
      ref={rootRef}
      onClick={onFinish}
      className="fixed inset-0 z-[9999] overflow-hidden select-none cursor-pointer"
      aria-label="Opening User Value"
      style={
        {
          '--uv-fs': isMobile ? 'min(20vw, 13vh)' : 'min(15.5vh, 10.4vw)',
        } as React.CSSProperties
      }
    >
      {/* Full-viewport SVG dark overlay with transparent pill cutout revealing the live 3D Koi & Lotus Pond */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <mask id="uv-pill-cutout-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect ref={maskRectRef} x="50%" y="43%" width="0" height="0" rx="0" ry="0" fill="black" />
          </mask>
        </defs>

        {/* Dark mode base layer with live pill hole */}
        <rect
          width="100%"
          height="100%"
          fill="#040c1b"
          mask="url(#uv-pill-cutout-mask)"
        />

        {/* Soft dark-blue paper + 15 flowing S-curve strokes (also masked by the live pill hole) */}
        <g ref={bgGroupRef} style={{ opacity: 0 }} mask="url(#uv-pill-cutout-mask)">
          <rect width="100%" height="100%" fill="#061226" fillOpacity="0.62" />
          <svg viewBox="0 0 1800 1000" preserveAspectRatio="none" width="100%" height="100%">
            {FLOW_STROKES.map((s, idx) => (
              <path
                key={idx}
                d={s.d}
                fill="none"
                stroke="#bae6fd"
                strokeWidth={s.w}
                strokeOpacity={s.o}
                strokeLinecap="round"
              />
            ))}
          </svg>
        </g>
      </svg>

      {/* Top minimal chrome bar dropping in */}
      <div
        ref={topBarRef}
        style={{ opacity: 0, transform: 'translateY(-140%)' }}
        className="absolute top-0 inset-x-0 px-6 sm:px-10 py-5 flex items-center justify-between text-[11px] sm:text-xs font-mono tracking-[0.16em] text-[rgba(224,242,254,0.72)] pointer-events-none"
      >
        <span>USER VALUE INC.</span>
        <span className="hidden sm:inline text-[#7dd3fc]">DIGITAL PRODUCT STUDIO®</span>
        <span className="text-[rgba(186,230,253,0.55)]">KANAGAWA, JP</span>
      </div>

      {/* Centered Hero Word + Opening Pill Cutout: USER [ 🐟🪷 ] VALUE */}
      <div
        className="absolute inset-x-0 flex items-center justify-center pointer-events-none"
        style={{
          top: isMobile ? '47%' : '43%',
          transform: 'translateY(-50%)',
        }}
      >
        <div
          ref={rowRef}
          className={`flex items-center justify-center ${isMobile ? 'flex-col' : 'flex-row'}`}
          style={{ fontSize: 'var(--uv-fs)' }}
        >
          <span
            ref={leftWordRef}
            className="font-sans font-extrabold leading-[0.82] tracking-[-0.045em] text-[#f0f9ff] will-change-transform"
          >
            USER
          </span>

          {/* Opening Pill Window (transparent hole shows live 3D Koi + Lotus Pond underneath) */}
          <div
            ref={pillRef}
            className="relative rounded-full overflow-hidden shrink-0"
            style={{ width: '1px', height: isMobile ? '1.5px' : '1.55em' }}
          >
            {/* Initial glowing hairline overlay (fades out 14% -> 30%) */}
            <div
              ref={hairlineRef}
              className="absolute inset-0 bg-[#7dd3fc] shadow-[0_0_16px_rgba(56,189,248,0.85)]"
            />
            {/* Subtle crystal-glass rim around the open stadium pill */}
            <div
              ref={pillBorderRef}
              style={{ opacity: 0 }}
              className="absolute inset-0 rounded-full border border-[rgba(186,230,253,0.42)] shadow-[inset_0_0_24px_rgba(56,189,248,0.18)]"
            />
          </div>

          <span
            ref={rightWordRef}
            className="font-sans font-extrabold leading-[0.82] tracking-[-0.045em] text-[#f0f9ff] will-change-transform"
          >
            VALUE
          </span>
        </div>
      </div>

      {/* Bottom bar rising in with center-drawn hairline rule */}
      <div
        ref={bottomBarRef}
        style={{ opacity: 0, transform: 'translateY(160%)' }}
        className="absolute bottom-0 inset-x-0 px-6 sm:px-10 py-6 flex items-center gap-5 sm:gap-8 text-[11px] sm:text-xs text-[rgba(224,242,254,0.68)] pointer-events-none"
      >
        <span className="font-mono tracking-[0.12em] text-[#7dd3fc] shrink-0">
          CRAFTING USER VALUE
        </span>
        <div className="flex-1 h-px bg-transparent overflow-hidden">
          <div
            ref={ruleRef}
            className="h-full w-full bg-[rgba(186,230,253,0.34)] origin-center"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
        <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-[rgba(186,230,253,0.52)] shrink-0">
          CLICK TO SKIP
        </span>
      </div>
    </div>
  );
};

export default IntroLoader;
