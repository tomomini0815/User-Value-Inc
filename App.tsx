import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Header from './components/Header';
import Footer from './components/Footer';
import NectarScene from './components/NectarScene';
import WorkflowModal from './components/WorkflowModal';
import IntroLoader from './components/IntroLoader';
import ScrollToTopBubble from './components/ScrollToTopBubble';
import Home from './pages/Home';
import { PageId } from './types';

const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const Pricing = lazy(() => import('./pages/Pricing'));

const WORKFLOW_MODAL_PAGES = new Set<PageId>([
  'ai_services',
  'service_web',
  'service_app',
  'service_uiux',
  'service_saas',
  'service_ai_web',
  'service_ai_app',
  'service_ai_saas',
]);

const App: React.FC = () => {
  // Helper to determine PageId from URL path
  const getPageIdFromPath = (path: string): PageId => {
    // Remove trailing slash if present (except for root)
    const normalizedPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;

    switch (normalizedPath) {
      case '/': return 'home';
      case '/services': return 'services';
      case '/about': return 'about';
      case '/contact': return 'contact';
      case '/privacy': return 'privacy';
      case '/pricing': return 'pricing';
      case '/services/ai': return 'ai_services';
      case '/services/web': return 'service_web';
      case '/services/app': return 'service_app';
      case '/services/uiux': return 'service_uiux';
      case '/services/saas': return 'service_saas';
      case '/services/ai-web': return 'service_ai_web';
      case '/services/ai-app': return 'service_ai_app';
      case '/services/ai-saas': return 'service_ai_saas';
      default: return 'home';
    }
  };

  // Helper to determine URL path from PageId
  const getPathFromPageId = (pageId: PageId): string => {
    switch (pageId) {
      case 'home': return '/';
      case 'services': return '/services';
      case 'about': return '/about';
      case 'contact': return '/contact';
      case 'privacy': return '/privacy';
      case 'pricing': return '/pricing';
      case 'ai_services': return '/services/ai';
      case 'service_web': return '/services/web';
      case 'service_app': return '/services/app';
      case 'service_uiux': return '/services/uiux';
      case 'service_saas': return '/services/saas';
      case 'service_ai_web': return '/services/ai-web';
      case 'service_ai_app': return '/services/ai-app';
      case 'service_ai_saas': return '/services/ai-saas';
      default: return '/';
    }
  };

  const initialPage = getPageIdFromPath(window.location.pathname);
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    WORKFLOW_MODAL_PAGES.has(initialPage) ? 'services' : initialPage
  );
  const [activeWorkflow, setActiveWorkflow] = useState<PageId | null>(() =>
    WORKFLOW_MODAL_PAGES.has(initialPage) ? initialPage : null
  );
  const [isLoading, setIsLoading] = useState(true);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const next = getPageIdFromPath(window.location.pathname);
      if (WORKFLOW_MODAL_PAGES.has(next)) {
        setActiveWorkflow(next);
      } else {
        setActiveWorkflow(null);
        setCurrentPage(next);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Custom navigation function that opens workflow pages in a modal without losing scroll
  const handleNavigate = useCallback((page: PageId) => {
    if (WORKFLOW_MODAL_PAGES.has(page)) {
      setActiveWorkflow(page);
      return;
    }
    setActiveWorkflow(null);
    const path = getPathFromPageId(page);
    window.history.pushState(null, '', path);
    setCurrentPage(page);
  }, []);

  const handleCloseWorkflow = useCallback(() => {
    setActiveWorkflow(null);
    const currentUrlPage = getPageIdFromPath(window.location.pathname);
    if (WORKFLOW_MODAL_PAGES.has(currentUrlPage)) {
      window.history.replaceState(null, '', getPathFromPageId(currentPage));
    }
  }, [currentPage]);

  const handleIntroFinish = useCallback(() => {
    setIsLoading(false);
  }, []);

  // Smooth scroll reset on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentPage]);

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <Home onNavigate={handleNavigate} />;
      case 'services': return <Services onNavigate={handleNavigate} />;
      case 'about': return <About />;
      case 'contact': return <Contact />;
      case 'privacy': return <PrivacyPolicy />;
      case 'pricing': return <Pricing onNavigate={handleNavigate} />;
      default: return <Home onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="bg-[#040b18] min-h-screen text-[#f0f9ff] font-sans selection:bg-[#38bdf8] selection:text-[#040b18] relative">
      {/* Mount 3D Koi & Lotus Pond immediately behind the intro pill cutout for seamless reveal */}
      <NectarScene mode={currentPage === 'home' ? 'home' : 'subpage'} />

      {isLoading && <IntroLoader onFinish={handleIntroFinish} />}

      {!isLoading && (
        <>
          <Header currentPage={currentPage} onNavigate={handleNavigate} />

          <main className="relative z-10 bg-transparent">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <Suspense fallback={<div className="min-h-screen" />}>
                  {renderPage()}
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </main>

          <Footer onNavigate={handleNavigate} />

          <ScrollToTopBubble />

          <WorkflowModal
            workflowId={activeWorkflow}
            onClose={handleCloseWorkflow}
            onNavigate={handleNavigate}
          />
        </>
      )}
    </div>
  );
};

export default App;