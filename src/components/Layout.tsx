import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Header } from './Header';
import { Footer } from './Footer';
import { PageLoader } from './StateViews';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return;
    }

    const id = decodeURIComponent(hash.slice(1));
    let attempts = 0;
    let timer = 0;
    const scrollWhenReady = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ block: 'start' });
        return;
      }
      attempts += 1;
      if (attempts < 24) timer = window.setTimeout(scrollWhenReady, 50);
    };
    timer = window.setTimeout(scrollWhenReady, 0);
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}

function Toast() {
  const { toast } = useApp();
  if (!toast) return <div className="toast-region" role="status" aria-live="polite" />;
  return (
    <div className="toast-region" role="status" aria-live="polite">
      <div className="toast" key={toast.id}>
        <CheckCircle2 size={18} strokeWidth={2.6} aria-hidden="true" />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}

export function Layout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <ScrollToTop />
      <Header />
      <main id="main-content" className="site-main" tabIndex={-1}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <Toast />
    </div>
  );
}
