import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { COMPANY_INFO } from '../constants';
import { Send, CheckCircle, AlertCircle, Loader } from 'lucide-react';

interface FormData {
    inquiryTypes: string[];
    selectedPlans: string[];
    company: string;
    name: string;
    email: string;
    phone: string;
    message: string;
    privacyAgreed: boolean;
}

const INQUIRY_OPTIONS = [
    'デモ制作相談',
    'Webサイト・LP制作',
    'Webアプリ・SaaS開発',
    'モバイルアプリ制作（iOS / Android）',
    'AI駆動型MVP・プロトタイプ開発',
    'UI/UXデザイン・改善',
    'お見積もり・料金の相談',
    'その他・まずは壁打ち相談',
] as const;

const PLAN_OPTIONS = [
    'AI スタータープラン（15万円〜）',
    'AI ビジネスプラン（50万円〜）',
    'AI エンタープライズ（100万円〜）',
    'ライトプラン（30万円〜）',
    'スタンダードプラン（80万円〜）',
    'プレミアムプラン（200万円〜）',
] as const;

const Contact: React.FC = () => {
    const [formData, setFormData] = useState<FormData>({
        inquiryTypes: [],
        selectedPlans: [],
        company: '',
        name: '',
        email: '',
        phone: '',
        message: '',
        privacyAgreed: false,
    });

    // Apply preset inquiry type(s), plan(s) & optional message safely under React StrictMode
    useEffect(() => {
        let timer: number | undefined;
        try {
            const raw = window.sessionStorage.getItem('uv_contact_preset');
            if (raw) {
                let presetTypes: string[] = [];
                let presetPlans: string[] = [];
                let presetMessage = '';

                if (raw.startsWith('{')) {
                    const parsed = JSON.parse(raw) as { types?: string[]; plans?: string[]; message?: string };
                    if (Array.isArray(parsed.types)) {
                        presetTypes = parsed.types.filter((t) =>
                            (INQUIRY_OPTIONS as readonly string[]).includes(t)
                        );
                    }
                    if (Array.isArray(parsed.plans)) {
                        presetPlans = parsed.plans.filter((p) =>
                            (PLAN_OPTIONS as readonly string[]).includes(p)
                        );
                    }
                    if (typeof parsed.message === 'string') {
                        presetMessage = parsed.message;
                    }
                } else if ((INQUIRY_OPTIONS as readonly string[]).includes(raw)) {
                    presetTypes = [raw];
                }

                if (presetTypes.length > 0 || presetPlans.length > 0 || presetMessage) {
                    setFormData((prev) => ({
                        ...prev,
                        inquiryTypes: Array.from(new Set([...prev.inquiryTypes, ...presetTypes])),
                        selectedPlans: Array.from(new Set([...prev.selectedPlans, ...presetPlans])),
                        message: prev.message || presetMessage,
                    }));
                }

                timer = window.setTimeout(() => {
                    try {
                        window.sessionStorage.removeItem('uv_contact_preset');
                    } catch {
                        // ignore storage errors
                    }
                }, 150);
            }
        } catch {
            // ignore storage errors
        }
        return () => {
            if (timer !== undefined) window.clearTimeout(timer);
        };
    }, []);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    // 自社専用Worker APIエンドポイント
    const API_ENDPOINT = import.meta.env.VITE_CONTACT_API_URL || 'https://steep-darkness-7612.uservalue2021.workers.dev';

    const handleCheckboxChange = (value: string) => {
        setFormData(prev => ({
            ...prev,
            inquiryTypes: prev.inquiryTypes.includes(value)
                ? prev.inquiryTypes.filter(type => type !== value)
                : [...prev.inquiryTypes, value]
        }));
    };

    const handlePlanCheckboxChange = (value: string) => {
        setFormData(prev => ({
            ...prev,
            selectedPlans: prev.selectedPlans.includes(value)
                ? prev.selectedPlans.filter(plan => plan !== value)
                : [...prev.selectedPlans, value]
        }));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // バリデーション
        if (formData.inquiryTypes.length === 0) {
            setErrorMessage('お問い合わせ種別を少なくとも1つ選択してください。');
            setSubmitStatus('error');
            return;
        }

        if (!formData.privacyAgreed) {
            setErrorMessage('プライバシーポリシーに同意してください。');
            setSubmitStatus('error');
            return;
        }

        setIsSubmitting(true);
        setSubmitStatus('idle');
        setErrorMessage('');

        try {
            const response = await fetch(API_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                },
                body: JSON.stringify({
                    inquiryTypes: [...formData.inquiryTypes, ...formData.selectedPlans].join(', '),
                    selectedPlans: formData.selectedPlans.join(', '),
                    company: formData.company,
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    message: formData.message,
                }),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                const errorMsg = data?.error || 'メール送信処理に失敗しました。お手数ですが、info@uservalue.jp まで直接ご連絡ください。';
                throw new Error(errorMsg);
            }

            // 送信成功
            setSubmitStatus('success');
            setFormData({
                inquiryTypes: [],
                selectedPlans: [],
                company: '',
                name: '',
                email: '',
                phone: '',
                message: '',
                privacyAgreed: false,
            });
        } catch (error: any) {
            console.error('Form submission error:', error);
            setSubmitStatus('error');
            setErrorMessage(error.message || '送信処理中にエラーが発生しました。時間をおいて再度お試しいただくか、直接メールでお問い合わせください。');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-transparent pt-28 sm:pt-32 pb-20 px-4 sm:px-6 flex flex-col justify-center">
            <div className="container mx-auto max-w-3xl">
                <div className="space-y-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7 }}
                        className="text-center"
                    >
                        <p className="font-mono text-xs text-[#38bdf8] tracking-[0.2em] uppercase mb-3">
                            // CONTACT ｜ お問い合わせ
                        </p>
                        <h1 className="font-light text-4xl sm:text-5xl md:text-6xl tracking-[-0.028em] text-[#f0f9ff] mb-5 leading-[1.08]">
                            Let&apos;s start a <span className="nl-serif text-[#38bdf8] text-[1.12em]">project.</span>
                        </h1>
                        <p className="text-[rgba(224,242,254,0.74)] max-w-xl mx-auto text-sm sm:text-base leading-relaxed">
                            User Value Inc.は常に新しい挑戦を求めています。あなたのアイデアをお聞かせください。共に素晴らしいものを創りましょう。
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.1 }}
                        className="nl-glass p-6 sm:p-8 md:p-10 rounded-2xl relative overflow-hidden"
                    >
                        <div
                            className="absolute top-0 left-[12%] right-[12%] h-px pointer-events-none"
                            style={{ background: 'linear-gradient(90deg, transparent, rgba(186,230,253,0.7), transparent)' }}
                        />
                        <form className="space-y-8" onSubmit={handleSubmit}>
                            {/* Inquiry Type - Checkboxes */}
                            <div>
                                <label className="block text-sm font-medium mb-3.5 text-[#f0f9ff]">
                                    お問い合わせ種別 <span className="text-[#38bdf8]">*</span>
                                    <span className="ml-3 text-xs font-normal text-[rgba(186,230,253,0.55)]">複数選択可</span>
                                </label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                    {INQUIRY_OPTIONS.map((type) => {
                                        const checked = formData.inquiryTypes.includes(type);
                                        return (
                                            <label
                                                key={type}
                                                className={`flex items-center gap-3 p-3.5 border rounded-xl cursor-pointer transition-all duration-250 ${
                                                    checked
                                                        ? 'border-[#38bdf8] bg-[rgba(56,189,248,0.16)] text-white'
                                                        : 'border-[rgba(186,230,253,0.18)] bg-[rgba(4,16,36,0.35)] text-[rgba(224,242,254,0.8)] hover:border-[rgba(186,230,253,0.38)] hover:bg-[rgba(56,189,248,0.08)]'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    name="inquiry_type"
                                                    value={type}
                                                    checked={checked}
                                                    onChange={() => handleCheckboxChange(type)}
                                                    className="w-4 h-4 rounded accent-[#0ea5e9] bg-transparent"
                                                />
                                                <span className="text-sm">{type}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Pricing Plans - Optional Checkboxes */}
                            <div>
                                <label className="block text-sm font-medium mb-3.5 text-[#f0f9ff]">
                                    ご希望の料金プラン
                                    <span className="ml-3 text-xs font-normal text-[rgba(186,230,253,0.55)]">任意・複数選択可</span>
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                    {PLAN_OPTIONS.map((plan) => {
                                        const checked = formData.selectedPlans.includes(plan);
                                        return (
                                            <label
                                                key={plan}
                                                className={`flex items-center gap-2.5 p-3 border rounded-xl cursor-pointer transition-all duration-250 ${
                                                    checked
                                                        ? 'border-[#38bdf8] bg-[rgba(56,189,248,0.16)] text-white'
                                                        : 'border-[rgba(186,230,253,0.18)] bg-[rgba(4,16,36,0.35)] text-[rgba(224,242,254,0.8)] hover:border-[rgba(186,230,253,0.38)] hover:bg-[rgba(56,189,248,0.08)]'
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    name="selected_plan"
                                                    value={plan}
                                                    checked={checked}
                                                    onChange={() => handlePlanCheckboxChange(plan)}
                                                    className="w-4 h-4 rounded accent-[#0ea5e9] bg-transparent shrink-0"
                                                />
                                                <span className="text-xs sm:text-[13px] leading-snug">{plan}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Company & Name */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-[#f0f9ff]">
                                        会社名 <span className="text-[#38bdf8]">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="company"
                                        value={formData.company}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full bg-[rgba(4,16,36,0.4)] border border-[rgba(186,230,253,0.2)] rounded-xl p-3.5 text-sm sm:text-base text-[#f0f9ff] focus:outline-none focus:border-[#38bdf8] focus:bg-[rgba(14,165,233,0.08)] transition-all placeholder-[rgba(186,230,253,0.35)]"
                                        placeholder="例）株式会社User Value"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-[#f0f9ff]">
                                        お名前 <span className="text-[#38bdf8]">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full bg-[rgba(4,16,36,0.4)] border border-[rgba(186,230,253,0.2)] rounded-xl p-3.5 text-sm sm:text-base text-[#f0f9ff] focus:outline-none focus:border-[#38bdf8] focus:bg-[rgba(14,165,233,0.08)] transition-all placeholder-[rgba(186,230,253,0.35)]"
                                        placeholder="例）山田 太郎"
                                    />
                                </div>
                            </div>

                            {/* Email & Phone */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-[#f0f9ff]">
                                        メールアドレス <span className="text-[#38bdf8]">*</span>
                                    </label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full bg-[rgba(4,16,36,0.4)] border border-[rgba(186,230,253,0.2)] rounded-xl p-3.5 text-sm sm:text-base text-[#f0f9ff] focus:outline-none focus:border-[#38bdf8] focus:bg-[rgba(14,165,233,0.08)] transition-all placeholder-[rgba(186,230,253,0.35)]"
                                        placeholder="例）info@uservalue.co.jp"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2 text-[#f0f9ff]">
                                        電話番号
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className="w-full bg-[rgba(4,16,36,0.4)] border border-[rgba(186,230,253,0.2)] rounded-xl p-3.5 text-sm sm:text-base text-[#f0f9ff] focus:outline-none focus:border-[#38bdf8] focus:bg-[rgba(14,165,233,0.08)] transition-all placeholder-[rgba(186,230,253,0.35)]"
                                        placeholder="例）03-1234-5678"
                                    />
                                </div>
                            </div>

                            {/* Message */}
                            <div>
                                <label className="block text-sm font-medium mb-2 text-[#f0f9ff]">
                                    お問い合わせ内容 <span className="text-[#38bdf8]">*</span>
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleInputChange}
                                    rows={6}
                                    required
                                    className="w-full bg-[rgba(4,16,36,0.4)] border border-[rgba(186,230,253,0.2)] rounded-xl p-3.5 text-sm sm:text-base text-[#f0f9ff] focus:outline-none focus:border-[#38bdf8] focus:bg-[rgba(14,165,233,0.08)] transition-all placeholder-[rgba(186,230,253,0.35)] resize-none"
                                    placeholder="ご相談内容やご質問などをご記入ください"
                                />
                            </div>

                            {/* Privacy Policy Agreement */}
                            <div className="p-5 bg-[rgba(4,16,36,0.4)] border border-[rgba(186,230,253,0.16)] rounded-xl">
                                <div className="flex items-start gap-3.5">
                                    <input
                                        type="checkbox"
                                        id="privacy"
                                        name="privacyAgreed"
                                        checked={formData.privacyAgreed}
                                        onChange={handleInputChange}
                                        required
                                        className="mt-1 w-4 h-4 rounded accent-[#0ea5e9] cursor-pointer"
                                    />
                                    <label htmlFor="privacy" className="text-sm text-[rgba(224,242,254,0.74)] leading-relaxed cursor-pointer">
                                        <a href="/privacy" target="_blank" className="text-[#7dd3fc] font-medium underline hover:text-white transition-colors">プライバシーポリシー</a>
                                        に同意の上、送信してください。
                                        <br />
                                        <span className="text-xs text-[rgba(186,230,253,0.5)] block mt-1">
                                            ※ご入力いただいた個人情報は、お問い合わせへの回答および対応上必要な手続きにのみ利用いたします。
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full py-4 bg-[#0ea5e9] hover:bg-[#38bdf8] text-white font-medium text-base transition-all duration-300 rounded-[11px] shadow-[0_8px_26px_rgba(14,165,233,0.4)] hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 cursor-pointer"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader className="w-5 h-5 animate-spin" />
                                        送信中...
                                    </>
                                ) : (
                                    <>
                                        <Send className="w-5 h-5" />
                                        同意して送信する
                                    </>
                                )}
                            </button>

                            {/* Status Messages - Below Submit Button */}
                            <AnimatePresence mode="wait">
                                {submitStatus === 'success' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="p-6 bg-green-500/10 border border-green-500/30 rounded-lg flex items-start gap-4"
                                    >
                                        <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <h3 className="text-green-400 font-bold text-lg mb-2">送信完了</h3>
                                            <p className="text-green-300/80 text-sm leading-relaxed">
                                                お問い合わせありがとうございます。<br />
                                                内容を確認の上、2営業日以内にご連絡させていただきます。
                                            </p>
                                        </div>
                                    </motion.div>
                                )}

                                {submitStatus === 'error' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-4"
                                    >
                                        <AlertCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <h3 className="text-red-400 font-bold text-lg mb-2">送信エラー</h3>
                                            <p className="text-red-300/80 text-sm">{errorMessage}</p>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </form>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default Contact;