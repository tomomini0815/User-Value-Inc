import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ScrollToTopBubble: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 480);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          key="scroll-top-bubble"
          type="button"
          onClick={handleScrollTop}
          aria-label="ページトップへ戻る"
          initial={{ opacity: 0, scale: 0.55, y: 20 }}
          animate={{
            opacity: 1,
            y: [0, -7, 0, -3.5, 0],
            scaleX: [1, 1.035, 0.975, 1.018, 1],
            scaleY: [1, 0.97, 1.03, 0.986, 1],
          }}
          exit={{ opacity: 0, scale: 0.6, y: 16, transition: { duration: 0.28 } }}
          transition={{
            opacity: { duration: 0.4, ease: [0.2, 0.75, 0.2, 1] },
            y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
            scaleX: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
            scaleY: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
          }}
          whileHover={{ scale: 1.1, transition: { type: 'spring', stiffness: 320, damping: 14 } }}
          whileTap={{ scale: 0.92, transition: { type: 'spring', stiffness: 400, damping: 16 } }}
          className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-40 w-[82px] h-[82px] sm:w-[98px] sm:h-[98px] flex items-center justify-center rounded-full text-white cursor-pointer backdrop-blur-[3px] border border-[rgba(224,242,254,0.48)]"
          style={{
            background:
              'radial-gradient(circle at 30% 26%, rgba(255,255,255,0.42) 0%, rgba(186,230,253,0.16) 24%, rgba(56,189,248,0.06) 56%, rgba(165,243,252,0.14) 82%, rgba(224,242,254,0.34) 100%)',
            boxShadow:
              'inset 0 0 14px rgba(255,255,255,0.42), inset 8px 8px 18px rgba(125,211,252,0.28), inset -8px -10px 18px rgba(147,197,253,0.24), 0 10px 28px rgba(14,165,233,0.24), 0 0 14px rgba(224,242,254,0.22)',
          }}
        >
          {/* Soap-bubble glossy specular highlight */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[14%] left-[19%] w-[28%] h-[13%] rounded-full bg-white/65 blur-[1.2px] -rotate-[34deg]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[28%] left-[14%] w-1.5 h-1.5 rounded-full bg-white/80 blur-[0.4px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[13%] right-[17%] w-[24%] h-[9%] rounded-full bg-[rgba(125,211,252,0.45)] blur-[1.5px] -rotate-[32deg]"
          />

          {/* Rotating Circular Text */}
          <svg
            viewBox="0 0 160 160"
            className="relative w-full h-full animate-[spin_20s_linear_infinite] drop-shadow-[0_1px_5px_rgba(3,18,44,0.5)]"
            aria-hidden="true"
          >
            <defs>
              <path
                id="scrollTopCirclePath"
                d="M 80, 80 m -59, 0 a 59,59 0 1,1 118,0 a 59,59 0 1,1 -118,0"
              />
            </defs>
            <text
              fill="#ffffff"
              fontSize="16.5"
              letterSpacing="4.6"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              <textPath href="#scrollTopCirclePath" startOffset="0%">
                SCROLL TOP • SCROLL TOP •
              </textPath>
            </text>
          </svg>

          {/* Minimalist Upward Chevron */}
          <span
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[42%] flex items-center justify-center"
          >
            <span className="block w-3.5 h-3.5 sm:w-4 sm:h-4 border-t-[1.5px] border-r-[1.5px] border-white -rotate-45 drop-shadow-[0_1px_5px_rgba(3,18,44,0.55)] nl-bob" />
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default ScrollToTopBubble;
