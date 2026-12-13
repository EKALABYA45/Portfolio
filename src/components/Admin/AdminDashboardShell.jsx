'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LogOut,
  ExternalLink,
  LayoutDashboard,
  FolderKanban,
  FileText,
  Inbox,
  ShieldCheck,
  Database,
  Cloud,
  RefreshCw,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import styles from './Admin.module.scss';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'posts', label: 'Posts', icon: FileText },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
];

export default function AdminDashboardShell({ sessionExp }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('overview');
  const [loggingOut, setLoggingOut] = useState(false);

  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [systemStatus, setSystemStatus] = useState(null);

  const checkConnections = useCallback(async () => {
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
        return;
      }
      setSystemStatus(data);
    } catch {
      setStatusError('Network error while checking system connections.');
    } finally {
      setStatusLoading(false);
    }
  }, [router]);

  useEffect(() => {
    checkConnections();
  }, [checkConnections]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const expiresInMinutes = sessionExp
    ? Math.max(1, Math.round((sessionExp - Date.now()) / 60000))
    : 120;

  return (
    <div className={styles.dashboard}>
      <header className={styles.topbar}>
        <div className={`container ${styles.topbarInner}`}>
          <div className={styles.brandGroup}>
            <span className={styles.brandBadge}>EM</span>
            <div>
              <h1 className={styles.dashTitle}>Admin Dashboard</h1>
              <span className={styles.sessionMeta}>
                <ShieldCheck size={13} aria-hidden="true" />
                <span>Authenticated · ~{expiresInMinutes}m left</span>
              </span>
            </div>
          </div>

          <div className={styles.topbarActions}>
            <Link href="/" className={styles.ghostBtn}>
              <span>View Site</span>
              <ExternalLink size={14} aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className={styles.logoutBtn}
            >
              <LogOut size={15} aria-hidden="true" />
              <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className={`container ${styles.main}`}>
        <nav className={styles.tabBar} aria-label="Dashboard sections">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabActive : ''}`}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {activeTab === 'overview' ? (
          <section className={styles.statusCard} aria-label="System Status">
            <div className={styles.statusHeader}>
              <div>
                <span className={styles.statusEyebrow}>Connection Check</span>
                <h2 className={styles.panelTitle}>System Status</h2>
              </div>

              <button
                type="button"
                onClick={checkConnections}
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
              <p className={styles.statusErrorBanner} role="alert">
                {statusError}
              </p>
            )}

            <div className={styles.statusGrid}>
              {/* MongoDB Status */}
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

              {/* Cloudinary Status */}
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

            {systemStatus?.checkedAt && (
              <p className={styles.checkedAt}>
                Last checked: {new Date(systemStatus.checkedAt).toLocaleTimeString()}
              </p>
            )}
          </section>
        ) : (
          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>
              {TABS.find((t) => t.id === activeTab)?.label}
            </h2>
            <p className={styles.panelDesc}>
              Waiting for connection confirmation before building Steps 2–5 (Models, Projects, Posts, and Enquiries).
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
