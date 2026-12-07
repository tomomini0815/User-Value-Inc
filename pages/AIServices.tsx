import React from 'react';
import { motion } from 'framer-motion';
import { SERVICE_DETAILS } from '../constants';
import { PageId } from '../types';
import { ArrowLeft, ArrowRight, Zap, Smartphone, Cpu } from 'lucide-react';

interface AIServicesProps {
  onNavigate: (page: PageId) => void;
}

const AI_SERVICE_IDS = ['service_ai_web', 'service_ai_app', 'service_ai_saas'];
const AI_ICONS = [Zap, Smartphone, Cpu];

const AIServices: React.FC<AIServicesProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-transparent pt-28 sm:pt-32 pb-16">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <button
          type="button"
          onClick={() => onNavigate('services')}
          className="inline-flex items-center gap-2 text-[rgba(224,242,254,0.65)] hover:text-white transition-colors mb-10 group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="font-mono text-xs uppercase tracking-[0.16em]">Back to Services</span>
        </button>

        {/* Header */}
        <div className="max-w-4xl pb-12 mb-16 border-b border-[rgba(186,230,253,0.16)]">
          <p className="font-mono text-[#38bdf8] text-xs mb-3 uppercase tracking-[0.2em]">
            // AI-DRIVEN DEVELOPMENT
          </p>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="font-light text-4xl sm:text-5xl md:text-6xl tracking-[-0.028em] text-[#f0f9ff] mb-5 leading-[1.08]"
          >
            AI駆動型開発 <span className="nl-serif text-[#38bdf8] text-[1.12em]">workflow.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="text-[rgba(224,242,254,0.74)] leading-relaxed max-w-2xl text-base sm:text-lg"
          >
            AIツールを活用した効率的な開発プロセス。人間のエンジニアが設計と品質を監修しながら、従来より短期間で高品質なプロダクトを提供します。
          </motion.p>
        </div>

        {/* Services */}
        <div className="space-y-16">
          {AI_SERVICE_IDS.map((serviceId, serviceIndex) => {
            const service = SERVICE_DETAILS[serviceId];
            const Icon = AI_ICONS[serviceIndex];
            if (!service) return null;

            return (
              <motion.section
                key={serviceId}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65 }}
                className="nl-glass rounded-2xl p-6 sm:p-8 md:p-10"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-5 mb-8 pb-6 border-b border-[rgba(186,230,253,0.14)]">
                  <div className="w-12 h-12 rounded-xl bg-[rgba(56,189,248,0.16)] border border-[rgba(186,230,253,0.28)] flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-[#7dd3fc]" />
                  </div>
                  <div>
                    <p className="font-mono text-[#38bdf8] text-xs mb-1.5 uppercase tracking-[0.16em]">
                      AI-0{serviceIndex + 1}
                    </p>
                    <h2 className="font-light text-2xl sm:text-3xl text-[#f0f9ff] mb-2">
                      {service.title}
                    </h2>
                    <p className="text-sm sm:text-base text-[rgba(224,242,254,0.72)] max-w-2xl leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {service.flow.map((step) => (
                    <div
                      key={step.step}
                      className="rounded-xl bg-[rgba(4,16,36,0.45)] border border-[rgba(186,230,253,0.14)] p-4 hover:border-[rgba(186,230,253,0.35)] transition-colors"
                    >
                      <span className="font-mono text-[#38bdf8] text-xs">{step.step}</span>
                      <h3 className="text-[#f0f9ff] font-medium mt-1.5 mb-2 text-sm sm:text-[15px]">
                        {step.title}
                      </h3>
                      <p className="text-[rgba(224,242,254,0.68)] text-xs leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </motion.section>
            );
          })}
        </div>

        {/* CTA */}
        <div
          className="mt-16 rounded-[18px] border border-[rgba(186,230,253,0.24)] backdrop-blur-[22px] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          style={{ background: 'linear-gradient(180deg, rgba(14,116,184,0.32), rgba(6,36,78,0.34))' }}
        >
          <div>
            <p className="font-mono text-xs text-[#38bdf8] tracking-[0.2em] uppercase mb-2">// START FAST</p>
            <h3 className="font-light text-xl sm:text-2xl text-[#f0f9ff]">
              まずはアイデアの試作（MVP）から始めてみませんか？
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[11px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white text-sm font-medium shadow-[0_8px_26px_rgba(14,165,233,0.4)] cursor-pointer shrink-0"
          >
            <span>AI開発を相談する</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIServices;
