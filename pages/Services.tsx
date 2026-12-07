import React from 'react';
import { SERVICES, PROJECTS, AI_SERVICES } from '../constants';
import { ArrowDown, ArrowRight, ArrowUpRight, CheckCircle2, Clock, ExternalLink, Layers, Sparkles } from 'lucide-react';
import { PageId } from '../types';

interface ServicesProps {
    onNavigate?: (page: PageId) => void;
}

const SERVICE_META: Record<string, { recommendedFor: string; timeline: string; deliverable: string }> = {
    s1: {
        recommendedFor: 'コーポレートサイト・LP制作から、独自仕様の業務システムやWebサービス構築まで一貫して任せたい',
        timeline: '2週間〜4ヶ月〜',
        deliverable: 'Webサイト / LP / Webアプリ一式',
    },
    s2: {
        recommendedFor: 'iOS・Android双方で滑らかな操作感のアプリをリリースしたい',
        timeline: '2.5〜5ヶ月〜',
        deliverable: 'プロトタイプ / iOS・Androidアプリ / ストア申請支援',
    },
    s3: {
        recommendedFor: '既存プロダクトの離脱率改善やデザインシステム整備を行いたい',
        timeline: '3週間〜2ヶ月',
        deliverable: 'UX診断レポート / Figmaデザインシステム / 改善UI',
    },
    s4: {
        recommendedFor: '複雑なB2B業務フローを整理し、解約率の低いSaaS体験を作りたい',
        timeline: '1.5〜4ヶ月〜',
        deliverable: '情報設計 / ダッシュボードUI / 継続改善体制',
    },
};

const AI_SERVICE_META: Record<string, { recommendedFor: string; timeline: string }> = {
    ai1: {
        recommendedFor: 'LP・Webサイトや新規事業のWebサービス・検証版を最短で市場に出したい',
        timeline: '2週間〜1ヶ月',
    },
    ai2: {
        recommendedFor: '初期コストを抑えてiOS/Android両対応のMVPを立ち上げたい',
        timeline: '3週間〜1.5ヶ月',
    },
    ai3: {
        recommendedFor: '認証・課金を備えたSaaSのβ版を素早く作り顧客検証したい',
        timeline: '3週間〜1.5ヶ月',
    },
};

const PROJECT_DOMAIN_MAP: Record<string, string> = {
    p1: 'Webアプリ × 3D WebGL',
    p2: 'FinTech × リアルタイム分析',
    p3: '業務SaaS × AI・OCR経理',
    p4: 'パーソナルSaaS × UI/UX設計',
    p5: 'ライフイベント × AIパートナー',
};

