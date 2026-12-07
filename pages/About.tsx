import React from 'react';
import { motion } from 'framer-motion';
import { COMPANY_INFO } from '../constants';
import { getImagePath } from '../lib/utils';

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

        <div className="flex flex-col lg:flex-row gap-14 lg:gap-16">
          {/* Sticky Sidebar - Representative Info */}
          <div className="lg:w-1/3">
            <div className="sticky top-28 max-w-[300px] md:max-w-sm lg:max-w-none mx-auto lg:mx-0 nl-glass rounded-2xl p-5">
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
          </div>

          {/* Content */}
          <div className="lg:w-2/3 space-y-16">
            <section>
              <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] block mb-4">// 01 — IDENTITY</span>
              <h2 className="text-3xl md:text-4xl font-light tracking-[-0.02em] mb-6 text-[#f0f9ff] leading-tight">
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
                    num: '01',
                    title: 'スピーディーな対応',
                    desc: 'ご相談から開発までスムーズに進め、無駄な時間をかけず必要なものを素早くお届けします。',
                  },
                  {
                    num: '02',
                    title: '柔軟な技術選定',
                    desc: '新しい技術も使い慣れた技術も。プロジェクトに合わせて最適な方法をご提案します。',
                  },
                  {
                    num: '03',
                    title: '直感的なUI/UX',
                    desc: '誰でも迷わず操作できる機能美を追求し、日々の業務効率と意思決定スピードを高めます。',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="nl-glass nl-glass-hover rounded-xl p-5 flex flex-col gap-2.5 h-full transition-all duration-300"
                  >
                    <span className="font-mono text-[11px] text-[#7dd3fc] tracking-[0.16em]">
                      {item.num}
                    </span>
                    <h3 className="font-medium text-[#f0f9ff] text-base leading-snug">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[rgba(224,242,254,0.74)] leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] block mb-4">// 02 — COMPANY DATA</span>
              <div className="nl-glass rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-[rgba(186,230,253,0.16)] bg-white/[0.03] flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#7dd3fc]">
                    Company Profile
                  </span>
                  <span className="text-xs text-[rgba(224,242,254,0.6)]">会社基本情報</span>
                </div>
                <dl className="divide-y divide-[rgba(186,230,253,0.12)]">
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
                      className="py-4 sm:py-5 px-6 grid grid-cols-1 md:grid-cols-[210px_1fr] gap-1.5 md:gap-6 items-baseline hover:bg-white/[0.04] transition-colors"
                    >
                      <dt className="flex items-baseline gap-2">
                        <span className="text-[#7dd3fc] font-mono text-[11px] uppercase tracking-[0.12em]">
                          {row.label}
                        </span>
                        <span className="text-[11px] text-[rgba(224,242,254,0.45)]">/ {row.labelJa}</span>
                      </dt>
                      <dd className="text-sm sm:text-base font-light text-[#f0f9ff] leading-relaxed break-all">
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
