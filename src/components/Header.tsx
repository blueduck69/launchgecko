import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bell,
  Compass,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { loginPath, signupPath, useAuth } from '../context/AuthContext';
import { founderFromAccount } from '../lib/api';
import { classNames } from '../lib/format';
import { Logo } from './Logo';
import { Avatar } from './Avatar';

const primaryNav = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/community', label: 'Community', icon: Users },
  { to: '/collections', label: 'Collections', icon: LayoutGrid },
];

export function Header() {
  const location = useLocation();
  const { unreadCount, theme, toggleTheme } = useApp();
  const { user, loading, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const navClass = ({ isActive }: { isActive: boolean }) => classNames('nav-link', isActive && 'is-active');
  const mobileNavClass = ({ isActive }: { isActive: boolean }) => classNames('drawer-link', isActive && 'is-active');
  const currentPath = `${location.pathname}${location.search}`;
  const accountName = user
    ? user.displayName?.trim() || (user.username ? `@${user.username}` : 'Your profile')
    : '';

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />

        <nav className="desktop-nav" aria-label="Primary">
          {primaryNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/notifications" className={navClass}>
            <Bell size={16} strokeWidth={2.4} aria-hidden="true" />
            Notifications
            {user && unreadCount > 0 && (
              <span className="nav-badge" aria-label={`${unreadCount} unread`}>
                {unreadCount}
              </span>
            )}
          </NavLink>
        </nav>

        <div className="header-actions">
          <Link to="/explore?focus=search" className="icon-btn header-search" aria-label="Search products">
            <Search size={19} strokeWidth={2.4} aria-hidden="true" />
          </Link>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <Sun size={19} strokeWidth={2.4} aria-hidden="true" />
            ) : (
              <Moon size={19} strokeWidth={2.4} aria-hidden="true" />
            )}
          </button>
          {!loading &&
            (user ? (
              <Link to="/profile" className="header-user" aria-label={`Open ${accountName}'s account`}>
                <Avatar founder={founderFromAccount(user)} size="sm" />
                <span className="header-user__name">{accountName}</span>
              </Link>
            ) : (
              <Link to={loginPath(currentPath)} className="btn btn--ghost btn--small header-login">
                <LogIn size={16} strokeWidth={2.5} aria-hidden="true" />
                Log in
              </Link>
            ))}
          <Link to="/submit" className="btn btn--primary header-submit">
            Submit a Product
            <span aria-hidden="true">→</span>
          </Link>
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            aria-label="Open navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={22} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-nav-layer">
          <div className="drawer-backdrop" aria-hidden="true" onClick={() => setMenuOpen(false)} />
          <aside className="mobile-drawer" id="mobile-nav" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <div className="mobile-drawer__head">
              <Logo onNavigate={() => setMenuOpen(false)} />
              <button
                type="button"
                className="icon-btn"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
                autoFocus
              >
                <X size={21} strokeWidth={2.6} aria-hidden="true" />
              </button>
            </div>

            <nav className="mobile-drawer__nav" aria-label="Mobile primary">
              {primaryNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink key={item.to} to={item.to} end={item.end} className={mobileNavClass}>
                    <Icon size={19} strokeWidth={2.3} aria-hidden="true" />
                    {item.label}
                  </NavLink>
                );
              })}
              <NavLink to="/notifications" className={mobileNavClass}>
                <Bell size={19} strokeWidth={2.3} aria-hidden="true" />
                Notifications
                {user && unreadCount > 0 && <span className="nav-badge nav-badge--drawer">{unreadCount} new</span>}
              </NavLink>
            </nav>

            <div className="mobile-drawer__section">
              <NavLink to="/explore?focus=search" className={mobileNavClass}>
                <Search size={19} strokeWidth={2.3} aria-hidden="true" />
                Search products
              </NavLink>
            </div>

            <div className="mobile-drawer__section mobile-drawer__account" aria-label="Account">
              {user ? (
                <>
                  <NavLink to="/profile" className={mobileNavClass}>
                    <UserRound size={19} strokeWidth={2.3} aria-hidden="true" />
                    {accountName}
                  </NavLink>
                  <button
                    type="button"
                    className="drawer-link drawer-signout"
                    onClick={() => {
                      setMenuOpen(false);
                      void signOut();
                    }}
                  >
                    <LogOut size={19} strokeWidth={2.3} aria-hidden="true" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <NavLink to={loginPath(currentPath)} className={mobileNavClass}>
                    <LogIn size={19} strokeWidth={2.3} aria-hidden="true" />
                    Log in
                  </NavLink>
                  <NavLink to={signupPath(currentPath)} className={mobileNavClass}>
                    <UserPlus size={19} strokeWidth={2.3} aria-hidden="true" />
                    Create an account
                  </NavLink>
                </>
              )}
            </div>

            <div className="mobile-drawer__cta">
              <Link to="/submit" className="btn btn--primary btn--full" onClick={() => setMenuOpen(false)}>
                <Plus size={18} strokeWidth={2.6} aria-hidden="true" />
                Submit a Product
              </Link>
              <button type="button" className="btn btn--ghost btn--full" onClick={toggleTheme}>
                {theme === 'dark' ? (
                  <Sun size={18} strokeWidth={2.4} aria-hidden="true" />
                ) : (
                  <Moon size={18} strokeWidth={2.4} aria-hidden="true" />
                )}
                {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              </button>
            </div>

            <p className="mobile-drawer__note">
              <UserRound size={14} strokeWidth={2.4} aria-hidden="true" />
              Browse freely. Sign in only to launch, save or join a discussion. Demo products and metrics are fictional.
            </p>
          </aside>
        </div>
      )}
    </header>
  );
}
