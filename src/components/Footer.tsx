import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Logo } from './Logo';

const footerColumns = [
  {
    title: 'Discover',
    links: [
      { label: 'Explore products', to: '/explore' },
      { label: 'Featured launches', to: '/#featured' },
      { label: 'Collections', to: '/collections' },
      { label: 'Trending this week', to: '/#all-products' },
    ],
  },
  {
    title: 'Community',
    links: [
      { label: 'Community feed', to: '/community' },
      { label: 'Notifications', to: '/notifications' },
      { label: "Founder's collections", to: '/collections/solo-founders-first-1k' },
    ],
  },
  {
    title: 'For founders',
    links: [
      { label: 'Submit a product', to: '/submit' },
      { label: 'How launching works', to: '/submit#how-it-works' },
      { label: 'Browse by category', to: '/explore?category=AI' },
    ],
  },
];

export function Footer() {
  const { resetDemoData } = useApp();

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p>The friendly home for indie launches. Discover useful tools, get honest feedback and grow alongside other builders.</p>
            <span className="footer-stamp">Prototype · Phase 1</span>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.title} className="footer-col" aria-label={column.title}>
              <h2>{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer-bottom">
          <p>
            © 2026 LaunchGecko. A frontend prototype with fictional demo products, founders and metrics. It is not real
            platform activity.
          </p>
          <button type="button" className="footer-reset" onClick={resetDemoData}>
            <RotateCcw size={14} strokeWidth={2.5} aria-hidden="true" />
            Reset demo data
          </button>
        </div>
      </div>
    </footer>
  );
}
