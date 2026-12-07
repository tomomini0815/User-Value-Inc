import React from 'react';
import { PageId } from '../types';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative z-10 text-[#f0f9ff] pt-24 md:pt-32 pb-8 px-4 sm:px-6 md:px-12 lg:px-16">
      <div className="max-w-[1360px] mx-auto">
        {/* Link Grid */}
        <div className="grid grid-cols-2 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr] gap-y-10 gap-x-8 pb-10 border-b border-[rgba(186,230,253,0.24)]">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-[21px] font-semibold tracking-[-0.015em] text-white cursor-pointer"
            >
              <span className="nl-orb w-7 h-7 rounded-full shrink-0" />
              <span>User Value</span>
            </button>
            <p className="text-[14px] md:text-[15px] leading-[1.55] text-[rgba(224,242,254,0.78)] max-w-[280px] mt-4">
              課題整理からUI/UX設計、Web・アプリ実装、AI駆動型MVP開発まで一貫して伴走するデジタルプロダクトスタジオ。
            </p>
            <div className="inline-flex items-center gap-2 h-6 px-2.5 rounded-md mt-5 font-mono text-[11px] tracking-[0.02em] text-[#e0f2fe] bg-[rgba(56,189,248,0.16)] border border-[rgba(186,230,253,0.28)]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399] nl-live-dot" />
              <span>新規ご相談 受付中</span>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[rgba(186,230,253,0.74)] mb-4">
              SERVICES
            </h4>
            <ul className="space-y-2.5 text-[14.5px] text-[rgba(240,249,255,0.88)]">
              <li><button type="button" onClick={() => onNavigate('service_web')} className="hover:text-white transition-colors cursor-pointer">Webサイト・LP・Webアプリ</button></li>
              <li><button type="button" onClick={() => onNavigate('service_app')} className="hover:text-white transition-colors cursor-pointer">モバイルアプリ制作</button></li>
              <li><button type="button" onClick={() => onNavigate('service_uiux')} className="hover:text-white transition-colors cursor-pointer">UI/UXデザイン</button></li>
              <li><button type="button" onClick={() => onNavigate('service_saas')} className="hover:text-white transition-colors cursor-pointer">SaaS設計・改善</button></li>
            </ul>
          </div>

          {/* AI Studio */}
          <div>
            <h4 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[rgba(186,230,253,0.74)] mb-4">
              AI STUDIO
            </h4>
            <ul className="space-y-2.5 text-[14.5px] text-[rgba(240,249,255,0.88)]">
              <li><button type="button" onClick={() => onNavigate('ai_services')} className="hover:text-white transition-colors cursor-pointer">AI駆動型開発</button></li>
              <li><button type="button" onClick={() => onNavigate('service_ai_web')} className="hover:text-white transition-colors cursor-pointer">AI Webサイト・LP・MVP</button></li>
              <li><button type="button" onClick={() => onNavigate('service_ai_app')} className="hover:text-white transition-colors cursor-pointer">AI モバイルアプリ</button></li>
              <li><button type="button" onClick={() => onNavigate('service_ai_saas')} className="hover:text-white transition-colors cursor-pointer">AI SaaS立ち上げ</button></li>
            </ul>
          </div>

          {/* Pricing & Flow */}
          <div>
            <h4 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[rgba(186,230,253,0.74)] mb-4">
              RESOURCES
            </h4>
            <ul className="space-y-2.5 text-[14.5px] text-[rgba(240,249,255,0.88)]">
              <li><button type="button" onClick={() => onNavigate('services')} className="hover:text-white transition-colors cursor-pointer">サービス一覧</button></li>
              <li><button type="button" onClick={() => onNavigate('pricing')} className="hover:text-white transition-colors cursor-pointer">料金プラン</button></li>
              <li><button type="button" onClick={() => onNavigate('about')} className="hover:text-white transition-colors cursor-pointer">会社概要</button></li>
              <li><button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">お問い合わせ</button></li>
            </ul>
          </div>

          {/* Location */}
          <div>
            <h4 className="font-mono text-[11px] tracking-[0.1em] uppercase text-[rgba(186,230,253,0.74)] mb-4">
              OFFICE
            </h4>
            <ul className="space-y-2.5 text-[14.5px] text-[rgba(240,249,255,0.88)]">
              <li>神奈川・湘南</li>
              <li>2021年2月設立</li>
              <li>全国リモート対応</li>
            </ul>
          </div>
        </div>

        {/* Legal Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-6 text-[13px] text-[rgba(224,242,254,0.72)]">
          <span>©{new Date().getFullYear()} User Value Inc.: Digital Product Studio®</span>
          <div className="flex flex-wrap gap-6">
            <button type="button" onClick={() => onNavigate('privacy')} className="hover:text-white transition-colors cursor-pointer">Privacy</button>
            <button type="button" onClick={() => onNavigate('services')} className="hover:text-white transition-colors cursor-pointer">Services</button>
            <button type="button" onClick={() => onNavigate('contact')} className="hover:text-white transition-colors cursor-pointer">Contact</button>
          </div>
        </div>

        {/* Giant Fading Ghosted Wordmark */}
        <div
          aria-hidden="true"
          className="mt-7 select-none text-center font-light leading-[0.82] tracking-[-0.05em] text-[clamp(64px,15.5vw,224px)] bg-clip-text text-transparent"
          style={{
            backgroundImage: 'linear-gradient(180deg, rgba(224,242,254,0.34), rgba(224,242,254,0) 85%)',
          }}
        >
          User Value
        </div>
      </div>
    </footer>
  );
};

export default Footer;
