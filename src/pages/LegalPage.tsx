import type { ReactNode } from 'react';
import { PageHeader } from '../components/Feedback';

function LegalBody({ children }: { children: ReactNode }) {
  return (
    <div className="container page-body">
      <section className="panel legal-card">{children}</section>
    </div>
  );
}

export function TermsPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Terms of use." description="The basic rules for using LaunchGecko." accent="cobalt" />
      <LegalBody>
        <h2>Using LaunchGecko</h2>
        <p>You can browse products, collections and discussions without an account. Some actions, such as launching a product, saving favourites, commenting and posting in the community, need an account.</p>
        <h2>Your account</h2>
        <p>Keep your password private. You are responsible for what is posted from your account. Do not use LaunchGecko for spam, abuse or illegal activity.</p>
        <h2>Content</h2>
        <p>You keep ownership of the products and posts you add. Demo products, founders, comments and metrics on this prototype are fictional.</p>
        <h2>Changes</h2>
        <p>We may update these terms as the service grows. Continued use after a change means you accept the updated terms.</p>
      </LegalBody>
    </>
  );
}

export function PrivacyPage() {
  return (
    <>
      <PageHeader eyebrow="Legal" title="Privacy policy." description="What LaunchGecko stores and why." accent="yellow" />
      <LegalBody>
        <h2>What we store</h2>
        <p>We store your email address, a secure hash of your password, and session details needed to keep you logged in. If you sign in with Google or GitHub, we receive your basic profile details from that provider, such as your name, email and profile photo.</p>
        <h2>Your profile</h2>
        <p>Your profile is created when you register. Display name, username, bio, location and website are optional and stay empty until you add them.</p>
        <h2>Your choices</h2>
        <p>You can edit or remove optional profile details at any time. To delete your account or ask a privacy question, contact the LaunchGecko team.</p>
        <h2>Cookies</h2>
        <p>We use a session cookie to keep you signed in. Demo activity such as votes and bookmarks is stored in your browser.</p>
      </LegalBody>
    </>
  );
}
