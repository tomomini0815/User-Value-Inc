import React from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight } from 'lucide-react';
import { PageId } from '../types';

interface PricingProps {
    onNavigate: (page: PageId) => void;
}

// 通常開発プラン
const STANDARD_PLANS = [
    {
        id: 'light',
        name: 'ライトプラン',
        nameEn: 'LIGHT',
        description: '小規模サイト・LP制作に最適',
        price: '30',
        priceUnit: '万円〜',
        period: '制作期間：約2〜4週間',
        color: 'from-white/20 to-white/10',
        features: [
            { text: 'ページ数：1〜5ページ', included: true },
            { text: 'レスポンシブ対応', included: true },
            { text: 'お問い合わせフォーム', included: true },
            { text: 'SEO基本設定', included: true },
            { text: 'テンプレートデザイン', included: true },
            { text: 'オリジナルデザイン', included: false },
            { text: 'アニメーション実装', included: false },
        ],
        recommended: false,
        note: '名刺代わりのシンプルなサイトに',
    },
    {
        id: 'standard',
        name: 'スタンダードプラン',
        nameEn: 'STANDARD',
        description: '中小企業のコーポレートサイトに',
        price: '80',
        priceUnit: '万円〜',
        period: '制作期間：約1〜2ヶ月',
        color: 'from-white/30 to-white/15',
        features: [
            { text: 'ページ数：5〜15ページ', included: true },
            { text: 'レスポンシブ対応', included: true },
            { text: 'お問い合わせフォーム', included: true },
            { text: 'SEO基本設定', included: true },
            { text: 'オリジナルデザイン', included: true },
            { text: 'アニメーション実装', included: true },
            { text: '保守・運用サポート', included: false },
        ],
        recommended: true,
        note: '最も人気のプラン',
    },
    {
        id: 'premium',
        name: 'プレミアムプラン',
        nameEn: 'PREMIUM',
        description: '大規模サイト・Webアプリ開発に',
        price: '200',
        priceUnit: '万円〜',
        period: '制作期間：約2〜6ヶ月',
        color: 'from-white/25 to-white/10',
        features: [
            { text: 'ページ数：15ページ以上', included: true },
            { text: 'レスポンシブ対応', included: true },
            { text: 'お問い合わせフォーム', included: true },
            { text: 'SEO基本設定', included: true },
            { text: 'オリジナルデザイン', included: true },
            { text: 'アニメーション実装', included: true },
            { text: '保守・運用サポート', included: true },
        ],
        recommended: false,
        note: '複雑な機能やシステム連携が必要な場合',
    },
];

// AI開発プラン
const AI_PLANS = [
    {
        id: 'ai-starter',
        name: 'AI スタータープラン',
        nameEn: 'AI STARTER',
        description: 'AIを活用した高速LP・サイト制作',
        price: '15',
        priceUnit: '万円〜',
        period: '制作期間：約1〜2週間',
        color: 'from-white/20 to-white/10',
        features: [
            { text: 'ページ数：1〜3ページ', included: true },
            { text: 'レスポンシブ対応', included: true },
            { text: 'お問い合わせフォーム', included: true },
            { text: 'SEO基本設定', included: true },
            { text: 'AI生成デザイン', included: true },
            { text: '高速納品（最短1週間）', included: true },
            { text: 'カスタムアニメーション', included: false },
        ],
        recommended: false,
        note: 'スピード重視のプロジェクトに',
    },
    {
        id: 'ai-business',
        name: 'AI ビジネスプラン',
        nameEn: 'AI BUSINESS',
        description: 'AIエージェントによる本格Web開発',
        price: '50',
        priceUnit: '万円〜',
        period: '制作期間：約2〜4週間',
        color: 'from-white/30 to-white/15',
        features: [
            { text: 'ページ数：5〜10ページ', included: true },
            { text: 'レスポンシブ対応', included: true },
            { text: 'お問い合わせフォーム', included: true },
            { text: 'SEO基本設定', included: true },
            { text: 'オリジナルデザイン', included: true },
            { text: 'カスタムアニメーション', included: true },
            { text: 'エンジニアによる最終チェック', included: true },
        ],
        recommended: true,
        note: 'コスパ最強のAI開発',
    },
    {
        id: 'ai-enterprise',
        name: 'AI エンタープライズ',
        nameEn: 'AI ENTERPRISE',
        description: 'AIによるフルスタック開発',
        price: '100',
        priceUnit: '万円〜',
        period: '制作期間：約1〜2ヶ月',
        color: 'from-white/25 to-white/10',
        features: [
            { text: 'ページ数：無制限', included: true },
            { text: 'レスポンシブ対応', included: true },
            { text: 'カスタム機能開発', included: true },
            { text: 'SEO最適化', included: true },
            { text: 'オリジナルデザイン', included: true },
            { text: 'カスタムアニメーション', included: true },
            { text: 'エンジニアによる最終チェック', included: true },
            { text: '保守・運用サポート', included: true },
        ],
        recommended: false,
        note: 'Webアプリ・SaaS開発に最適',
    },
];

