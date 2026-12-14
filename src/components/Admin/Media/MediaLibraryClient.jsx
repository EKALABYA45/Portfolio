'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Copy,
  Trash2,
  Search,
  UploadCloud,
  Image as ImageIcon,
  Play,
  Images,
  Lock,
} from 'lucide-react';
import {
  validateClientMediaFile,
  uploadFileWithSignature,
  formatFileSize,
} from '@/lib/uploadToCloudinary';
import { useToast } from '../ui/ToastProvider';
import ConfirmDialog from '../ui/ConfirmDialog';
import styles from './MediaLibraryClient.module.scss';

export default function MediaLibraryClient() {
  const router = useRouter();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchMedia = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/media?type=${typeFilter}`, {
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setError(data?.error || 'Failed to load media library.');
        return;
      }
      setItems(data.items || []);
    } catch {
      setError('Network error while loading media library.');
    } finally {
      setLoading(false);
    }
  }, [typeFilter, router]);

  useEffect(() => {
    fetchMedia();
  }, [fetchMedia]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => {
      if (item.publicId.toLowerCase().includes(q)) return true;
      return (item.usedIn || []).some((ref) =>
        ref.title.toLowerCase().includes(q)
      );
    });
  }, [items, search]);

  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast({
        title: 'URL copied to clipboard',
        variant: 'success',
      });
    } catch {
      showToast({
        title: 'Copy failed',
        description: 'Clipboard permission unavailable.',
        variant: 'error',
      });
    }
  };

  const handleUploadFile = async (file) => {
    if (!file) return;
    const check = validateClientMediaFile(file);
    if (!check.valid) {
      showToast({
        title: 'Invalid file',
        description: check.error,
        variant: 'error',
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    try {
      await uploadFileWithSignature({
        file,
        folder: 'portfolio/media',
        onProgress: setUploadProgress,
      });
      showToast({
        title: 'Uploaded to Media Library',
        description: file.name,
        variant: 'success',
      });
      await fetchMedia();
    } catch (err) {
      showToast({
        title: 'Upload failed',
        description: err?.message || 'Unable to upload file.',
        variant: 'error',
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch('/api/admin/media', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          publicId: confirmDelete.publicId,
          type: confirmDelete.type,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete file.');
      }
      showToast({
        title: 'Media file deleted',
        description: confirmDelete.publicId,
        variant: 'success',
      });
      setConfirmDelete(null);
      await fetchMedia();
    } catch (err) {
      showToast({
        title: 'Delete blocked',
        description: err?.message || 'Unable to delete file.',
        variant: 'error',
      });
      setConfirmDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div className={styles.leftControls}>
          <div className={styles.filterTabs} role="tablist" aria-label="Filter media type">
            {[
              { id: 'all', label: 'All Media' },
              { id: 'photo', label: 'Photos' },
              { id: 'video', label: 'Videos' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={typeFilter === tab.id}
                onClick={() => setTypeFilter(tab.id)}
                className={`${styles.tabBtn} ${
                  typeFilter === tab.id ? styles.tabActive : ''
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
              placeholder="Filter by ID or used in..."
              className={styles.searchInput}
              aria-label="Search media library"
            />
          </div>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,image/jpeg,image/png,image/webp,video/mp4,video/webm"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleUploadFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className={styles.uploadBtn}
          >
            <UploadCloud size={16} aria-hidden="true" />
            <span>{uploading ? `Uploading ${uploadProgress}%` : 'Upload Media'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchMedia} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className={styles.skeletonGrid} aria-hidden="true">
          <div className={styles.skeletonCard} />
          <div className={styles.skeletonCard} />
          <div className={styles.skeletonCard} />
          <div className={styles.skeletonCard} />
        </div>
      ) : filteredItems.length === 0 ? (
        <div className={styles.emptyState}>
          <Images size={30} className={styles.emptyIcon} aria-hidden="true" />
          <h2 className={styles.emptyTitle}>No media files found</h2>
          <p className={styles.emptySub}>
            Photos and videos uploaded via Posts, Projects, or Media Library appear here.
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredItems.map((item) => {
            const inUse = Array.isArray(item.usedIn) && item.usedIn.length > 0;
            return (
              <article key={item.publicId} className={styles.card}>
                <div className={styles.previewBox}>
                  {item.type === 'video' ? (
                    <video
                      src={item.url}
                      controls
                      preload="metadata"
                      playsInline
                      className={styles.mediaEl}
                    />
                  ) : (
                    <img
                      src={item.thumbUrl || item.url}
                      alt={item.publicId}
                      loading="lazy"
                      className={styles.mediaEl}
                    />
                  )}

                  <span className={styles.typePill}>
                    {item.type === 'video' ? (
                      <Play size={11} aria-hidden="true" />
                    ) : (
                      <ImageIcon size={11} aria-hidden="true" />
                    )}
                    <span>{item.format || item.type}</span>
                  </span>

                  <span className={styles.sizePill}>
                    {formatFileSize(item.bytes)}
                  </span>
                </div>

                <div className={styles.body}>
                  <p className={styles.publicId} title={item.publicId}>
                    {item.publicId}
                  </p>

                  <div className={styles.usageWrap}>
                    <span className={styles.usageLabel}>Used in:</span>
                    {inUse ? (
                      <div className={styles.usageChips}>
                        {item.usedIn.map((ref) => (
                          <span
                            key={`${ref.kind}-${ref.id}`}
                            className={styles.usedChip}
                            title={`${ref.kind}: ${ref.title}`}
                          >
                            {ref.kind === 'post' ? 'Post' : 'Project'}: {ref.title}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className={styles.unusedChip}>Unused</span>
                    )}
                  </div>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item.url)}
                      className={styles.copyBtn}
                    >
                      <Copy size={14} aria-hidden="true" />
                      <span>Copy URL</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setConfirmDelete(item)}
                      disabled={inUse}
                      className={styles.deleteBtn}
                      title={
                        inUse
                          ? 'File is in use by a post or project'
                          : 'Delete from Cloudinary'
                      }
                    >
                      {inUse ? (
                        <>
                          <Lock size={14} aria-hidden="true" />
                          <span>In Use</span>
                        </>
                      ) : (
                        <>
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Delete</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete file from Cloudinary?"
        message={`This will permanently remove "${confirmDelete?.publicId || ''}" from Cloudinary storage.`}
        confirmLabel="Delete File"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          if (!deleting) setConfirmDelete(null);
        }}
      />
    </div>
  );
}
