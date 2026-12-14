'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Plus,
  GripVertical,
  Star,
  Edit3,
  Trash2,
  Github,
  ExternalLink,
  ArrowUp,
  ArrowDown,
  FolderKanban,
} from 'lucide-react';
import { useToast } from '../ui/ToastProvider';
import ConfirmDialog from '../ui/ConfirmDialog';
import ProjectFormModal from './ProjectFormModal';
import styles from './ProjectsManager.module.scss';

export default function ProjectsManager() {
  const router = useRouter();
  const { showToast } = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reordering, setReordering] = useState(false);
  const [draggedId, setDraggedId] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/admin/projects', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setError(data?.error || 'Failed to load projects.');
        return;
      }
      setProjects(data.projects || []);
    } catch {
      setError('Network error while loading projects.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const persistOrder = async (nextList) => {
    setProjects(nextList);
    setReordering(true);
    try {
      const res = await fetch('/api/admin/projects/reorder', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderedIds: nextList.map((p) => p.id),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save order.');
      }
      showToast({
        title: 'Project order updated',
        variant: 'success',
      });
    } catch (err) {
      showToast({
        title: 'Reorder failed',
        description: err?.message || 'Restoring previous order.',
        variant: 'error',
      });
      fetchProjects();
    } finally {
      setReordering(false);
    }
  };

  const handleDropOnRow = (targetId) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      return;
    }

    const fromIndex = projects.findIndex((p) => p.id === draggedId);
    const toIndex = projects.findIndex((p) => p.id === targetId);
    setDraggedId(null);

    if (fromIndex === -1 || toIndex === -1) return;

    const updated = [...projects];
    const [moved] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, moved);
    persistOrder(updated);
  };

  const handleMoveStep = (index, direction) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= projects.length) return;
    const updated = [...projects];
    const [moved] = updated.splice(index, 1);
    updated.splice(nextIdx, 0, moved);
    persistOrder(updated);
  };

  const handleToggleFeatured = async (project) => {
    const nextVal = !project.featured;
    try {
      const res = await fetch(`/api/admin/projects/${project.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featured: nextVal }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to toggle featured status.');
      }
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? data.project : p))
      );
      showToast({
        title: nextVal ? 'Marked as featured' : 'Removed from featured',
        description: project.title,
        variant: 'info',
      });
    } catch (err) {
      showToast({
        title: 'Update failed',
        description: err?.message || 'Unable to update featured status.',
        variant: 'error',
      });
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/projects/${confirmDelete.id}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete project.');
      }
      showToast({
        title: 'Project deleted',
        description: confirmDelete.title,
        variant: 'success',
      });
      setConfirmDelete(null);
      await fetchProjects();
    } catch (err) {
      showToast({
        title: 'Delete failed',
        description: err?.message || 'Unable to delete project.',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.toolbar}>
        <div>
          <p className={styles.subtitle}>
            Drag rows (or use arrows) to control display order on Home and /work.
            {reordering ? ' Saving order...' : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingProject(null);
            setModalOpen(true);
          }}
          className={styles.addBtn}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Add Project</span>
        </button>
      </div>

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchProjects} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      <div className={styles.card}>
        {loading ? (
          <div className={styles.skeletonStack} aria-hidden="true">
            <div className={styles.skeletonRow} />
            <div className={styles.skeletonRow} />
            <div className={styles.skeletonRow} />
          </div>
        ) : projects.length === 0 ? (
          <div className={styles.emptyState}>
            <FolderKanban size={28} className={styles.emptyIcon} aria-hidden="true" />
            <h2 className={styles.emptyTitle}>No projects found</h2>
            <p className={styles.emptySub}>Add your first project to showcase on Home and /work.</p>
            <button
              type="button"
              onClick={() => {
                setEditingProject(null);
                setModalOpen(true);
              }}
              className={styles.addBtn}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add Project</span>
            </button>
          </div>
        ) : (
          <ul className={styles.list}>
            {projects.map((project, idx) => (
              <li
                key={project.id}
                draggable
                onDragStart={() => setDraggedId(project.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnRow(project.id)}
                onDragEnd={() => setDraggedId(null)}
                className={`${styles.row} ${
                  draggedId === project.id ? styles.rowDragging : ''
                }`}
              >
                <div className={styles.leftGroup}>
                  <span className={styles.dragHandle} title="Drag to reorder" aria-hidden="true">
                    <GripVertical size={17} />
                  </span>

                  <div className={styles.thumbBox} data-accent={project.accent}>
                    {project.imageUrl ? (
                      <img
                        src={project.imageUrl}
                        alt=""
                        className={styles.thumbImg}
                      />
                    ) : (
                      <span className={styles.thumbFallback}>
                        {project.title.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className={styles.info}>
                    <div className={styles.titleRow}>
                      <span className={styles.orderNum}>#{idx + 1}</span>
                      <h3 className={styles.projTitle}>{project.title}</h3>
                      {project.featured && (
                        <span className={styles.featuredBadge}>Featured</span>
                      )}
                    </div>

                    <div className={styles.metaRow}>
                      <span className={styles.techText}>
                        {(project.tech || []).slice(0, 4).join(' · ') || 'No tech tags'}
                      </span>

                      <div className={styles.linksPreview}>
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.linkBadge}
                          >
                            <Github size={12} aria-hidden="true" />
                            <span>GitHub</span>
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${styles.linkBadge} ${styles.linkLive}`}
                          >
                            <ExternalLink size={12} aria-hidden="true" />
                            <span>Live</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className={styles.rowActions}>
                  <button
                    type="button"
                    onClick={() => handleMoveStep(idx, -1)}
                    disabled={idx === 0 || reordering}
                    className={styles.iconBtn}
                    title="Move up"
                    aria-label={`Move ${project.title} up`}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveStep(idx, 1)}
                    disabled={idx === projects.length - 1 || reordering}
                    className={styles.iconBtn}
                    title="Move down"
                    aria-label={`Move ${project.title} down`}
                  >
                    <ArrowDown size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(project)}
                    className={`${styles.iconBtn} ${
                      project.featured ? styles.featuredActive : ''
                    }`}
                    title={project.featured ? 'Unfeature' : 'Feature on Home'}
                    aria-label={
                      project.featured
                        ? `Remove ${project.title} from featured`
                        : `Mark ${project.title} as featured`
                    }
                  >
                    <Star size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingProject(project);
                      setModalOpen(true);
                    }}
                    className={styles.iconBtn}
                    title="Edit"
                    aria-label={`Edit ${project.title}`}
                  >
                    <Edit3 size={15} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDelete(project)}
                    className={styles.deleteBtn}
                    title="Delete"
                    aria-label={`Delete ${project.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {modalOpen && (
        <ProjectFormModal
          open={modalOpen}
          initialProject={editingProject}
          onSaved={() => {
            setModalOpen(false);
            setEditingProject(null);
            fetchProjects();
          }}
          onClose={() => {
            setModalOpen(false);
            setEditingProject(null);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete project?"
        message={`"${confirmDelete?.title || ''}" and any uploaded Cloudinary thumbnail will be permanently deleted.`}
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setConfirmDelete(null);
        }}
      />
    </div>
  );
}