// オプション料金
const OPTIONS = [
    { name: 'ロゴデザイン', price: '5万円〜' },
    { name: '多言語対応', price: '10万円〜' },
    { name: 'コピーライティング', price: '3万円〜 / ページ' },
    { name: 'EC機能（カート・決済）', price: '30万円〜' },
    { name: '会員機能', price: '20万円〜' },
    { name: '予約システム', price: '15万円〜' },
    { name: 'SEO対策（継続）', price: '5万円〜 / 月' },
    { name: '保守・運用', price: '2万円〜 / 月' },
];

// FAQ
const FAQ = [
    {
        question: '仕様やアイデアがまだ固まっていませんが、相談できますか？',
        answer: 'はい、もちろんです。「こんなサービスを作りたい」「今の業務を効率化したい」といった漠然とした段階からヒアリングし、要件整理や動くプロトタイプのご提案まで一緒に進めます。',
    },
    {
        question: 'お見積りや初回の相談は無料ですか？',
        answer: 'はい、初回のご相談・ヒアリング・概算お見積りはすべて無料です。ご予算感や優先順位に合わせた複数パターンのご提案も可能ですので、お気軽にお問い合わせください。',
    },
    {
        question: 'AI開発と通常開発の違いは何ですか？',
        answer: 'AI開発ではAIエージェントがコーディングやテストを高速化するため、開発期間を従来の2〜3倍短縮しコストも抑えられます。設計・セキュリティ・品質は人間が監修するため、安心して導入いただけます。',
    },
    {
        question: 'AI開発で機密情報や社内データが学習に使われる心配はありますか？',
        answer: '学習に二次利用されない設定（オプトアウト適用済みのAPI・エンタープライズ環境）で開発を行うため、お客様の機密情報やソースコードが外部モデルの学習に使われることはありません。NDA（秘密保持契約）の締結にも対応しています。',
    },
    {
        question: '制作期間はどのくらいですか？',
        answer: 'LP・WebサイトやAI駆動型MVPであれば最短1〜4週間、本格的なWebアプリ・SaaS・モバイルアプリ開発では1.5〜6ヶ月程度が目安です。ご希望の公開時期に合わせてスケジュールをご提案します。',
    },
    {
        question: '制作費用の支払い方法は？',
        answer: '基本的に、契約時に50%、納品時に残り50%をお支払いいただいております。プロジェクトの規模やご事情に応じて、分割払いやマイルストーン払いも柔軟に承ります。',
    },
    {
        question: '社内にIT・Webの詳しい担当者がいなくても大丈夫ですか？',
        answer: 'はい、問題ありません。専門用語はなるべく使わず分かりやすくご説明し、ドメイン・サーバー手配から公開後の運用方法まで丁寧に伴走サポートいたします。',
    },
    {
        question: '全国どこからでも依頼できますか？',
        answer: 'はい、全国リモートで対応しております。オンラインミーティングやチャット、画面共有・プロトタイプ共有を活用し、距離を感じさせないスムーズな進行を心がけています。',
    },
    {
        question: '納品されたソースコードやデザインの著作権はどうなりますか？',
        answer: '開発費用のご入金完了後、お客様向けに独自制作したデザインおよびソースコードの権利は原則お客様へ帰属します（汎用ライブラリ・OSS等を除く）。契約時に範囲を明文化いたします。',
    },
    {
        question: '納品後の修正や保守・運用もお願いできますか？',
        answer: '納品後30日間は軽微な不具合・文言修正を無償で対応いたします。公開後の継続的な保守・監視・機能追加・UI改善についても、月額2万円〜の保守プランをご用意しています。',
    },
    {
        question: 'サーバー・ドメインの費用は含まれますか？',
        answer: 'サーバー・ドメインの選定や取得代行はサポートいたしますが、利用実費はお客様のご負担となります（小規模サイトで年間1〜2万円程度が目安です）。',
    },
    {
        question: '既存サイトやアプリの一部改修・UI改善だけでも依頼できますか？',
        answer: 'はい、可能です。既存プロダクトのUI/UX監査、デザインリニューアル、特定機能のみの追加開発やLP単体制作など、スポットのご依頼にも柔軟に対応しています。',
    },
];