const Services: React.FC<ServicesProps> = ({ onNavigate }) => {
    const handleServiceClick = (index: number) => {
        if (!onNavigate) return;
        const pageIds: PageId[] = ['service_web', 'service_app', 'service_uiux', 'service_saas'];
        if (pageIds[index]) {
            onNavigate(pageIds[index]);
        }
    };

    const handleAIServiceClick = (index: number) => {
        if (!onNavigate) return;
        const aiPageIds: PageId[] = ['service_ai_web', 'service_ai_app', 'service_ai_saas'];
        onNavigate(aiPageIds[index] ?? 'ai_services');
    };

    const scrollToSection = (id: string) => {
        const el = document.getElementById(id);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    return (
        <div className="pt-28 sm:pt-32 pb-16 min-h-screen bg-transparent relative">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16 relative z-10 space-y-20 md:space-y-24">

                {/* Page Header & Development Style Comparison */}
                <section>
                    <div className="border-b border-[rgba(186,230,253,0.16)] pb-10 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div>
                            <div className="font-mono text-xs text-[#38bdf8] tracking-[0.2em] uppercase mb-3">
                                // SERVICES & CAPABILITIES ｜ サービス一覧・選び方
                            </div>
                            <h1 className="font-light text-4xl sm:text-5xl md:text-6xl tracking-[-0.028em] text-[#f0f9ff] leading-[1.08]">
                                Services &amp; <span className="nl-serif text-[#38bdf8] text-[1.12em]">capabilities.</span>
                                <span className="block font-sans text-base sm:text-lg md:text-xl font-normal tracking-normal mt-2 text-[rgba(224,242,254,0.78)]">
                                    フェーズと目的に合わせて選べる、2つの開発スタイル。
                                </span>
                            </h1>
                        </div>
                        <p className="font-sans text-sm md:text-base text-[rgba(224,242,254,0.72)] max-w-md leading-relaxed">
                            長期スケールを見据えた「通常開発」と、スピード検証に特化した「AI駆動型開発」。課題に合わせて最適な体制をご提案します。
                        </p>
                    </div>

                    {/* Comparison Cards */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6">
                        <div className="rounded-2xl nl-glass p-6 sm:p-7 flex flex-col justify-between gap-5">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-400/30 text-cyan-300">
                                        <Layers size={13} />
                                        STYLE 01 ｜ 通常開発
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300">
                                        <Clock size={13} className="text-cyan-400" />
                                        目安: 2〜4ヶ月〜
                                    </span>
                                </div>
                                <div>
                                    <h2 className="font-sans text-xl sm:text-2xl font-bold text-white">
                                        Digital Solutions（オーダーメイド開発）
                                    </h2>
                                    <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                                        要件定義からUI/UX設計・堅牢なアーキテクチャ構築まで、長期運用や独自体験を重視するプロジェクト向け。
                                    </p>
                                </div>
                                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-cyan-400 shrink-0 mt-0.5" />
                                        <span>複雑な業務要件や独自UI・デザインシステムまで妥協なく設計</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-cyan-400 shrink-0 mt-0.5" />
                                        <span>将来の機能拡張・チーム引き継ぎも見据えた保守性の高い実装</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="pt-4 border-t border-cyan-500/15 flex items-center justify-between">
                                <span className="text-xs font-mono text-slate-400">4つの専門領域</span>
                                <button
                                    type="button"
                                    onClick={() => scrollToSection('digital-solutions')}
                                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-cyan-300 hover:text-cyan-200 transition-colors cursor-pointer"
                                >
                                    <span>通常開発のメニューを見る</span>
                                    <ArrowDown size={15} />
                                </button>
                            </div>
                        </div>

                        <div className="rounded-2xl nl-glass p-6 sm:p-7 flex flex-col justify-between gap-5">
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-400/35 text-indigo-200">
                                        <Sparkles size={13} className="text-cyan-300" />
                                        STYLE 02 ｜ AI駆動型開発
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 font-mono text-xs text-slate-300">
                                        <Clock size={13} className="text-indigo-300" />
                                        目安: 2週間〜1.5ヶ月
                                    </span>
                                </div>
                                <div>
                                    <h2 className="font-sans text-xl sm:text-2xl font-bold text-white">
                                        AI-Driven Development（高速MVP開発）
                                    </h2>
                                    <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">
                                        AI開発ツールと経験豊富なエンジニアの品質監修を組み合わせ、短期間・低リスクでアイデアを動く形にするアプローチ。
                                    </p>
                                </div>
                                <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-indigo-300 shrink-0 mt-0.5" />
                                        <span>新規事業・PoC・MVPを最短数週間でローンチし市場検証を加速</span>
                                    </li>
                                    <li className="flex items-start gap-2">
                                        <CheckCircle2 size={15} className="text-indigo-300 shrink-0 mt-0.5" />
                                        <span>AI生成コードも人間が設計・セキュリティ観点で徹底レビュー</span>
                                    </li>
                                </ul>
                            </div>

                            <div className="pt-4 border-t border-indigo-400/20 flex items-center justify-between">
                                <span className="text-xs font-mono text-slate-400">3つの高速パッケージ</span>
                                <button
                                    type="button"
                                    onClick={() => scrollToSection('ai-driven-development')}
                                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-indigo-300 hover:text-cyan-200 transition-colors cursor-pointer"
                                >
                                    <span>AI駆動型開発を見る</span>
                                    <ArrowDown size={15} />
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Section 01: Digital Solutions */}
                <section id="digital-solutions" className="scroll-mt-28">
                    <div className="border-b border-cyan-500/20 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <div className="font-mono text-xs text-cyan-400 tracking-[0.25em] uppercase mb-2 font-semibold">
                                // 01 DIGITAL SOLUTIONS ｜ 通常開発
                            </div>
                            <h2 className="font-sans text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
                                4つの専門開発・デザイン領域
                            </h2>
                        </div>
                        <p className="font-sans text-xs sm:text-sm text-slate-400">
                            各カードから詳細な開発ステップ・ワークフローをご確認いただけます。
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
                        {SERVICES.map((service, index) => {
                            const IconComp = service.icon;
                            const meta = SERVICE_META[service.id];
                            return (
                                <button
                                    type="button"
                                    key={service.id}
                                    onClick={() => handleServiceClick(index)}
                                    className="group relative w-full text-left rounded-2xl nl-glass nl-glass-hover p-6 sm:p-7 transition-all duration-300 flex flex-col gap-5 cursor-pointer overflow-hidden hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
                                >
                                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/0 to-transparent group-hover:via-cyan-400/70 transition-all duration-500 pointer-events-none" />

                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-4 min-w-0">
                                            <div className="w-12 h-12 shrink-0 rounded-xl bg-cyan-950/70 border border-cyan-400/30 flex items-center justify-center text-cyan-300 group-hover:scale-105 group-hover:border-cyan-400 group-hover:shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-all duration-300">
                                                <IconComp size={22} />
                                            </div>
                                            <div className="min-w-0">
                                                <span className="block text-[11px] font-mono tracking-wider text-cyan-400/90 uppercase truncate">
                                                    {service.title}
                                                </span>
                                                <h3 className="text-xl sm:text-2xl font-bold text-white mt-0.5 leading-snug group-hover:text-cyan-200 transition-colors">
                                                    {service.titleJa}
                                                </h3>
                                            </div>
                                        </div>
                                        <span className="font-display text-3xl sm:text-4xl font-black text-stroke-cyan opacity-40 group-hover:opacity-90 leading-none select-none shrink-0 transition-opacity duration-300">
                                            0{index + 1}
                                        </span>
                                    </div>

                                    <p className="font-sans text-sm sm:text-[15px] text-slate-300/95 leading-relaxed">
                                        {service.description}
                                    </p>

                                    {meta && (
                                        <div className="rounded-xl bg-white/[0.025] border border-cyan-500/15 p-3.5 space-y-2 text-xs flex-grow">
                                            <div className="flex items-start gap-2">
                                                <span className="font-mono text-cyan-400 shrink-0 font-semibold">おすすめ:</span>
                                                <span className="text-slate-200 leading-relaxed">{meta.recommendedFor}</span>
                                            </div>
                                            <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1.5 border-t border-white/5 text-slate-400">
                                                <span><strong className="font-mono text-slate-300 font-medium">期間目安:</strong> {meta.timeline}</span>
                                                <span><strong className="font-mono text-slate-300 font-medium">成果物:</strong> {meta.deliverable}</span>
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-4 border-t border-cyan-500/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                                        <div className="flex flex-wrap gap-1.5">
                                            {service.tags.map(tag => (
                                                <span key={tag} className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-950/50 border border-cyan-500/20 text-cyan-200/85">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="flex items-center gap-1.5 text-cyan-300 font-sans text-xs sm:text-sm font-semibold group-hover:text-cyan-200 shrink-0 self-end sm:self-auto">
                                            <span>ワークフローを見る</span>
                                            <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Section 02: AI-Driven Development */}
                <section id="ai-driven-development" className="scroll-mt-28">
                    <div className="border-b border-cyan-500/20 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <div className="font-mono text-xs text-indigo-300 tracking-[0.25em] uppercase mb-2 font-semibold">
                                // 02 AI-DRIVEN DEVELOPMENT ｜ AI駆動型開発
                            </div>
                            <h2 className="font-sans text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
                                スピード重視のAI駆動パッケージ
                            </h2>
                        </div>
                        {onNavigate && (
                            <button
                                type="button"
                                onClick={() => onNavigate('ai_services')}
                                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-sans font-semibold text-indigo-300 hover:text-cyan-200 transition-colors cursor-pointer self-start md:self-auto"
                            >
                                <span>AI駆動型開発の特徴を詳しく見る</span>
                                <ArrowRight size={15} />
                            </button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
                        {AI_SERVICES.map((service, index) => {
                            const IconComp = service.icon;
                            const meta = AI_SERVICE_META[service.id];
                            return (
                                <button
                                    type="button"
                                    key={service.id}
                                    onClick={() => handleAIServiceClick(index)}
                                    className="group relative w-full text-left rounded-2xl nl-glass nl-glass-hover p-6 transition-all duration-300 flex flex-col gap-4 cursor-pointer overflow-hidden hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
                                >
                                    <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/0 to-transparent group-hover:via-cyan-400/70 transition-all duration-500 pointer-events-none" />

                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3.5 min-w-0">
                                            <div className="w-11 h-11 shrink-0 rounded-xl bg-indigo-950/70 border border-indigo-400/30 flex items-center justify-center text-cyan-300 group-hover:scale-105 group-hover:border-cyan-400 group-hover:shadow-[0_0_18px_rgba(56,189,248,0.25)] transition-all duration-300">
                                                <IconComp size={20} />
                                            </div>
                                            <div className="min-w-0">
                                                <span className="block text-[11px] font-mono tracking-wider text-indigo-300/90 uppercase truncate">
                                                    {service.title}
                                                </span>
                                                <h3 className="text-lg sm:text-xl font-bold text-white mt-0.5 leading-snug group-hover:text-cyan-200 transition-colors">
                                                    {service.titleJa}
                                                </h3>
                                            </div>
                                        </div>
                                        <span className="font-mono text-xs font-bold text-cyan-300/80 bg-cyan-950/60 border border-cyan-500/25 px-2.5 py-1 rounded-md shrink-0">
                                            AI-0{index + 1}
                                        </span>
                                    </div>

                                    <p className="font-sans text-sm text-slate-300/95 leading-relaxed">
                                        {service.description}
                                    </p>

                                    {meta && (
                                        <div className="rounded-xl bg-indigo-950/25 border border-indigo-400/15 p-3 space-y-1.5 text-xs flex-grow">
                                            <p className="text-slate-200 leading-relaxed">
                                                <span className="font-mono text-indigo-300 font-semibold mr-1.5">おすすめ:</span>
                                                {meta.recommendedFor}
                                            </p>
                                            <p className="text-slate-400 font-mono">
                                                期間目安: <span className="text-cyan-200">{meta.timeline}</span>
                                            </p>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-3.5 pt-1">
                                        <div className="flex flex-wrap gap-1.5">
                                            {service.tags.map(tag => (
                                                <span key={tag} className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-indigo-950/50 border border-indigo-400/20 text-cyan-200/85">
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="pt-3.5 border-t border-cyan-500/15 flex items-center justify-between text-cyan-300 font-sans text-xs sm:text-sm font-semibold group-hover:text-cyan-200">
                                            <span>ワークフローを見る</span>
                                            <ArrowUpRight size={16} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Section 03: In-House Projects */}
                <section id="technical-proof">
                    <div className="border-b border-cyan-500/20 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <div className="font-mono text-xs text-cyan-400 tracking-[0.25em] uppercase mb-2 font-semibold">
                                // 03 IN-HOUSE PROJECTS ｜ 自社企画プロジェクト
                            </div>
                            <h2 className="font-sans text-2xl sm:text-3xl font-bold text-white tracking-tight">
                                自社企画×AIで構築したプロダクト例
                            </h2>
                        </div>
                        <p className="font-sans text-xs sm:text-sm text-slate-400 max-w-md">
                            UI/UX設計とAIコーディングを組み合わせ、さまざまな領域で自社開発を進めているプロジェクトです。
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
                        {PROJECTS.map((project, index) => (
                            <a
                                key={project.id}
                                href={project.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group rounded-2xl nl-glass nl-glass-hover overflow-hidden transition-all duration-300 flex flex-col hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38bdf8]"
                            >
                                <div className="relative h-40 overflow-hidden bg-[#03070d] border-b border-cyan-500/15">
                                    <img
                                        src={project.image}
                                        alt={project.title}
                                        className={`w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500 ${project.imageClassName ?? ''}`}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#040913]/90 via-[#040913]/20 to-transparent pointer-events-none" />
                                    <span className="absolute top-3 left-3 font-mono text-[10px] font-bold tracking-wider px-2.5 py-1 rounded-full bg-[#03070d]/85 border border-cyan-400/35 text-cyan-300 backdrop-blur-sm">
                                        {PROJECT_DOMAIN_MAP[project.id] ?? `CASE 0${index + 1}`}
                                    </span>
                                </div>

                                <div className="p-5 flex flex-col justify-between gap-3 flex-grow">
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
                                                {project.title}
                                            </h3>
                                            <ExternalLink size={15} className="text-cyan-400/70 group-hover:text-cyan-300 shrink-0 transition-colors" />
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                                            {project.description}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                                        {project.tags.slice(0, 3).map(tag => (
                                            <span key={tag} className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/[0.04] border border-cyan-500/15 text-slate-300">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </a>
                        ))}
                    </div>
                </section>

                {/* Bottom CTA: Pricing + Contact */}
                {onNavigate && (
                    <div
                        className="rounded-[18px] border border-[rgba(186,230,253,0.24)] backdrop-blur-[22px] p-7 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative overflow-hidden"
                        style={{ background: 'linear-gradient(180deg, rgba(14,116,184,0.32), rgba(6,36,78,0.34))' }}
                    >
                        <div
                            className="absolute top-0 left-[15%] right-[15%] h-px pointer-events-none"
                            style={{ background: 'linear-gradient(90deg, transparent, rgba(186,230,253,0.8), transparent)' }}
                        />
                        <div>
                            <p className="font-mono text-xs text-[#38bdf8] tracking-[0.2em] uppercase mb-2">
                                // NEXT STEP
                            </p>
                            <h3 className="font-light text-xl sm:text-2xl text-[#f0f9ff]">
                                どちらの開発スタイルが合うか迷っている場合も、お気軽にご相談ください。
                            </h3>
                            <p className="font-sans text-sm text-[rgba(224,242,254,0.75)] mt-1.5">
                                料金の目安を確認したい方は料金ページ、具体的なご相談はお問い合わせからどうぞ。
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 shrink-0">
                            <button
                                type="button"
                                onClick={() => onNavigate('pricing')}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-[11px] border border-[rgba(186,230,253,0.4)] bg-white/[0.04] hover:bg-white/[0.12] text-[#f0f9ff] font-sans text-sm font-medium transition-all cursor-pointer"
                            >
                                <span>料金プランを見る</span>
                                <ArrowRight size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() => onNavigate('contact')}
                                className="inline-flex items-center gap-2 px-7 py-3 rounded-[11px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white font-sans text-sm font-medium shadow-[0_8px_26px_rgba(14,165,233,0.4)] hover:-translate-y-0.5 transition-all cursor-pointer"
                            >
                                <span>無料相談・お問い合わせ</span>
                                <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Services;
