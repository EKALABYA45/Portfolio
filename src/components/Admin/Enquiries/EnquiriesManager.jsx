'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  Mail,
  Phone,
  Trash2,
  Copy,
  Inbox,
  Save,
  Calendar,
} from 'lucide-react';
import { detectContactLink } from '@/lib/enquiryValidation';
import { useToast } from '../ui/ToastProvider';
import ConfirmDialog from '../ui/ConfirmDialog';
import styles from './EnquiriesManager.module.scss';

export default function EnquiriesManager() {
  const router = useRouter();
  const { showToast } = useToast();

  const [enquiries, setEnquiries] = useState([]);
  const [counts, setCounts] = useState({ all: 0, new: 0, contacted: 0, closed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const broadcastNewCount = (newCount) => {
    window.dispatchEvent(
      new CustomEvent('em-enquiries-updated', { detail: { newCount } })
    );
  };

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({
        status: statusFilter,
        search: search.trim(),
      });
      const res = await fetch(`/api/admin/enquiries?${qs.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setError(data?.error || 'Failed to load enquiries.');
        return;
      }
      const list = data.enquiries || [];
      setEnquiries(list);
      if (data.counts) {
        setCounts(data.counts);
        broadcastNewCount(data.counts.new || 0);
      }

      setSelectedId((prev) => {
        if (prev && list.some((e) => e.id === prev)) return prev;
        return list[0]?.id || null;
      });
    } catch {
      setError('Network error while loading enquiries.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, router]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const selected = enquiries.find((e) => e.id === selectedId) || null;

  useEffect(() => {
    setNoteDraft(selected?.note || '');
  }, [selected?.id, selected?.note]);

  const handleStatusChange = async (enquiry, nextStatus) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${enquiry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to update status.');
      }

      showToast({
        title: `Marked as ${nextStatus}`,
        description: enquiry.name,
        variant: 'success',
      });
      await fetchEnquiries();
    } catch (err) {
      showToast({
        title: 'Update failed',
        description: err?.message || 'Unable to update status.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNote = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note: noteDraft }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save note.');
      }
      setEnquiries((prev) =>
        prev.map((e) => (e.id === selected.id ? data.enquiry : e))
      );
      showToast({
        title: 'Private note saved',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Save failed',
        description: err?.message || 'Unable to save note.',
        variant: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${confirmDelete.id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete enquiry.');
      }
      showToast({
        title: 'Enquiry deleted',
        description: confirmDelete.name,
        variant: 'success',
      });
      setConfirmDelete(null);
      await fetchEnquiries();
    } catch (err) {
      showToast({
        title: 'Delete failed',
        description: err?.message || 'Unable to delete enquiry.',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  const contactInfo = selected ? detectContactLink(selected.contact) : null;

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div className={styles.statusTabs} role="tablist" aria-label="Filter enquiries by status">
          {[
            { id: 'all', label: `All (${counts.all})` },
            { id: 'new', label: `New (${counts.new})` },
            { id: 'contacted', label: `Contacted (${counts.contacted})` },
            { id: 'closed', label: `Closed (${counts.closed})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`${styles.tabBtn} ${
                statusFilter === tab.id ? styles.tabActive : ''
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={styles.searchBox}>
          <Search size={15} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, contact, type, or message..."
            className={styles.searchInput}
            aria-label="Search enquiries"
          />
        </div>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchEnquiries} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className={styles.skeletonBox} aria-hidden="true" />
      ) : enquiries.length === 0 ? (
        <div className={styles.emptyState}>
          <Inbox size={30} className={styles.emptyIcon} aria-hidden="true" />
          <h2 className={styles.emptyTitle}>No enquiries found</h2>
          <p className={styles.emptySub}>
            Submissions from the public Hire Me form will appear here.
          </p>
        </div>
      ) : (
        <div className={styles.masterDetail}>
          {/* List */}
          <ul className={styles.list}>
            {enquiries.map((enq) => (
              <li key={enq.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(enq.id)}
                  className={`${styles.listItem} ${
                    selectedId === enq.id ? styles.listItemActive : ''
                  }`}
                >
                  <div className={styles.itemTop}>
                    <span className={styles.itemName}>{enq.name}</span>
                    <span
                      className={`${styles.statusPill} ${
                        enq.status === 'new'
                          ? styles.pillNew
                          : enq.status === 'contacted'
                          ? styles.pillContacted
                          : styles.pillClosed
                      }`}
                    >
                      {enq.status}
                    </span>
                  </div>
                  <p className={styles.itemMeta}>
                    {enq.type} · {enq.budget}
                  </p>
                  <span className={styles.itemDate}>
                    {enq.createdAt
                      ? new Date(enq.createdAt).toLocaleDateString()
                      : '—'}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {/* Detail Panel */}
          {selected && (
            <article className={styles.detailCard}>
              <div className={styles.detailHeader}>
                <div>
                  <h2 className={styles.detailName}>{selected.name}</h2>
                  <p className={styles.detailDate}>
                    <Calendar size={13} aria-hidden="true" />
                    <span>
                      {selected.createdAt
                        ? new Date(selected.createdAt).toLocaleString()
                        : '—'}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setConfirmDelete(selected)}
                  className={styles.deleteBtn}
                  aria-label={`Delete enquiry from ${selected.name}`}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>

              <div className={styles.metaGrid}>
                <div className={styles.metaBox}>
                  <span className={styles.metaLabel}>Website Type</span>
                  <span className={styles.metaValue}>{selected.type}</span>
                </div>
                <div className={styles.metaBox}>
                  <span className={styles.metaLabel}>Budget Range</span>
                  <span className={styles.metaValue}>{selected.budget}</span>
                </div>
              </div>

              <div className={styles.contactBar}>
                {contactInfo?.kind === 'email' ? (
                  <a href={contactInfo.href} className={styles.contactLink}>
                    <Mail size={16} aria-hidden="true" />
                    <span>{contactInfo.label}</span>
                  </a>
                ) : contactInfo?.kind === 'phone' ? (
                  <a href={contactInfo.href} className={styles.contactLink}>
                    <Phone size={16} aria-hidden="true" />
                    <span>{contactInfo.label}</span>
                  </a>
                ) : (
                  <span className={styles.contactLink}>{selected.contact}</span>
                )}

                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(selected.contact);
                    showToast({ title: 'Contact copied', variant: 'success' });
                  }}
                  className={styles.copyBtn}
                >
                  <Copy size={13} aria-hidden="true" />
                  <span>Copy</span>
                </button>
              </div>

              <div className={styles.messageBlock}>
                <span className={styles.metaLabel}>Project Details</span>
                <p className={styles.messageText}>{selected.message}</p>
              </div>

              <div className={styles.statusRow}>
                <span className={styles.metaLabel}>Status</span>
                <div className={styles.statusBtns}>
                  {['new', 'contacted', 'closed'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={saving || selected.status === st}
                      onClick={() => handleStatusChange(selected, st)}
                      className={`${styles.statusBtn} ${
                        selected.status === st ? styles.statusBtnActive : ''
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.noteBlock}>
                <label htmlFor="enquiry-note" className={styles.metaLabel}>
                  Private Note
                </label>
                <textarea
                  id="enquiry-note"
                  rows={3}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="Internal follow-up notes (never visible publicly)..."
                  className={styles.noteInput}
                />
                <button
                  type="button"
                  onClick={handleSaveNote}
                  disabled={saving}
                  className={styles.saveNoteBtn}
                >
                  <Save size={14} aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Note'}</span>
                </button>
              </div>
            </article>
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete enquiry?"
        message={`Permanently delete the enquiry from "${confirmDelete?.name || ''}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          if (!deleting) setConfirmDelete(null);
        }}
      />
    </div>
  );
}