// プランカードコンポーネント
const PlanCard: React.FC<{
    plan: typeof STANDARD_PLANS[0];
    index: number;
    onSelect: () => void;
}> = ({ plan, index, onSelect }) => (
    <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, delay: index * 0.08 }}
        className={`relative group rounded-2xl p-5 sm:p-6 transition-all duration-500 hover:-translate-y-1 flex flex-col justify-between h-full overflow-hidden ${
            plan.recommended
                ? 'border border-[rgba(186,230,253,0.48)] shadow-[0_24px_64px_rgba(14,165,233,0.26)]'
                : 'nl-glass nl-glass-hover'
        }`}
        style={
            plan.recommended
                ? { background: 'linear-gradient(155deg, rgba(56,189,248,0.34) 0%, rgba(14,165,233,0.24) 55%, rgba(2,132,199,0.32) 100%)', backdropFilter: 'blur(22px)' }
                : undefined
        }
    >
        {/* Top subtle highlight line for recommended plan */}
        {plan.recommended && (
            <div
                className="absolute top-0 left-[12%] right-[12%] h-px pointer-events-none"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(186,230,253,0.9), transparent)' }}
            />
        )}

        <div className="flex flex-col flex-1">
            {/* Top Row: Label + Badge */}
            <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`font-mono text-[11px] uppercase tracking-[0.16em] ${plan.recommended ? 'text-[#bae6fd]' : 'text-[#7dd3fc]'}`}>
                    {plan.nameEn}
                </span>
                {plan.recommended && (
                    <span className="bg-[#38bdf8] text-[#040b18] text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-[0_0_14px_rgba(56,189,248,0.45)]">
                        RECOMMENDED
                    </span>
                )}
            </div>

            {/* Title & Description */}
            <div className="mb-4">
                <h3 className="font-medium text-xl sm:text-2xl text-[#f0f9ff] tracking-[-0.015em] mb-1.5">{plan.name}</h3>
                <p className="text-xs sm:text-sm text-[rgba(224,242,254,0.74)] leading-relaxed min-h-[2.4rem]">{plan.description}</p>
            </div>

            {/* Price Block */}
            <div className="mb-5 pb-4 border-b border-[rgba(186,230,253,0.16)] flex items-end justify-between gap-2 flex-wrap">
                <div className="flex items-baseline gap-1">
                    <span className="font-light text-4xl sm:text-[42px] leading-none tracking-[-0.035em] text-white tabular-nums">{plan.price}</span>
                    <span className="text-[rgba(224,242,254,0.78)] text-sm font-medium">{plan.priceUnit}</span>
                </div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-white/[0.06] border border-[rgba(186,230,253,0.16)] text-[10px] font-mono text-[rgba(224,242,254,0.78)]">
                    {plan.period}
                </span>
            </div>

            {/* Features */}
            <ul className="space-y-2 mb-5 text-xs sm:text-sm flex-1">
                {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                        <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                            feature.included ? 'bg-[rgba(56,189,248,0.22)] text-[#7dd3fc]' : 'bg-white/[0.05] text-[rgba(224,242,254,0.22)]'
                        }`}>
                            <Check className="w-2.5 h-2.5" />
                        </div>
                        <span className={`leading-snug ${feature.included ? 'text-[rgba(240,249,255,0.9)]' : 'text-[rgba(224,242,254,0.34)] line-through'}`}>
                            {feature.text}
                        </span>
                    </li>
                ))}
            </ul>
        </div>

        {/* Footer Note & Action */}
        <div className="pt-3.5 border-t border-[rgba(186,230,253,0.14)] space-y-3">
            <p className="text-[11px] text-[rgba(186,230,253,0.7)] leading-relaxed">{plan.note}</p>
            <button
                type="button"
                onClick={onSelect}
                className={`w-full py-2 px-4 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                    plan.recommended
                        ? 'bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#040b18] font-semibold shadow-[0_8px_20px_rgba(56,189,248,0.32)]'
                        : 'bg-white/[0.06] hover:bg-white/[0.14] text-[#f0f9ff] border border-[rgba(186,230,253,0.22)]'
                }`}
            >
                <span>このプランで相談する</span>
                <ArrowRight className="w-3.5 h-3.5" />
            </button>
        </div>
    </motion.div>
);

const PLAN_INQUIRY_MAP: Record<string, string[]> = {
    'ai-starter': ['Webサイト・LP制作', 'AI駆動型MVP・プロトタイプ開発', 'お見積もり・料金の相談'],
    'ai-business': ['AI駆動型MVP・プロトタイプ開発', 'Webアプリ・SaaS開発', 'お見積もり・料金の相談'],
    'ai-enterprise': ['AI駆動型MVP・プロトタイプ開発', 'Webアプリ・SaaS開発', 'お見積もり・料金の相談'],
    'light': ['Webサイト・LP制作', 'お見積もり・料金の相談'],
    'standard': ['Webサイト・LP制作', 'UI/UXデザイン・改善', 'お見積もり・料金の相談'],
    'premium': ['Webアプリ・SaaS開発', 'UI/UXデザイン・改善', 'お見積もり・料金の相談'],
};

const Pricing: React.FC<PricingProps> = ({ onNavigate }) => {
    const handleSelectPlan = (plan: { id: string; name: string; price: string; priceUnit: string }) => {
        try {
            const types = PLAN_INQUIRY_MAP[plan.id] ?? ['お見積もり・料金の相談'];
            const planLabel = `${plan.name}（${plan.price}${plan.priceUnit}）`;
            window.sessionStorage.setItem(
                'uv_contact_preset',
                JSON.stringify({
                    types,
                    plans: [planLabel],
                })
            );
        } catch {
            // ignore storage errors
        }
        onNavigate('contact');
    };

    const handleConsultEstimate = () => {
        try {
            window.sessionStorage.setItem(
                'uv_contact_preset',
                JSON.stringify({ types: ['お見積もり・料金の相談'] })
            );
        } catch {
            // ignore storage errors
        }
        onNavigate('contact');
    };

    return (
        <div className="bg-transparent min-h-screen pt-28 sm:pt-32 pb-16">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
                {/* Header */}
                <div className="border-b border-[rgba(186,230,253,0.16)] pb-10 mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <p className="font-mono text-xs text-[#38bdf8] mb-3 uppercase tracking-[0.2em]">
                            // PRICING ｜ 料金プラン
                        </p>
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.7 }}
                            className="font-light text-4xl sm:text-5xl md:text-6xl leading-[1.08] tracking-[-0.028em] text-[#f0f9ff]"
                        >
                            Plans &amp; <span className="nl-serif text-[#38bdf8] text-[1.12em]">pricing.</span>
                        </motion.h1>
                    </div>
                    <p className="text-[rgba(224,242,254,0.74)] text-sm md:text-base leading-relaxed max-w-md">
                        プロジェクトの規模や要件に応じて、最適なプランをご提案いたします。下記は目安となります。詳細はお気軽にお問い合わせください。
                    </p>
                </div>

                <div className="space-y-20">
                {/* AI Development Plans */}
                <section>
                    <div className="mb-10">
                        <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] uppercase block mb-2">// 01 AI-DRIVEN DEVELOPMENT</span>
                        <h2 className="font-light text-3xl md:text-4xl text-[#f0f9ff] mb-3">AI開発プラン</h2>
                        <p className="text-[rgba(224,242,254,0.72)] text-sm sm:text-base max-w-2xl">
                            AIエージェントを活用した次世代の開発手法。従来の2〜3倍のスピードで高品質なサイト・アプリを納品します。
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {AI_PLANS.map((plan, index) => (
                            <PlanCard key={plan.id} plan={plan} index={index} onSelect={() => handleSelectPlan(plan)} />
                        ))}
                    </div>
                </section>

                {/* Standard Development Plans */}
                <section className="border-t border-[rgba(186,230,253,0.15)] pt-16">
                    <div className="mb-10">
                        <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] uppercase block mb-2">// 02 STANDARD DEVELOPMENT</span>
                        <h2 className="font-light text-3xl md:text-4xl text-[#f0f9ff] mb-3">通常開発プラン</h2>
                        <p className="text-[rgba(224,242,254,0.72)] text-sm sm:text-base max-w-2xl">
                            丁寧なヒアリングと緻密な設計で、ビジネスに最適化されたWebサイト・アプリケーションを制作します。
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {STANDARD_PLANS.map((plan, index) => (
                            <PlanCard key={plan.id} plan={plan} index={index} onSelect={() => handleSelectPlan(plan)} />
                        ))}
                    </div>
                </section>

                {/* Options Section */}
                <section className="border-t border-[rgba(186,230,253,0.15)] pt-16">
                    <div className="mb-10">
                        <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] uppercase block mb-2">// 03 OPTIONS</span>
                        <h2 className="font-light text-3xl md:text-4xl text-[#f0f9ff] mb-2">オプション料金</h2>
                        <p className="text-[rgba(224,242,254,0.72)] text-sm sm:text-base">ご要望に応じて追加可能なオプションサービスです。</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {OPTIONS.map((option, idx) => (
                            <div
                                key={option.name}
                                className="nl-glass nl-glass-hover rounded-xl px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 transition-all duration-300"
                            >
                                <div className="flex items-baseline gap-3 min-w-0">
                                    <span className="font-mono text-[11px] text-[rgba(186,230,253,0.48)] shrink-0">
                                        {String(idx + 1).padStart(2, '0')}
                                    </span>
                                    <p className="text-[#f0f9ff] font-medium text-sm sm:text-base leading-snug truncate">
                                        {option.name}
                                    </p>
                                </div>
                                <p className="text-[#7dd3fc] font-mono text-base sm:text-lg font-medium shrink-0">
                                    {option.price}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="border-t border-[rgba(186,230,253,0.15)] pt-16">
                    <div className="mb-10">
                        <span className="font-mono text-[#38bdf8] text-xs tracking-[0.2em] uppercase block mb-2">// 04 FAQ</span>
                        <h2 className="font-light text-3xl md:text-4xl text-[#f0f9ff]">よくあるご質問</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {FAQ.map((item, index) => (
                            <div
                                key={index}
                                className={`nl-glass rounded-xl p-5 flex flex-col gap-2.5 ${
                                    index === FAQ.length - 1 && FAQ.length % 2 === 1 ? 'md:col-span-2' : ''
                                }`}
                            >
                                <div className="flex items-baseline gap-2.5">
                                    <span className="font-mono text-[11px] text-[#7dd3fc] shrink-0">
                                        Q{String(index + 1).padStart(2, '0')}
                                    </span>
                                    <h3 className="text-[#f0f9ff] font-medium text-sm sm:text-base leading-snug">{item.question}</h3>
                                </div>
                                <p className="text-[rgba(224,242,254,0.74)] text-xs sm:text-sm leading-relaxed pt-2 border-t border-[rgba(186,230,253,0.1)]">
                                    {item.answer}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* CTA Section */}
                <section>
                    <div
                        className="rounded-[18px] border border-[rgba(186,230,253,0.24)] backdrop-blur-[22px] p-9 sm:p-12 text-center relative overflow-hidden"
                        style={{ background: 'linear-gradient(180deg, rgba(14,116,184,0.32), rgba(6,36,78,0.34))' }}
                    >
                        <div
                            className="absolute top-0 left-[15%] right-[15%] h-px pointer-events-none"
                            style={{ background: 'linear-gradient(90deg, transparent, rgba(186,230,253,0.8), transparent)' }}
                        />
                        <h2 className="font-light text-3xl md:text-4xl text-[#f0f9ff] mb-4">
                            まずはお気軽に<span className="nl-serif text-[#7dd3fc] mx-1.5">consult</span>ください
                        </h2>
                        <p className="text-[rgba(224,242,254,0.76)] text-sm sm:text-base mb-8 max-w-xl mx-auto leading-relaxed">
                            ご予算やご要望をお聞かせいただければ、最適なプランをご提案いたします。お見積りは無料です。
                        </p>
                        <button
                            type="button"
                            onClick={handleConsultEstimate}
                            className="inline-flex items-center gap-2 bg-[#0ea5e9] hover:bg-[#38bdf8] text-white px-8 py-3.5 rounded-[11px] font-medium text-sm sm:text-base shadow-[0_8px_26px_rgba(14,165,233,0.4)] hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer"
                        >
                            <span>無料相談・お見積り</span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                </section>
                </div>
            </div>
        </div>
    );
};

export default Pricing;
