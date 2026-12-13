'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  FileText,
  CheckCircle2,
  FileEdit,
  FolderKanban,
  Inbox,
  Plus,
  Images,
  Settings,
  Database,
  Cloud,
  RefreshCw,
  XCircle,
  ArrowUpRight,
} from 'lucide-react';
import { useToast } from './ui/ToastProvider';
import styles from './OverviewClient.module.scss';

export default function OverviewClient() {
  const router = useRouter();
  const { showToast } = useToast();

  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  const [overview, setOverview] = useState(null);

  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [systemStatus, setSystemStatus] = useState(null);

  const loadOverview = useCallback(async () => {
    setOverviewLoading(true);
    setOverviewError('');
    try {
      const res = await fetch('/api/admin/overview', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setOverviewError(data?.error || 'Failed to load overview metrics.');
        return;
      }
      setOverview(data);
    } catch {
      setOverviewError('Network error while loading overview metrics.');
    } finally {
      setOverviewLoading(false);
    }
  }, [router]);

  const checkConnections = useCallback(
    async (manual = false) => {
      setStatusLoading(true);
      setStatusError('');
      try {
        const res = await fetch('/api/admin/status', { cache: 'no-store' });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          router.refresh();
          return;
        }
        if (!res.ok) {
          setStatusError(data?.error || 'Failed to check system status.');
          if (manual) {
            showToast({
              title: 'Connection check failed',
              description: data?.error || 'Unable to reach status endpoint.',
              variant: 'error',
            });
          }
          return;
        }
        setSystemStatus(data);
        if (manual) {
          const allOk = Boolean(data?.mongo?.ok && data?.cloudinary?.ok);
          showToast({
            title: allOk ? 'All systems connected' : 'Connection issue detected',
            description: allOk
              ? 'MongoDB and Cloudinary responded normally.'
              : 'Inspect System Status details below.',
            variant: allOk ? 'success' : 'error',
          });
        }
      } catch {
        setStatusError('Network error while checking system connections.');
      } finally {
        setStatusLoading(false);
      }
    },
    [router, showToast]
  );

  useEffect(() => {
    loadOverview();
    checkConnections(false);
  }, [loadOverview, checkConnections]);

  const counts = overview?.counts || {
    totalPosts: 0,
    publishedPosts: 0,
    draftPosts: 0,
    totalProjects: 0,
    newEnquiries: 0,
  };

  const statCards = [
    { label: 'Total Posts', value: counts.totalPosts, icon: FileText, accent: 'teal' },
    { label: 'Published', value: counts.publishedPosts, icon: CheckCircle2, accent: 'teal' },
    { label: 'Drafts', value: counts.draftPosts, icon: FileEdit, accent: 'purple' },
    { label: 'Projects', value: counts.totalProjects, icon: FolderKanban, accent: 'purple' },
    { label: 'New Enquiries', value: counts.newEnquiries, icon: Inbox, accent: 'teal' },
  ];

  const latestPosts = overview?.latestPosts || [];
  const latestEnquiries = overview?.latestEnquiries || [];

  return (
    <div className={styles.wrap}>
      {overviewError && (
        <div className={styles.errorBanner} role="alert">
          <span>{overviewError}</span>
          <button type="button" onClick={loadOverview} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {/* Stat Cards */}
      <section className={styles.statsGrid} aria-label="Dashboard statistics">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className={styles.statCard} data-accent={card.accent}>
              <div className={styles.statTop}>
                <span className={styles.statLabel}>{card.label}</span>
                <span className={styles.statIcon} aria-hidden="true">
                  <Icon size={17} />
                </span>
              </div>
              {overviewLoading && !overview ? (
                <div className={styles.skeletonNum} aria-hidden="true" />
              ) : (
                <p className={styles.statValue}>{card.value}</p>
              )}
            </article>
          );
        })}
      </section>

      {/* Quick Actions */}
      <section className={styles.card} aria-label="Quick Actions">
        <div className={styles.cardHead}>
          <h2 className={styles.cardTitle}>Quick Actions</h2>
        </div>
        <div className={styles.actionsRow}>
          <Link href="/admin/posts?new=1" className={styles.actionPrimary}>
            <Plus size={16} aria-hidden="true" />
            <span>New Post</span>
          </Link>
          <Link href="/admin/projects" className={styles.actionBtn}>
            <FolderKanban size={16} aria-hidden="true" />
            <span>Manage Projects</span>
          </Link>
          <Link href="/admin/media" className={styles.actionBtn}>
            <Images size={16} aria-hidden="true" />
            <span>Media Library</span>
          </Link>
          <Link href="/admin/enquiries" className={styles.actionBtn}>
            <Inbox size={16} aria-hidden="true" />
            <span>Review Enquiries</span>
          </Link>
          <Link href="/admin/settings" className={styles.actionBtn}>
            <Settings size={16} aria-hidden="true" />
            <span>Site Settings</span>
          </Link>
        </div>
      </section>

      {/* Latest 5 Posts & Latest 5 Enquiries */}
      <div className={styles.twoCol}>
        <section className={styles.card} aria-label="Latest Posts">
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Latest Posts</h2>
            <Link href="/admin/posts" className={styles.viewAllLink}>
              <span>View all</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {overviewLoading && !overview ? (
            <div className={styles.skeletonList} aria-hidden="true">
              <div className={styles.skeletonRow} />
              <div className={styles.skeletonRow} />
              <div className={styles.skeletonRow} />
            </div>
          ) : latestPosts.length === 0 ? (
            <div className={styles.emptyState}>
              <FileText size={26} className={styles.emptyIcon} aria-hidden="true" />
              <p className={styles.emptyTitle}>No posts in MongoDB yet</p>
              <p className={styles.emptySub}>
                Create photo or video posts in Phase 2 to publish updates on your site.
              </p>
              <Link href="/admin/posts?new=1" className={styles.emptyCta}>
                Create Post
              </Link>
            </div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {latestPosts.map((post) => (
                    <tr key={post.id}>
                      <td className={styles.primaryCell}>{post.title}</td>
                      <td>
                        <span
                          className={`${styles.pill} ${
                            post.published ? styles.pillTeal : styles.pillPurple
                          }`}
                        >
                          {post.published ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className={styles.mutedCell}>
                        {post.createdAt
                          ? new Date(post.createdAt).toLocaleDateString()
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={styles.card} aria-label="Latest Enquiries">
          <div className={styles.cardHead}>
            <h2 className={styles.cardTitle}>Latest Enquiries</h2>
            <Link href="/admin/enquiries" className={styles.viewAllLink}>
              <span>View all</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {overviewLoading && !overview ? (
            <div className={styles.skeletonList} aria-hidden="true">
              <div className={styles.skeletonRow} />
              <div className={styles.skeletonRow} />
              <div className={styles.skeletonRow} />
            </div>
          ) : latestEnquiries.length === 0 ? (
            <div className={styles.emptyState}>
              <Inbox size={26} className={styles.emptyIcon} aria-hidden="true" />
              <p className={styles.emptyTitle}>No enquiries received yet</p>
              <p className={styles.emptySub}>
                Messages submitted via the Hire Me form will appear here.
              </p>
            </div>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Type</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {latestEnquiries.map((enq) => (
                    <tr key={enq.id}>
                      <td className={styles.primaryCell}>{enq.name}</td>
                      <td className={styles.mutedCell}>{enq.type}</td>
                      <td>
                        <span
                          className={`${styles.pill} ${
                            enq.status === 'new'
                              ? styles.pillTeal
                              : enq.status === 'contacted'
                              ? styles.pillPurple
                              : styles.pillMuted
                          }`}
                        >
                          {enq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* System Status */}
      <section className={styles.card} aria-label="System Status">
        <div className={styles.cardHead}>
          <div>
            <span className={styles.eyebrow}>Live Diagnostics</span>
            <h2 className={styles.cardTitle}>System Status</h2>
          </div>

          <button
            type="button"
            onClick={() => checkConnections(true)}
            disabled={statusLoading}
            className={styles.refreshBtn}
          >
            <RefreshCw
              size={15}
              className={statusLoading ? styles.spinIcon : ''}
              aria-hidden="true"
            />
            <span>{statusLoading ? 'Checking...' : 'Re-check'}</span>
          </button>
        </div>

        {statusError && (
          <p className={styles.errorBanner} role="alert">
            {statusError}
          </p>
        )}

        <div className={styles.statusGrid}>
          <div className={styles.serviceRow}>
            <div className={styles.serviceInfo}>
              <span className={styles.serviceIcon} aria-hidden="true">
                <Database size={18} />
              </span>
              <div>
                <h3 className={styles.serviceName}>MongoDB (Mongoose)</h3>
                <p className={styles.serviceMsg}>
                  {statusLoading && !systemStatus
                    ? 'Running Mongoose admin ping...'
                    : systemStatus?.mongo?.message || 'Pending check'}
                </p>
                {Array.isArray(systemStatus?.mongo?.missingVars) &&
                  systemStatus.mongo.missingVars.length > 0 && (
                    <p className={styles.missingVars}>
                      Missing env: {systemStatus.mongo.missingVars.join(', ')}
                    </p>
                  )}
              </div>
            </div>

            <span
              className={`${styles.statusBadge} ${
                statusLoading && !systemStatus
                  ? styles.badgePending
                  : systemStatus?.mongo?.ok
                  ? styles.badgeOk
                  : styles.badgeFail
              }`}
            >
              {statusLoading && !systemStatus ? (
                'Checking'
              ) : systemStatus?.mongo?.ok ? (
                <>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Connected</span>
                </>
              ) : (
                <>
                  <XCircle size={14} aria-hidden="true" />
                  <span>Failed</span>
                </>
              )}
            </span>
          </div>

          <div className={styles.serviceRow}>
            <div className={styles.serviceInfo}>
              <span className={styles.serviceIcon} aria-hidden="true">
                <Cloud size={18} />
              </span>
              <div>
                <h3 className={styles.serviceName}>Cloudinary</h3>
                <p className={styles.serviceMsg}>
                  {statusLoading && !systemStatus
                    ? 'Calling Cloudinary API ping...'
                    : systemStatus?.cloudinary?.message || 'Pending check'}
                </p>
                {Array.isArray(systemStatus?.cloudinary?.missingVars) &&
                  systemStatus.cloudinary.missingVars.length > 0 && (
                    <p className={styles.missingVars}>
                      Missing env: {systemStatus.cloudinary.missingVars.join(', ')}
                    </p>
                  )}
              </div>
            </div>

            <span
              className={`${styles.statusBadge} ${
                statusLoading && !systemStatus
                  ? styles.badgePending
                  : systemStatus?.cloudinary?.ok
                  ? styles.badgeOk
                  : styles.badgeFail
              }`}
            >
              {statusLoading && !systemStatus ? (
                'Checking'
              ) : systemStatus?.cloudinary?.ok ? (
                <>
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Connected</span>
                </>
              ) : (
                <>
                  <XCircle size={14} aria-hidden="true" />
                  <span>Failed</span>
                </>
              )}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
