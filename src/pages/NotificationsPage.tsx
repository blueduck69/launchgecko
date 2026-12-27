import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  Bell,
  BellOff,
  CheckCheck,
  MessageCircle,
  Sparkles,
  Trophy,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { formatRelativeHours } from '../lib/format';
import { classNames } from '../lib/format';
import { EmptyState, PageHeader } from '../components/Feedback';
import { AuthGate } from '../components/AuthGate';
import { PageLoader } from '../components/StateViews';

const TYPE_META: Record<string, { icon: LucideIcon; label: string }> = {
  comment: { icon: MessageCircle, label: 'Comment' },
  upvote: { icon: ArrowUp, label: 'Upvote' },
  follow: { icon: UserPlus, label: 'New follower' },
  milestone: { icon: Trophy, label: 'Milestone' },
  system: { icon: Sparkles, label: 'From LaunchGecko' },
};

type NotificationTab = 'all' | 'unread';

export function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useApp();
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<NotificationTab>('all');

  const visible = useMemo(
    () => (tab === 'unread' ? notifications.filter((item) => !item.read) : notifications),
    [notifications, tab],
  );

  if (authLoading) {
    return (
      <div className="container page-body">
        <PageLoader label="Checking your session…" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <PageHeader
          eyebrow="Notifications"
          title="Stay in the loop."
          description="Replies, upvote milestones and new followers land here. Log in to see your notifications."
          accent="yellow"
        />
        <div className="container page-body">
          <AuthGate
            title="Log in to see your notifications"
            message="Notifications are personal to your account. Browse the catalog without an account whenever you like."
            returnTo="/notifications"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow="Notifications"
        title="Stay in the loop."
        description="Replies, upvote milestones and new followers land here. These sample alerts are demo data and your read state is saved in this browser."
        accent="yellow"
      >
        <div className="head-actions">
          <button
            type="button"
            className="btn btn--dark"
            onClick={markAllNotificationsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={18} strokeWidth={2.5} aria-hidden="true" />
            Mark all as read
          </button>
        </div>
      </PageHeader>

      <div className="container page-body notifications-layout">
        <section className="notifications-main" aria-labelledby="notifications-list-heading">
          <div className="community-toolbar">
            <div className="tabs" role="tablist" aria-label="Filter notifications">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'all'}
                className={classNames('tab', tab === 'all' && 'is-active')}
                onClick={() => setTab('all')}
              >
                All
                <span className="tab__count">{notifications.length}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'unread'}
                className={classNames('tab', tab === 'unread' && 'is-active')}
                onClick={() => setTab('unread')}
              >
                Unread
                <span className="tab__count">{unreadCount}</span>
              </button>
            </div>
            <h2 id="notifications-list-heading" className="results-title">
              {tab === 'all' ? 'All activity' : 'Unread activity'}
            </h2>
          </div>

          {visible.length > 0 ? (
            <ul className="notification-list">
              {visible.map((item) => {
                const meta = TYPE_META[item.type] ?? TYPE_META.system;
                const Icon = meta.icon;
                return (
                  <li
                    key={item.id}
                    className={classNames('panel notification-item', !item.read && 'is-unread')}
                  >
                    <span className={`notification-icon notification-icon--${item.type}`} aria-hidden="true">
                      <Icon size={19} strokeWidth={2.5} />
                    </span>
                    <div className="notification-item__body">
                      <div className="notification-item__meta">
                        <span className="notification-type">{meta.label}</span>
                        <time>{formatRelativeHours(item.hoursAgo)}</time>
                        {!item.read && <span className="unread-badge">New</span>}
                      </div>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                      <Link
                        to={item.link}
                        className="btn btn--ghost btn--small"
                        onClick={() => markNotificationRead(item.id)}
                      >
                        {item.linkLabel}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              icon={BellOff}
              title="You are all caught up"
              message="Every notification has been read. New replies and milestones will show up here as your launches grow."
              actionLabel="Back to all notifications"
              onAction={() => setTab('all')}
            />
          )}
        </section>

        <aside className="notifications-side" aria-label="About notifications">
          <section className="panel side-card">
            <h2 className="side-card-title">
              <Bell size={19} strokeWidth={2.5} aria-hidden="true" />
              About these alerts
            </h2>
            <p>
              This page shows realistic demo notifications. Reading an alert, or opening its link, marks it as read and
              saves that choice in this browser.
            </p>
            <ul className="tips-list">
              <li>
                <strong>Comment alerts</strong> point to the product discussion.
              </li>
              <li>
                <strong>Milestones</strong> celebrate upvote progress on your launches.
              </li>
              <li>
                <strong>Digest</strong> is a weekly summary of your founder activity.
              </li>
            </ul>
          </section>

          <section className="panel side-card side-card--yellow">
            <h2 className="side-card-title">Want to test read states?</h2>
            <p>
              Open an unread item, then switch to the Unread tab. Items disappear from that view as they are read. Use
              “Reset demo data” in the footer to restore the starting state.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
