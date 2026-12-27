import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { Mascot } from '../components/Mascot';

export function NotFoundPage() {
  return (
    <div className="container page-body">
      <section className="not-found panel" aria-labelledby="not-found-title">
        <div className="not-found__art" aria-hidden="true">
          <span className="not-found__404">404</span>
          <span className="not-found__sticker">
            <Mascot />
          </span>
        </div>
        <div className="not-found__copy">
          <p className="eyebrow">Page not found</p>
          <h1 id="not-found-title">This page wandered off.</h1>
          <p>
            Maybe the gecko moved it. The link may be old or misspelled, but the good stuff is still close by — jump back
            to the homepage or explore the catalog.
          </p>
          <div className="not-found__actions">
            <Link to="/" className="btn btn--primary">
              Back to home
              <ArrowRight size={17} strokeWidth={2.6} aria-hidden="true" />
            </Link>
            <Link to="/explore" className="btn btn--ghost">
              <Compass size={17} strokeWidth={2.4} aria-hidden="true" />
              Explore products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
