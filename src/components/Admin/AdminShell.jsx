'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  FileText,
  FolderKanban,
  Images,
  Inbox,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Plus,
  Clock,
} from 'lucide-react';
import { ToastProvider } from './ui/ToastProvider';
import styles from './AdminShell.module.scss';

const NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/posts', label: 'Posts', icon: FileText },
  { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { href: '/admin/media', label: 'Media', icon: Images },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox, showBadge: true },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

function getPageTitle(pathname) {
  if (pathname === '/admin') return 'Overview';
  if (pathname.startsWith('/admin/posts')) return 'Posts';
  if (pathname.startsWith('/admin/projects')) return 'Projects';
  if (pathname.startsWith('/admin/media')) return 'Media Library';
  if (pathname.startsWith('/admin/enquiries')) return 'Enquiries';
  if (pathname.startsWith('/admin/settings')) return 'Settings';
  return 'Dashboard';
}

export default function AdminShell({
  sessionExp,
  initialNewEnquiries = 0,
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [newEnquiriesCount, setNewEnquiriesCount] = useState(initialNewEnquiries);
  const [minutesLeft, setMinutesLeft] = useState(() =>
    sessionExp ? Math.max(1, Math.round((sessionExp - Date.now()) / 60000)) : 120
  );

  useEffect(() => {
    setNewEnquiriesCount(initialNewEnquiries);
  }, [initialNewEnquiries]);

  useEffect(() => {
    const handleBadgeUpdate = (e) => {
      if (typeof e?.detail?.newCount === 'number') {
        setNewEnquiriesCount(e.detail.newCount);
      }
    };
    window.addEventListener('em-enquiries-updated', handleBadgeUpdate);
    return () => window.removeEventListener('em-enquiries-updated', handleBadgeUpdate);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!sessionExp) return;
    const updateTimer = () => {
      const diff = Math.max(0, Math.round((sessionExp - Date.now()) / 60000));
      setMinutesLeft(diff);
    };
    updateTimer();
    const id = window.setInterval(updateTimer, 30000);
    return () => window.clearInterval(id);
  }, [sessionExp]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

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

  const pageTitle = getPageTitle(pathname);

  return (
    <ToastProvider>
      <div className={styles.shell}>
        {drawerOpen && (
          <div
            className={styles.drawerBackdrop}
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside
          className={`${styles.sidebar} ${drawerOpen ? styles.sidebarOpen : ''}`}
          aria-label="Admin sidebar navigation"
        >
          <div className={styles.sidebarHeader}>
            <Link href="/admin" className={styles.brand}>
              <span className={styles.brandMark}>EM</span>
              <div>
                <span className={styles.brandTitle}>Ekalabya</span>
                <span className={styles.brandSub}>Admin Console</span>
              </div>
            </Link>

            <button
              type="button"
              className={styles.mobileClose}
              onClick={() => setDrawerOpen(false)}
              aria-label="Close sidebar"
            >
              <X size={18} />
            </button>
          </div>

          <nav className={styles.nav}>
            <ul className={styles.navList}>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`${styles.navLink} ${active ? styles.navActive : ''}`}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span className={styles.navLabel}>{item.label}</span>
                      {item.showBadge && newEnquiriesCount > 0 && (
                        <span
                          className={styles.navBadge}
                          aria-label={`${newEnquiriesCount} new enquiries`}
                        >
                          {newEnquiriesCount}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={styles.sidebarFooter}>
            <a href="/" className={styles.footerLink}>
              <ExternalLink size={17} aria-hidden="true" />
              <span>View Site</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className={styles.logoutBtn}
            >
              <LogOut size={17} aria-hidden="true" />
              <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
            </button>
          </div>
        </aside>

        <div className={styles.contentWrap}>
          <header className={styles.topbar}>
            <div className={styles.topbarLeft}>
              <button
                type="button"
                className={styles.menuBtn}
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={drawerOpen}
              >
                <Menu size={20} />
              </button>
              <h1 className={styles.pageTitle}>{pageTitle}</h1>
            </div>

            <div className={styles.topbarRight}>
              <span className={styles.sessionPill} title="Current admin session remaining">
                <Clock size={14} aria-hidden="true" />
                <span>{minutesLeft}m left</span>
              </span>

              <Link href="/admin/posts?new=1" className={styles.newPostBtn}>
                <Plus size={16} aria-hidden="true" />
                <span>New Post</span>
              </Link>
            </div>
          </header>

          <main id="main-content" className={styles.main}>
            {children}
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
