'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  UploadCloud,
  X,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Star,
  Eye,
  Save,
  Send,
  Pin,
  Plus,
  AlertCircle,
} from 'lucide-react';
import {
  validateClientMediaFile,
  uploadFileWithSignature,
  formatFileSize,
} from '@/lib/uploadToCloudinary';
import { slugify } from '@/lib/postsValidation';
import { useToast } from '../ui/ToastProvider';
import ConfirmDialog from '../ui/ConfirmDialog';
import PostPreviewModal from './PostPreviewModal';
import styles from './PostEditor.module.scss';

function toInitialMedia(post) {
  if (!post || !Array.isArray(post.media)) return [];
  return post.media.map((m, idx) => ({
    localId: `saved-${idx}-${m.publicId || m.url}`,
    type: m.type,
    url: m.url,
    previewUrl: m.url,
    publicId: m.publicId || '',
    size: m.size || 0,
    poster: m.poster || '',
    alt: m.alt || '',
    caption: m.caption || '',
    status: 'done',
    progress: 100,
    error: '',
    file: null,
    isObjectUrl: false,
  }));
}

export default function PostEditor({ initialPost = null, onSaved, onCancel }) {
  const router = useRouter();
  const { showToast } = useToast();
  const isEdit = Boolean(initialPost?.id);

  const [title, setTitle] = useState(initialPost?.title || '');
  const [slug, setSlug] = useState(initialPost?.slug || '');
  const [slugEdited, setSlugEdited] = useState(Boolean(initialPost?.slug));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || '');
  const [body, setBody] = useState(initialPost?.body || '');
  const [tags, setTags] = useState(Array.isArray(initialPost?.tags) ? initialPost.tags : []);
  const [tagInput, setTagInput] = useState('');
  const [pinned, setPinned] = useState(Boolean(initialPost?.pinned));
  const [mediaItems, setMediaItems] = useState(() => toInitialMedia(initialPost));
  const [coverIndex, setCoverIndex] = useState(initialPost?.coverIndex || 0);

  const [dragActive, setDragActive] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [confirmLeaveOpen, setConfirmLeaveOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const fileInputRef = useRef(null);
  const cancelMapRef = useRef(new Map());
  const objectUrlsRef = useRef(new Set());

  // Warn before closing/reloading tab if unsaved changes exist
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Cleanup active uploads and object URLs on unmount
  useEffect(() => {
    const cancelMap = cancelMapRef.current;
    const objUrls = objectUrlsRef.current;
    return () => {
      cancelMap.forEach((fn) => fn());
      cancelMap.clear();
      objUrls.forEach((u) => URL.revokeObjectURL(u));
      objUrls.clear();
    };
  }, []);

  const markDirty = () => {
    if (!isDirty) setIsDirty(true);
    if (formError) setFormError('');
  };

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
    markDirty();
  };

  const handleSlugChange = (val) => {
    setSlugEdited(true);
    setSlug(slugify(val));
    markDirty();
  };

  const addTag = (raw) => {
    const cleaned = String(raw || '').trim().replace(/^#/, '');
    if (!cleaned) return;
    if (tags.some((t) => t.toLowerCase() === cleaned.toLowerCase())) {
      setTagInput('');
      return;
    }
    setTags((prev) => [...prev, cleaned.slice(0, 40)]);
    setTagInput('');
    markDirty();
  };

  const removeTag = (tagToRemove) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
    markDirty();
  };

  const runUploadForItem = async (localId, file) => {
    setMediaItems((prev) =>
      prev.map((item) =>
        item.localId === localId
          ? { ...item, status: 'uploading', progress: 0, error: '' }
          : item
      )
    );

    try {
      const uploaded = await uploadFileWithSignature({
        file,
        folder: 'portfolio/posts',
        onProgress: (pct) => {
          setMediaItems((prev) =>
            prev.map((item) =>
              item.localId === localId ? { ...item, progress: pct } : item
            )
          );
        },
        registerCancel: (cancelFn) => {
          cancelMapRef.current.set(localId, cancelFn);
        },
      });

      cancelMapRef.current.delete(localId);

      setMediaItems((prev) =>
        prev.map((item) =>
          item.localId === localId
            ? {
                ...item,
                status: 'done',
                progress: 100,
                url: uploaded.url,
                publicId: uploaded.publicId,
                size: uploaded.size,
                type: uploaded.type,
                error: '',
              }
            : item
        )
      );
    } catch (err) {
      cancelMapRef.current.delete(localId);
      setMediaItems((prev) =>
        prev.map((item) =>
          item.localId === localId
            ? {
                ...item,
                status: 'error',
                error: err?.message || 'Upload failed.',
              }
            : item
        )
      );
    }
  };

  const handleFilesSelected = (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    const validEntries = [];
    for (const file of files) {
      const check = validateClientMediaFile(file);
      if (!check.valid) {
        showToast({
          title: 'File rejected',
          description: check.error,
          variant: 'error',
        });
        continue;
      }

      const localId = `up-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const previewUrl = URL.createObjectURL(file);
      objectUrlsRef.current.add(previewUrl);

      validEntries.push({
        localId,
        type: check.mediaType,
        url: '',
        previewUrl,
        publicId: '',
        size: file.size,
        poster: '',
        alt: '',
        caption: '',
        status: 'uploading',
        progress: 0,
        error: '',
        file,
        isObjectUrl: true,
      });
    }

    if (validEntries.length === 0) return;

    setMediaItems((prev) => [...prev, ...validEntries]);
    markDirty();

    validEntries.forEach((entry) => {
      runUploadForItem(entry.localId, entry.file);
    });
  };

  const handleCancelUpload = (localId) => {
    const cancelFn = cancelMapRef.current.get(localId);
    if (cancelFn) cancelFn();
  };

  const handleRemoveMedia = (index) => {
    const target = mediaItems[index];
    if (!target) return;

    if (target.status === 'uploading') {
      handleCancelUpload(target.localId);
    }
    if (target.isObjectUrl && target.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
      objectUrlsRef.current.delete(target.previewUrl);
    }

    setMediaItems((prev) => prev.filter((_, i) => i !== index));
    setCoverIndex((prevCover) => {
      if (prevCover === index) return 0;
      if (prevCover > index) return prevCover - 1;
      return prevCover;
    });
    markDirty();
  };

  const handleMoveMedia = (index, direction) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= mediaItems.length) return;

    setMediaItems((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy;
    });

    setCoverIndex((prevCover) => {
      if (prevCover === index) return nextIdx;
      if (prevCover === nextIdx) return index;
      return prevCover;
    });
    markDirty();
  };

  const updateMediaMeta = (index, field, value) => {
    setMediaItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
    markDirty();
  };

  const hasUploading = mediaItems.some((m) => m.status === 'uploading');
  const hasUploadErrors = mediaItems.some((m) => m.status === 'error');

  const readyMediaPayload = () => {
    const doneItems = mediaItems.filter((m) => m.status === 'done' && m.url);
    const chosenCover = mediaItems[coverIndex];
    const mappedCoverIdx = chosenCover
      ? Math.max(
          0,
          doneItems.findIndex((d) => d.localId === chosenCover.localId)
        )
      : 0;

    return {
      media: doneItems.map((m) => ({
        type: m.type,
        url: m.url,
        publicId: m.publicId || '',
        size: m.size || 0,
        poster: m.poster || '',
        alt: m.alt || '',
        caption: m.caption || '',
      })),
      coverIndex: mappedCoverIdx,
    };
  };

  const handleSave = async (publishState) => {
    if (hasUploading) {
      setFormError('Wait for active uploads to finish or cancel them before saving.');
      return;
    }
    if (hasUploadErrors) {
      setFormError('Retry or remove failed media uploads before saving.');
      return;
    }

    const pendingTags = tagInput.trim()
      ? [...tags, tagInput.trim().replace(/^#/, '')]
      : tags;

    const { media, coverIndex: finalCoverIdx } = readyMediaPayload();

    const payload = {
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      excerpt: excerpt.trim(),
      body: body.trim(),
      tags: pendingTags,
      media,
      coverIndex: finalCoverIdx,
      published: publishState,
      pinned,
    };

    if (!payload.title || payload.title.length < 2) {
      setFormError('Title is required (at least 2 characters).');
      return;
    }
    if (!payload.body || payload.body.length < 10) {
      setFormError('Description/body is required (at least 10 characters).');
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const endpoint = isEdit
        ? `/api/admin/posts/${initialPost.id}`
        : '/api/admin/posts';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormError(data?.error || 'Failed to save post.');
        return;
      }

      setIsDirty(false);
      showToast({
        title: publishState ? 'Post published' : 'Saved as draft',
        description: data?.post?.title || payload.title,
        variant: 'success',
      });
      router.refresh();
      onSaved(data.post);
    } catch {
      setFormError('Network error while saving post.');
    } finally {
      setSaving(false);
    }
  };

  const requestLeave = () => {
    if (isDirty) {
      setConfirmLeaveOpen(true);
    } else {
      onCancel();
    }
  };

  const previewDraft = {
    title,
    slug,
    excerpt,
    body,
    tags,
    published: initialPost?.published || false,
    createdAt: initialPost?.createdAt || new Date().toISOString(),
    media: mediaItems
      .filter((m) => m.url || m.previewUrl)
      .map((m) => ({
        type: m.type,
        url: m.url || m.previewUrl,
        alt: m.alt,
        caption: m.caption,
      })),
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.topActions}>
        <button type="button" onClick={requestLeave} className={styles.backBtn}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Posts</span>
        </button>

        <div className={styles.headerButtons}>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className={styles.secondaryBtn}
          >
            <Eye size={15} aria-hidden="true" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={saving || hasUploading}
            className={styles.secondaryBtn}
          >
            <Save size={15} aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Draft'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave(true)}
            disabled={saving || hasUploading}
            className={styles.primaryBtn}
          >
            <Send size={15} aria-hidden="true" />
            <span>{saving ? 'Publishing...' : 'Publish'}</span>
          </button>
        </div>
      </div>

      {formError && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{formError}</span>
        </div>
      )}

      <div className={styles.editorGrid}>
        {/* Main Content Column */}
        <div className={styles.mainCol}>
          <section className={styles.card}>
            <div className={styles.field}>
              <label htmlFor="post-title" className={styles.label}>
                Title *
              </label>
              <input
                id="post-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Building Multi-Agent Workflows at Agentic AI Hackathon"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="post-slug" className={styles.label}>
                URL Slug *
              </label>
              <input
                id="post-slug"
                type="text"
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                placeholder="auto-generated-from-title"
                className={`${styles.input} ${styles.monoInput}`}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="post-excerpt" className={styles.label}>
                Short Excerpt (optional)
              </label>
              <input
                id="post-excerpt"
                type="text"
                value={excerpt}
                onChange={(e) => {
                  setExcerpt(e.target.value);
                  markDirty();
                }}
                placeholder="One-line summary for post cards (auto-generated if left blank)"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="post-body" className={styles.label}>
                Description / Body *
              </label>
              <textarea
                id="post-body"
                rows={9}
                value={body}
                onChange={(e) => {
                  setBody(e.target.value);
                  markDirty();
                }}
                placeholder="Write your update, technical notes, or walkthrough details. Separate paragraphs with blank lines."
                className={styles.textarea}
              />
            </div>
          </section>

          {/* Media Uploader */}
          <section className={styles.card}>
            <div className={styles.mediaHeader}>
              <div>
                <h2 className={styles.sectionTitle}>Photos &amp; Videos</h2>
                <p className={styles.sectionHint}>
                  JPG, PNG, WEBP up to 10MB · MP4, WEBM up to 100MB · Signed direct Cloudinary upload
                </p>
              </div>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={styles.uploadTrigger}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Add Files</span>
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,image/jpeg,image/png,image/webp,video/mp4,video/webm"
              className="sr-only"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />

            <div
              className={`${styles.dropzone} ${dragActive ? styles.dropzoneActive : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFilesSelected(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
            >
              <UploadCloud size={26} className={styles.dropIcon} aria-hidden="true" />
              <p className={styles.dropTitle}>
                Drag &amp; drop photos or videos here, or click to browse
              </p>
              <span className={styles.dropSub}>
                Multiple files supported with individual progress and retry
              </span>
            </div>

            {mediaItems.length > 0 && (
              <div className={styles.mediaGrid}>
                {mediaItems.map((item, idx) => {
                  const isCover = idx === coverIndex;
                  return (
                    <article key={item.localId} className={styles.mediaCard}>
                      <div className={styles.mediaPreviewBox}>
                        {item.type === 'video' ? (
                          <video
                            src={item.url || item.previewUrl}
                            controls={item.status === 'done'}
                            muted
                            className={styles.mediaThumb}
                          />
                        ) : (
                          <img
                            src={item.url || item.previewUrl}
                            alt={item.alt || 'Upload preview'}
                            className={styles.mediaThumb}
                          />
                        )}

                        <span className={styles.mediaTypeTag}>
                          {item.type} · {formatFileSize(item.size)}
                        </span>

                        {isCover && item.status === 'done' && (
                          <span className={styles.coverBadge}>Cover</span>
                        )}

                        {item.status === 'uploading' && (
                          <div className={styles.progressOverlay}>
                            <div className={styles.progressTrack}>
                              <div
                                className={styles.progressFill}
                                style={{ width: `${item.progress}%` }}
                              />
                            </div>
                            <span className={styles.progressText}>
                              Uploading {item.progress}%
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCancelUpload(item.localId)}
                              className={styles.cancelUpBtn}
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>

                      {item.status === 'error' && (
                        <div className={styles.uploadErrorRow}>
                          <span className={styles.uploadErrMsg}>{item.error}</span>
                          {item.file && (
                            <button
                              type="button"
                              onClick={() => runUploadForItem(item.localId, item.file)}
                              className={styles.retryBtn}
                            >
                              <RotateCcw size={13} aria-hidden="true" />
                              <span>Retry</span>
                            </button>
                          )}
                        </div>
                      )}

                      <div className={styles.mediaMeta}>
                        <input
                          type="text"
                          value={item.alt}
                          onChange={(e) => updateMediaMeta(idx, 'alt', e.target.value)}
                          placeholder="Alt text (accessibility)"
                          className={styles.metaInput}
                        />
                        <input
                          type="text"
                          value={item.caption}
                          onChange={(e) => updateMediaMeta(idx, 'caption', e.target.value)}
                          placeholder="Caption (optional)"
                          className={styles.metaInput}
                        />
                      </div>

                      <div className={styles.mediaActions}>
                        <div className={styles.moveBtns}>
                          <button
                            type="button"
                            onClick={() => handleMoveMedia(idx, -1)}
                            disabled={idx === 0}
                            className={styles.iconAction}
                            aria-label="Move media left"
                            title="Move earlier"
                          >
                            <ChevronLeft size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveMedia(idx, 1)}
                            disabled={idx === mediaItems.length - 1}
                            className={styles.iconAction}
                            aria-label="Move media right"
                            title="Move later"
                          >
                            <ChevronRight size={15} />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setCoverIndex(idx);
                            markDirty();
                          }}
                          className={`${styles.coverBtn} ${isCover ? styles.coverBtnActive : ''}`}
                          disabled={item.status !== 'done'}
                        >
                          <Star size={13} aria-hidden="true" />
                          <span>{isCover ? 'Cover' : 'Set Cover'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRemoveMedia(idx)}
                          className={styles.removeBtn}
                          aria-label="Remove media item"
                          title="Remove"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar Meta Column */}
        <aside className={styles.sideCol}>
          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Publishing &amp; Tags</h2>

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => {
                  setPinned(e.target.checked);
                  markDirty();
                }}
              />
              <Pin size={15} aria-hidden="true" />
              <span>Pin post to top of list</span>
            </label>

            <div className={styles.field}>
              <label htmlFor="post-tags" className={styles.label}>
                Tags
              </label>
              <div className={styles.tagInputRow}>
                <input
                  id="post-tags"
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault();
                      addTag(tagInput);
                    }
                  }}
                  placeholder="Type tag & press Enter"
                  className={styles.input}
                />
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  className={styles.addTagBtn}
                >
                  Add
                </button>
              </div>

              {tags.length > 0 && (
                <ul className={styles.tagList}>
                  {tags.map((tag) => (
                    <li key={tag} className={styles.tagChip}>
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                      >
                        <X size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmLeaveOpen}
        title="Discard unsaved changes?"
        message="You have unsaved edits in this post. Leaving now will discard them."
        confirmLabel="Discard Changes"
        onConfirm={() => {
          setConfirmLeaveOpen(false);
          onCancel();
        }}
        onCancel={() => setConfirmLeaveOpen(false)}
      />

      {previewOpen && (
        <PostPreviewModal
          post={previewDraft}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </div>
  );
}
