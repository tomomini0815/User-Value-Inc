import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { SERVICE_DETAILS } from '../constants';
import { PageId } from '../types';

interface WorkflowModalProps {
  workflowId: PageId | null;
  onClose: () => void;
  onNavigate: (page: PageId) => void;
}

const AI_TAB_ITEMS: Array<{ id: PageId; label: string }> = [
  { id: 'service_ai_web', label: 'AI Webサイト・LP・アプリ' },
  { id: 'service_ai_app', label: 'AI モバイルアプリ' },
  { id: 'service_ai_saas', label: 'AI SaaS立ち上げ' },
];

const WorkflowModal: React.FC<WorkflowModalProps> = ({ workflowId, onClose, onNavigate }) => {
  const [aiTab, setAiTab] = useState<PageId>('service_ai_web');

  useEffect(() => {
    if (workflowId === 'ai_services') {
      setAiTab('service_ai_web');
    } else if (
      workflowId === 'service_ai_web' ||
      workflowId === 'service_ai_app' ||
      workflowId === 'service_ai_saas'
    ) {
      setAiTab(workflowId);
    }
  }, [workflowId]);

  // Escape key close & body scroll lock
  useEffect(() => {
    if (!workflowId) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [workflowId, onClose]);

  const isAIHub = workflowId === 'ai_services';
  const resolvedId = isAIHub ? aiTab : workflowId;
  const service = resolvedId ? SERVICE_DETAILS[resolvedId] : null;
  const isAI = Boolean(
    workflowId === 'ai_services' || (resolvedId && resolvedId.startsWith('service_ai_'))
  );

  return (
    <AnimatePresence>
      {workflowId && service && (
        <motion.div
          key="workflow-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          className="fixed inset-0 z-[1000] bg-[#020814]/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="workflow-modal-title"
        >
          <motion.div
            key="workflow-modal-panel"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[820px] max-h-[88vh] flex flex-col rounded-2xl border border-[rgba(186,230,253,0.24)] shadow-[0_32px_100px_rgba(2,10,28,0.85)] overflow-hidden text-[#f0f9ff]"
            style={{
              background: 'linear-gradient(180deg, rgba(10,30,62,0.94), rgba(5,16,36,0.97))',
            }}
          >
            {/* Top Sticky Header */}
            <div className="px-5 sm:px-7 py-5 border-b border-[rgba(186,230,253,0.16)] flex items-start justify-between gap-4 shrink-0">
              <div className="min-w-0">
                <p className="font-mono text-[11px] text-[#38bdf8] tracking-[0.2em] uppercase mb-1.5">
                  {isAI ? '// AI-DRIVEN WORKFLOW' : '// SERVICE WORKFLOW'}
                </p>
                <h2
                  id="workflow-modal-title"
                  className="font-light text-2xl sm:text-3xl tracking-[-0.02em] text-[#f0f9ff] leading-tight"
                >
                  {isAIHub ? 'AI駆動型開発ワークフロー' : service.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#7dd3fc] mt-1">
                  {service.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="モーダルを閉じる"
                className="w-9 h-9 rounded-lg border border-[rgba(186,230,253,0.22)] bg-white/[0.04] hover:bg-white/[0.12] text-[rgba(224,242,254,0.82)] hover:text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* AI Workflow Switcher Tabs (shown when opening AI hub) */}
            {isAIHub && (
              <div className="px-5 sm:px-7 pt-3.5 pb-0 flex flex-wrap gap-2 border-b border-[rgba(186,230,253,0.12)] shrink-0">
                {AI_TAB_ITEMS.map((tab) => {
                  const active = aiTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAiTab(tab.id)}
                      className={`px-3.5 py-2 text-xs sm:text-[13px] font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
                        active
                          ? 'border-[#38bdf8] text-white'
                          : 'border-transparent text-[rgba(186,230,253,0.62)] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Scrollable Body */}
            <div className="px-5 sm:px-7 py-5 overflow-y-auto space-y-5 flex-1">
              <p className="text-sm text-[rgba(224,242,254,0.78)] leading-relaxed">
                {service.description}
              </p>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7dd3fc]">
                    Standard Workflow
                  </span>
                  <span className="font-mono text-[11px] text-[rgba(186,230,253,0.55)]">
                    {service.flow.length} STEPS
                  </span>
                </div>

                <div className="space-y-2.5">
                  {service.flow.map((step) => (
                    <div
                      key={step.step}
                      className="rounded-xl bg-[rgba(12,42,84,0.38)] border border-[rgba(148,210,255,0.14)] px-4 py-3.5 sm:px-5 sm:py-4 grid grid-cols-1 sm:grid-cols-[76px_1fr] gap-1.5 sm:gap-4 items-start"
                    >
                      <span className="font-mono text-xs text-[#38bdf8] pt-0.5">
                        STEP {step.step}
                      </span>
                      <div>
                        <h3 className="text-sm sm:text-base font-medium text-[#f0f9ff]">
                          {step.title}
                        </h3>
                        <p className="text-xs sm:text-[13.5px] text-[rgba(224,242,254,0.72)] leading-relaxed mt-1">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Sticky CTA */}
            <div className="px-5 sm:px-7 py-4 border-t border-[rgba(186,230,253,0.16)] bg-[rgba(4,14,32,0.75)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
              <p className="text-xs sm:text-sm text-[rgba(224,242,254,0.78)]">
                この領域について詳しく相談してみませんか？
              </p>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="inline-flex items-center justify-center px-4 py-2 rounded-lg border border-[rgba(186,230,253,0.34)] bg-white/[0.04] hover:bg-white/[0.12] text-[#f0f9ff] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                >
                  料金プランを見る
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#0ea5e9] hover:bg-[#38bdf8] text-white text-xs sm:text-sm font-medium shadow-[0_6px_20px_rgba(14,165,233,0.35)] transition-colors cursor-pointer"
                >
                  <span>無料相談する</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default WorkflowModal;
