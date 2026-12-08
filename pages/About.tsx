import React from 'react';
import { motion } from 'framer-motion';
import { COMPANY_INFO } from '../constants';
import { getImagePath } from '../lib/utils';
import { BrandMark } from '../components/BrandLogo';

const About: React.FC = () => {
  return (
    <div className="bg-transparent min-h-screen pt-28 sm:pt-32 pb-16">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        {/* Intro Header */}
        <div className="border-b border-[rgba(186,230,253,0.16)] pb-10 mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-xs text-[#38bdf8] mb-3 uppercase tracking-[0.2em]">
              // ABOUT PROFILE ｜ 会社概要
            </p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="font-light text-4xl sm:text-5xl md:text-6xl leading-[1.06] tracking-[-0.028em] text-[#f0f9ff]"
            >
              Visionary &amp; <span className="nl-serif text-[#38bdf8] text-[1.12em]">craftsmanship.</span>
            </motion.h1>
          </div>
          <p className="text-[rgba(224,242,254,0.74)] text-sm sm:text-base leading-relaxed max-w-md">
            User Value Inc.は、あなたのビジョンを形にするデジタルパートナーです。美しく使いやすいプロダクトを一緒に創ります。
          </p>
        </div>

        {/* Hero Image - Creative Studio */}
        <div className="w-full h-[38vh] sm:h-[46vh] overflow-hidden relative rounded-2xl border border-[rgba(186,230,253,0.2)] mb-16">
          <motion.img
            initial={{ scale: 1.06 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            src={getImagePath('/images/about-hero.png')}
            alt="Creative Studio Workspace"
            className="w-full h-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#040b18]/85 via-transparent to-transparent" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch gap-12 lg:gap-14">
          {/* Left Column - Representative Info & Brand Mark Story */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="max-w-[340px] md:max-w-sm lg:max-w-none mx-auto lg:mx-0 flex flex-col gap-6 flex-1 w-full">
              <div className="nl-glass rounded-2xl p-5">
                <div className="aspect-[3/4] overflow-hidden mb-5 relative group rounded-xl border border-[rgba(186,230,253,0.22)]">
                  <img
                    src={getImagePath('/images/tomomi-era.jpg')}
                    alt="Representative Director - Tomomi Era"
                    className="w-full h-full object-cover object-[center_20%] group-hover:scale-105 transition-all duration-700"
                    style={{ objectPosition: 'center 20%' }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040b18]/85 via-[#040b18]/15 to-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 right-3.5">
                    <div className="inline-block bg-[#040b18]/78 backdrop-blur-md px-3 py-1 rounded-md text-[11px] font-mono border border-[rgba(186,230,253,0.25)] text-[#7dd3fc]">
                      CEO / DIRECTOR / DESIGNER
                    </div>
                  </div>
                </div>
                <div className="px-1 space-y-3">
                  <div>
                    <p className="font-medium text-2xl tracking-[-0.015em] text-[#f0f9ff]">{COMPANY_INFO.representative}</p>
                    <p className="font-mono text-xs text-[rgba(186,230,253,0.62)] uppercase tracking-[0.16em] mt-1">
                      Representative Director
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[rgba(186,230,253,0.14)] flex flex-wrap gap-1.5">
                    {['Product Strategy', 'UI/UX Design', 'AI-Driven Dev'].map((role) => (
                      <span
                        key={role}
                        className="font-mono text-[10px] px-2.5 py-1 rounded-md bg-white/[0.05] border border-[rgba(186,230,253,0.16)] text-[rgba(224,242,254,0.8)]"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Brand Mark Meaning Card (flex-1 aligns bottom flush with // 02 COMPANY DATA) */}
              <div className="nl-glass rounded-2xl p-6 sm:p-7 relative overflow-hidden flex-1 flex flex-col justify-between gap-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 left-[14%] right-[14%] h-px"
                  style={{
                    background: 'linear-gradient(90deg, transparent, rgba(125,211,252,0.65), transparent)',
                  }}
                />

                <div className="space-y-5">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-16 h-16 rounded-xl border border-[rgba(186,230,253,0.24)] flex items-center justify-center shrink-0"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, rgba(56,189,248,0.22), rgba(6,22,52,0.58) 68%, rgba(3,10,24,0.88) 100%)',
                      }}
                    >
                      <BrandMark className="w-11 h-11 drop-shadow-[0_0_16px_rgba(56,189,248,0.45)]" />
                    </div>
                    <div className="min-w-0">
                      <span className="font-mono text-[11px] text-[#38bdf8] tracking-[0.18em] uppercase block">
                        // BRAND MARK
                      </span>
                      <p className="font-mono text-xs text-[#7dd3fc] tracking-[0.12em] uppercase mt-1">
                        Orbital Ripple Core
                      </p>
                    </div>
                  </div>

                  <h3 className="text-xl font-medium text-white tracking-[-0.015em] leading-snug">
                    ひとつの想いから、価値の波紋を広げる。
                  </h3>

                  <p className="text-sm sm:text-[15px] text-[rgba(240,249,255,0.86)] leading-[1.8]">
                    User Value のシンボルマークは、水面に一滴の雫が落ちた瞬間に広がる波紋をモチーフにしています。丁寧なものづくりから生まれたプロダクトが、使う人の体験を通じてビジネスや社会へ心地よく広がっていく姿を表しています。
                  </p>
                </div>

                <div className="space-y-4 pt-5 border-t border-[rgba(186,230,253,0.16)]">
                  {[
                    { label: 'CORE', title: '中心の核', text: 'お客様の純粋な想いと本質的なユーザー価値' },
                    { label: 'RIPPLE', title: '2重の波紋', text: '対話と設計から社会へ波及する体験の広がり' },
                    { label: 'SPARK', title: '右上の光点', text: 'AIと最新技術が切り拓く未来へのきらめき' },
                  ].map((part) => (
                    <div key={part.label} className="space-y-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[11px] text-[#38bdf8] tracking-[0.16em]">
                          {part.label}
                        </span>
                        <span className="text-sm font-medium text-white">{part.title}</span>
                      </div>
                      <p className="text-[13px] sm:text-sm text-[rgba(224,242,254,0.8)] leading-relaxed">
                        {part.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Identity & Company Data (bottom-aligned with Brand Mark) */}
          <div className="lg:col-span-8 flex flex-col gap-12">
            <section>
              <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] block mb-4">// 01 — IDENTITY</span>
              <h2 className="text-3xl md:text-4xl font-medium tracking-[-0.02em] mb-6 text-[#f0f9ff] leading-tight">
                デジタルで、<span className="text-[#7dd3fc]">想いを形に。</span>
              </h2>
              <p className="text-base sm:text-lg text-[rgba(240,249,255,0.88)] leading-relaxed mb-5">
                User Value Inc.は、あなたのビジョンを実現するデジタルパートナーです。「こんなサービスがあったらいいな」という想いを、直感的に扱え、業務効率を最大化する洗練されたプロダクトに変えていきます。
              </p>
              <p className="text-sm sm:text-base text-[rgba(224,242,254,0.72)] leading-relaxed">
                大切にしているのは、お客様との対話と、丁寧なものづくり。最新の技術と直感的で明快なインターフェース設計を組み合わせて、あなたのビジネスに本当に必要なものを一緒に考え、作り上げていきます。
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                {[
                  {
                    tag: 'VELOCITY',
                    title: 'スピーディーな対応',
                    desc: 'ご相談から開発までスムーズに進め、無駄な時間をかけず必要なものを素早くお届けします。',
                  },
                  {
                    tag: 'FLEXIBILITY',
                    title: '柔軟な技術選定',
                    desc: '新しい技術も使い慣れた技術も。プロジェクトに合わせて最適な方法をご提案します。',
                  },
                  {
                    tag: 'CLARITY',
                    title: '直感的なUI/UX',
                    desc: '誰でも迷わず操作できる機能美を追求し、日々の業務効率と意思決定スピードを高めます。',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="nl-glass nl-glass-hover rounded-xl p-5 flex flex-col gap-2.5 h-full transition-all duration-300"
                  >
                    <span className="inline-flex items-center gap-2 font-mono text-[10.5px] text-[#7dd3fc] tracking-[0.18em] uppercase">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8] shadow-[0_0_8px_rgba(56,189,248,0.85)]" />
                      {item.tag}
                    </span>
                    <h3 className="font-medium text-[#f0f9ff] text-base leading-snug">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[rgba(224,242,254,0.74)] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="flex-1 flex flex-col">
              <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] block mb-4">// 02 — COMPANY DATA</span>
              <div className="nl-glass rounded-2xl overflow-hidden flex-1 flex flex-col">
                <div className="px-7 py-5 border-b border-[rgba(186,230,253,0.16)] bg-white/[0.03] flex items-center justify-between shrink-0">
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-[#7dd3fc]">
                    Company Profile
                  </span>
                  <span className="text-xs sm:text-sm text-[rgba(224,242,254,0.68)]">会社基本情報</span>
                </div>
                <dl className="divide-y divide-[rgba(186,230,253,0.12)] flex-1 flex flex-col">
                  {[
                    { label: 'Company Name', labelJa: '会社名', value: `${COMPANY_INFO.name} (${COMPANY_INFO.nameEn})` },
                    { label: 'Business', labelJa: '事業内容', value: 'Webサイト・LP制作 / Webアプリ・SaaS開発 / モバイルアプリ制作 / UI/UXデザイン / AI駆動型MVP開発' },
                    { label: 'Established', labelJa: '設立', value: COMPANY_INFO.establishment },
                    { label: 'Capital', labelJa: '資本金', value: COMPANY_INFO.capital },
                    { label: 'Headquarters', labelJa: '所在地', value: COMPANY_INFO.location },
                    { label: 'Email', labelJa: 'メール', value: COMPANY_INFO.email, isEmail: true },
                    { label: 'Main Bank', labelJa: '取引銀行', value: '三菱UFJ銀行 新百合ヶ丘支店' },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex-1 py-5 sm:py-6 px-7 grid grid-cols-1 md:grid-cols-[240px_1fr] gap-2 md:gap-8 items-center hover:bg-white/[0.04] transition-colors"
                    >
                      <dt className="flex items-baseline gap-2.5">
                        <span className="text-[#7dd3fc] font-mono text-xs uppercase tracking-[0.12em]">
                          {row.label}
                        </span>
                        <span className="text-xs text-[rgba(224,242,254,0.55)]">/ {row.labelJa}</span>
                      </dt>
                      <dd className="text-base sm:text-[17px] font-normal text-[#f0f9ff] leading-[1.7] break-words">
                        {row.isEmail ? (
                          <a href={`mailto:${row.value}`} className="hover:text-[#7dd3fc] underline decoration-[rgba(125,211,252,0.4)] underline-offset-4 transition-colors">
                            {row.value}
                          </a>
                        ) : (
                          row.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
