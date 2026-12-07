import React, { useEffect, useState } from 'react';
import { NAV_ITEMS } from '../constants';
import { PageId } from '../types';
import { X, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface HeaderProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavClick = (id: PageId) => {
    onNavigate(id);
    setIsMenuOpen(false);
  };

  return (
    <>
      <header className="fixed top-4 md:top-6 left-4 right-4 md:left-9 md:right-8 z-50 h-12 md:h-[52px] flex items-center justify-between text-[#f4f2ff] pointer-events-none">
        {/* Left: Luminous Orb + Brand */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="pointer-events-auto flex items-center gap-3 md:gap-3.5 text-[19px] md:text-[22px] font-semibold tracking-[-0.015em] hover:opacity-90 transition-opacity cursor-pointer"
        >
          <span className="nl-orb w-7 h-7 md:w-[34px] md:h-[34px] rounded-full shrink-0" />
          <span>User Value</span>
        </button>

        {/* Center: Frosted Glass Menu Pill (Desktop) */}
        <nav
          aria-label="メインナビゲーション"
          className={`hidden md:flex items-center gap-1 p-[5px] rounded-xl border border-[rgba(186,230,253,0.24)] backdrop-blur-[14px] saturate-[1.3] pointer-events-auto absolute left-1/2 -translate-x-1/2 transition-colors duration-300 ${
            scrolled ? 'bg-[rgba(6,22,48,0.68)]' : 'bg-[rgba(56,189,248,0.18)]'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`px-3.5 py-2 rounded-lg text-[14px] font-medium transition-all duration-250 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-white/18 text-white'
                    : 'text-[rgba(240,249,255,0.82)] hover:text-white hover:bg-white/10'
                }`}
              >
                {item.labelJa || item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Action Pills + Mobile Menu Trigger */}
        <div className="flex items-center gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={() => handleNavClick('pricing')}
            className="hidden lg:inline-flex items-center justify-center h-[44px] px-4 rounded-[10px] text-[14px] font-medium whitespace-nowrap bg-[rgba(56,189,248,0.2)] border border-[rgba(186,230,253,0.26)] backdrop-blur-md hover:-translate-y-0.5 hover:bg-[rgba(56,189,248,0.32)] transition-all duration-250 cursor-pointer"
          >
            料金プラン
          </button>

          <button
            type="button"
            onClick={() => handleNavClick('contact')}
            className="inline-flex items-center justify-center h-[38px] md:h-[44px] px-3.5 md:px-[18px] rounded-[9px] md:rounded-[10px] text-[13px] md:text-[14px] font-medium whitespace-nowrap bg-[#082447] border border-[rgba(125,211,252,0.28)] hover:bg-[#0c3566] hover:-translate-y-0.5 transition-all duration-250 cursor-pointer shadow-[0_8px_24px_rgba(2,12,32,0.4)]"
          >
            無料相談 — Contact
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="メニューを開く"
            className="md:hidden w-10 h-10 flex items-center justify-center rounded-[10px] bg-[rgba(56,189,248,0.18)] border border-[rgba(186,230,253,0.24)] backdrop-blur-md active:scale-95 transition-transform cursor-pointer"
          >
            {isMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile Fullscreen Drawer */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 bg-[#040b18]/95 backdrop-blur-2xl z-40 flex flex-col justify-center px-8 md:hidden"
          >
            <div className="flex flex-col gap-6">
              {NAV_ITEMS.map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.05 + i * 0.06, duration: 0.35 }}
                  onClick={() => handleNavClick(item.id)}
                  className={`text-left ${currentPage === item.id ? 'text-white' : 'text-[rgba(224,242,254,0.55)]'}`}
                >
                  <div className="text-4xl font-light tracking-tight">{item.label}</div>
                  {item.labelJa && (
                    <div className="text-sm font-mono text-[#38bdf8] mt-1">{item.labelJa}</div>
                  )}
                </motion.button>
              ))}
              <motion.button
                type="button"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.35 }}
                onClick={() => handleNavClick('contact')}
                className="mt-4 inline-flex items-center justify-center h-12 px-6 rounded-xl bg-[#0ea5e9] text-white font-medium text-base"
              >
                無料相談・お問い合わせ
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;
