import { Link } from 'react-router-dom';
import { SearchX, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  to?: string;
  children?: ReactNode;
}

export function EmptyState({
  icon: Icon = SearchX,
  title,
  message,
  actionLabel,
  onAction,
  to,
  children,
}: EmptyStateProps) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        <Icon size={28} strokeWidth={2.2} />
      </span>
      <h3 className="empty-state__title">{title}</h3>
      <p className="empty-state__message">{message}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn btn--primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
      {actionLabel && to && (
        <Link to={to} className="btn btn--primary">
          {actionLabel}
        </Link>
      )}
      {children}
    </div>
  );
}

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  accent?: 'cobalt' | 'yellow' | 'orange' | 'lime' | 'plain';
  children?: ReactNode;
  align?: 'left' | 'center';
}

export function PageHeader({
  eyebrow,
  title,
  description,
  accent = 'cobalt',
  children,
  align = 'left',
}: PageHeaderProps) {
  return (
    <header className={`page-head page-head--${accent} page-head--${align}`}>
      <div className="container page-head__inner">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-head__title">{title}</h1>
        <p className="page-head__desc">{description}</p>
        {children && <div className="page-head__extra">{children}</div>}
      </div>
    </header>
  );
}

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  id?: string;
}

export function SectionHeading({ eyebrow, title, description, action, id }: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-heading__title" id={id}>
          {title}
        </h2>
        {description && <p className="section-heading__desc">{description}</p>}
      </div>
      {action && <div className="section-heading__action">{action}</div>}
    </div>
  );
}
