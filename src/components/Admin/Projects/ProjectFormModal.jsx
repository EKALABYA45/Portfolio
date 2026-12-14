'use client';

import { useEffect, useRef, useState } from 'react';
import {
  X,
  UploadCloud,
  RotateCcw,
  Plus,
  AlertCircle,
  Star,
} from 'lucide-react';
import {
  CLIENT_ALLOWED_IMAGE_TYPES,
  CLIENT_MAX_IMAGE_BYTES,
  uploadFileWithSignature,
  formatFileSize,
} from '@/lib/uploadToCloudinary';
import { slugify } from '@/lib/postsValidation';
import { isValidOptionalHttpUrl } from '@/lib/projectsValidation';
import { useToast } from '../ui/ToastProvider';
import styles from './ProjectFormModal.module.scss';

export default function ProjectFormModal({
  open,
  initialProject = null,
  onSaved,
  onClose,
}) {
  const { showToast } = useToast();
  const isEdit = Boolean(initialProject?.id);

  const [title, setTitle] = useState(initialProject?.title || '');
  const [slug, setSlug] = useState(initialProject?.slug || '');
  const [slugEdited, setSlugEdited] = useState(Boolean(initialProject?.slug));
  const [description, setDescription] = useState(initialProject?.description || '');
  const [tech, setTech] = useState(
    Array.isArray(initialProject?.tech) ? initialProject.tech : []
  );
  const [techInput, setTechInput] = useState('');
  const [githubUrl, setGithubUrl] = useState(initialProject?.githubUrl || '');
  const [liveUrl, setLiveUrl] = useState(initialProject?.liveUrl || '');
  const [accent, setAccent] = useState(
    initialProject?.accent === 'purple' ? 'purple' : 'teal'
  );
  const [featured, setFeatured] = useState(Boolean(initialProject?.featured));

  const [imageUrl, setImageUrl] = useState(initialProject?.imageUrl || '');
  const [imagePublicId, setImagePublicId] = useState(
    initialProject?.imagePublicId || ''
  );
  const [uploadState, setUploadState] = useState({
    status: 'idle', // idle | uploading | error
    progress: 0,
    error: '',
    file: null,
    previewUrl: '',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const cancelUploadRef = useRef(null);
  const objUrlRef = useRef('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, saving, onClose]);

  useEffect(() => {
    return () => {
      if (cancelUploadRef.current) cancelUploadRef.current();
      if (objUrlRef.current) URL.revokeObjectURL(objUrlRef.current);
    };
  }, []);

  if (!open) return null;

  const handleTitleChange = (val) => {
    setTitle(val);
    if (!slugEdited) {
      setSlug(slugify(val));
    }
    if (error) setError('');
  };

  const addTech = (raw) => {
    const clean = String(raw || '').trim().slice(0, 40);
    if (!clean) return;
    if (tech.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTechInput('');
      return;
    }
    setTech((prev) => [...prev, clean]);
    setTechInput('');
  };

  const removeTech = (item) => {
    setTech((prev) => prev.filter((t) => t !== item));
  };

  const runThumbnailUpload = async (file) => {
    if (!file) return;
    if (!CLIENT_ALLOWED_IMAGE_TYPES.includes(file.type)) {
      showToast({
        title: 'Invalid image format',
        description: 'Thumbnails must be JPG, PNG, or WEBP.',
        variant: 'error',
      });
      return;
    }
    if (file.size > CLIENT_MAX_IMAGE_BYTES) {
      showToast({
        title: 'Image too large',
        description: 'Project thumbnail must be 10MB or smaller.',
        variant: 'error',
      });
      return;
    }

    if (objUrlRef.current) {
      URL.revokeObjectURL(objUrlRef.current);
    }
    const localPreview = URL.createObjectURL(file);
    objUrlRef.current = localPreview;

    setUploadState({
      status: 'uploading',
      progress: 0,
      error: '',
      file,
      previewUrl: localPreview,
    });

    try {
      const uploaded = await uploadFileWithSignature({
        file,
        folder: 'portfolio/projects',
        onProgress: (pct) => {
          setUploadState((prev) => ({ ...prev, progress: pct }));
        },
        registerCancel: (cancelFn) => {
          cancelUploadRef.current = cancelFn;
        },
      });

      cancelUploadRef.current = null;
      setImageUrl(uploaded.url);
      setImagePublicId(uploaded.publicId);
      setUploadState({
        status: 'idle',
        progress: 100,
        error: '',
        file: null,
        previewUrl: '',
      });
      showToast({
        title: 'Thumbnail uploaded',
        description: `${file.name} (${formatFileSize(uploaded.size)})`,
        variant: 'success',
      });
    } catch (err) {
      cancelUploadRef.current = null;
      setUploadState((prev) => ({
        ...prev,
        status: 'error',
        error: err?.message || 'Upload failed.',
      }));
    }
  };

  const handleRemoveThumbnail = () => {
    if (cancelUploadRef.current) cancelUploadRef.current();
    if (objUrlRef.current) {
      URL.revokeObjectURL(objUrlRef.current);
      objUrlRef.current = '';
    }
    setImageUrl('');
    setImagePublicId('');
    setUploadState({
      status: 'idle',
      progress: 0,
      error: '',
      file: null,
      previewUrl: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (uploadState.status === 'uploading') {
      setError('Wait for the thumbnail upload to finish or cancel it first.');
      return;
    }

    const pendingTech = techInput.trim()
      ? [...tech, techInput.trim()]
      : tech;

    if (!title.trim() || title.trim().length < 2) {
      setError('Project title is required (at least 2 characters).');
      return;
    }
    if (!description.trim() || description.trim().length < 10) {
      setError('Project description is required (at least 10 characters).');
      return;
    }
    if (!isValidOptionalHttpUrl(githubUrl)) {
      setError('GitHub link must be a valid http:// or https:// URL.');
      return;
    }
    if (!isValidOptionalHttpUrl(liveUrl)) {
      setError('Live link must be a valid http:// or https:// URL.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const endpoint = isEdit
        ? `/api/admin/projects/${initialProject.id}`
        : '/api/admin/projects';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: slug.trim() || slugify(title),
          description: description.trim(),
          tech: pendingTech,
          githubUrl: githubUrl.trim(),
          liveUrl: liveUrl.trim(),
          imageUrl: imageUrl.trim(),
          imagePublicId: imagePublicId.trim(),
          featured,
          accent,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || 'Failed to save project.');
        return;
      }

      showToast({
        title: isEdit ? 'Project updated' : 'Project added',
        description: data?.project?.title || title.trim(),
        variant: 'success',
      });
      onSaved();
    } catch {
      setError('Network error while saving project.');
    } finally {
      setSaving(false);
    }
  };

  const displayThumb = uploadState.previewUrl || imageUrl;

  return (
    <div
      className={styles.backdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
    >
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 id="project-modal-title" className={styles.title}>
            {isEdit ? 'Edit Project' : 'Add Project'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className={styles.closeBtn}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          {error && (
            <div className={styles.errorBanner} role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className={styles.twoCol}>
            <div className={styles.field}>
              <label htmlFor="proj-title" className={styles.label}>
                Title *
              </label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. MediGro — Virtual Healthcare"
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="proj-slug" className={styles.label}>
                Slug *
              </label>
              <input
                id="proj-slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(slugify(e.target.value));
                }}
                placeholder="medigro-virtual-healthcare"
                className={`${styles.input} ${styles.monoInput}`}
              />
            </div>
          </div>

          <div className={styles.field}>
            <label htmlFor="proj-desc" className={styles.label}>
              Description *
            </label>
            <textarea
              id="proj-desc"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (error) setError('');
              }}
              placeholder="Concise summary of features and architecture..."
              className={styles.textarea}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="proj-tech" className={styles.label}>
              Tech Chips
            </label>
            <div className={styles.tagRow}>
              <input
                id="proj-tech"
                type="text"
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    addTech(techInput);
                  }
                }}
                placeholder="Type technology (e.g. Next.js) & press Enter"
                className={styles.input}
              />
              <button
                type="button"
                onClick={() => addTech(techInput)}
                className={styles.addChipBtn}
              >
                <Plus size={14} aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
            {tech.length > 0 && (
              <ul className={styles.chipList}>
                {tech.map((item) => (
                  <li key={item} className={styles.chip}>
                    <span>{item}</span>
                    <button
                      type="button"
                      onClick={() => removeTech(item)}
                      aria-label={`Remove ${item}`}
                    >
                      <X size={12} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={styles.twoCol}>
            <div className={styles.field}>
              <label htmlFor="proj-github" className={styles.label}>
                GitHub Link (optional)
              </label>
              <input
                id="proj-github"
                type="url"
                value={githubUrl}
                onChange={(e) => {
                  setGithubUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="https://github.com/..."
                className={styles.input}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="proj-live" className={styles.label}>
                Live Link (optional)
              </label>
              <input
                id="proj-live"
                type="url"
                value={liveUrl}
                onChange={(e) => {
                  setLiveUrl(e.target.value);
                  if (error) setError('');
                }}
                placeholder="https://..."
                className={styles.input}
              />
            </div>
          </div>

          <div className={styles.twoCol}>
            <div className={styles.field}>
              <label htmlFor="proj-accent" className={styles.label}>
                Gradient Card Accent
              </label>
              <select
                id="proj-accent"
                value={accent}
                onChange={(e) => setAccent(e.target.value)}
                className={styles.select}
              >
                <option value="teal">Teal (#2DD4BF)</option>
                <option value="purple">Purple (#8B5CF6)</option>
              </select>
            </div>

            <div className={styles.checkboxWrap}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <Star size={15} aria-hidden="true" />
                <span>Featured in Home Work section</span>
              </label>
            </div>
          </div>

          {/* Thumbnail Upload */}
          <div className={styles.field}>
            <div className={styles.thumbLabelRow}>
              <span className={styles.label}>Thumbnail Image (optional, max 10MB)</span>
              {displayThumb && (
                <button
                  type="button"
                  onClick={handleRemoveThumbnail}
                  className={styles.removeThumbBtn}
                >
                  Remove Thumbnail
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) runThumbnailUpload(file);
                e.target.value = '';
              }}
            />

            {displayThumb ? (
              <div className={styles.thumbPreviewWrap}>
                <img
                  src={displayThumb}
                  alt="Project thumbnail preview"
                  className={styles.thumbPreviewImg}
                />
                {uploadState.status === 'uploading' && (
                  <div className={styles.uploadOverlay}>
                    <div className={styles.progressTrack}>
                      <div
                        className={styles.progressFill}
                        style={{ width: `${uploadState.progress}%` }}
                      />
                    </div>
                    <span className={styles.progressText}>
                      Uploading {uploadState.progress}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (cancelUploadRef.current) cancelUploadRef.current();
                      }}
                      className={styles.cancelUpBtn}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={styles.uploadBox}
              >
                <UploadCloud size={22} className={styles.uploadIcon} aria-hidden="true" />
                <span>Click to upload JPG, PNG, or WEBP thumbnail (max 10MB)</span>
              </button>
            )}

            {uploadState.status === 'error' && (
              <div className={styles.uploadErrRow}>
                <span>{uploadState.error}</span>
                {uploadState.file && (
                  <button
                    type="button"
                    onClick={() => runThumbnailUpload(uploadState.file)}
                    className={styles.retryBtn}
                  >
                    <RotateCcw size={13} aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={styles.footer}>
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className={styles.cancelBtn}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadState.status === 'uploading'}
              className={styles.saveBtn}
            >
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
