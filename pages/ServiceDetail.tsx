import React from 'react';
import { motion } from 'framer-motion';
import { SERVICE_DETAILS } from '../constants';
import { PageId } from '../types';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface ServiceDetailProps {
  serviceId: string;
  onNavigate: (page: PageId) => void;
}

const ServiceDetail: React.FC<ServiceDetailProps> = ({ serviceId, onNavigate }) => {
  const service = SERVICE_DETAILS[serviceId];

  if (!service) {
    return <div className="min-h-screen pt-36 text-center text-[#f0f9ff]">Service not found</div>;
  }

  const handleBackClick = () => {
    const isAIService = serviceId.startsWith('service_ai_');
    const sectionId = isAIService ? 'ai-driven-development' : 'digital-solutions';
    onNavigate('services');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <div className="min-h-screen bg-transparent pt-28 sm:pt-32 pb-16">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6 md:px-12 lg:px-16">
        <button
          type="button"
          onClick={handleBackClick}
          className="inline-flex items-center gap-2 text-[rgba(224,242,254,0.65)] hover:text-white transition-colors mb-10 group cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="font-mono text-xs uppercase tracking-[0.16em]">Back to Services</span>
        </button>

        {/* Header */}
        <div className="max-w-4xl pb-12 mb-14 border-b border-[rgba(186,230,253,0.16)]">
          <p className="font-mono text-xs text-[#38bdf8] tracking-[0.2em] uppercase mb-3">
            // SERVICE WORKFLOW
          </p>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="font-light text-4xl sm:text-5xl md:text-6xl tracking-[-0.028em] text-[#f0f9ff] mb-4 leading-[1.08]"
          >
            {service.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="text-lg sm:text-xl text-[#7dd3fc] font-normal mb-5"
          >
            {service.subtitle}
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-[rgba(224,242,254,0.76)] text-sm sm:text-base leading-relaxed max-w-2xl"
          >
            {service.description}
          </motion.p>
        </div>

        {/* Workflow Steps */}
        <div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 gap-2">
            <h2 className="font-light text-2xl sm:text-3xl text-[#f0f9ff] tracking-[-0.02em]">
              Standard <span className="nl-serif text-[#38bdf8] text-[1.15em]">workflow.</span>
            </h2>
            <p className="text-[rgba(186,230,253,0.55)] font-mono text-xs uppercase tracking-[0.16em]">
              {service.flow.length} STEPS
            </p>
          </div>

          <div className="space-y-4">
            {service.flow.map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.06 }}
                className="group nl-glass nl-glass-hover rounded-2xl p-6 sm:p-7 transition-all duration-300"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start">
                  <div className="md:col-span-2">
                    <span className="font-mono text-[#38bdf8] text-lg sm:text-xl">
                      STEP {step.step}
                    </span>
                  </div>
                  <div className="md:col-span-4">
                    <h3 className="text-xl sm:text-2xl font-medium text-[#f0f9ff] group-hover:text-[#7dd3fc] transition-colors">
                      {step.title}
                    </h3>
                  </div>
                  <div className="md:col-span-6">
                    <p className="text-sm sm:text-base text-[rgba(224,242,254,0.74)] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Bottom CTA */}
        <div
          className="mt-16 rounded-[18px] border border-[rgba(186,230,253,0.24)] backdrop-blur-[22px] p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden"
          style={{ background: 'linear-gradient(180deg, rgba(14,116,184,0.32), rgba(6,36,78,0.34))' }}
        >
          <div>
            <p className="font-mono text-xs text-[#38bdf8] tracking-[0.2em] uppercase mb-2">// CONSULTATION</p>
            <h3 className="font-light text-xl sm:text-2xl text-[#f0f9ff]">
              この領域について詳しく相談してみませんか？
            </h3>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[11px] border border-[rgba(186,230,253,0.4)] bg-white/[0.04] hover:bg-white/[0.12] text-[#f0f9ff] text-sm font-medium cursor-pointer"
            >
              料金プランを見る
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-[11px] bg-[#0ea5e9] hover:bg-[#38bdf8] text-white text-sm font-medium shadow-[0_8px_26px_rgba(14,165,233,0.4)] cursor-pointer"
            >
              <span>無料相談する</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceDetail;
