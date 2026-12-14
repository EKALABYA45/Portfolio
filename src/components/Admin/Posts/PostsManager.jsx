'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Plus,
  Search,
  Edit3,
  Eye,
  Trash2,
  Pin,
  PinOff,
  Globe,
  FileEdit,
  Image as ImageIcon,
  Play,
  FileText,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useToast } from '../ui/ToastProvider';
import ConfirmDialog from '../ui/ConfirmDialog';
import PostEditor from './PostEditor';
import PostPreviewModal from './PostPreviewModal';
import styles from './PostsManager.module.scss';

export default function PostsManager() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [mode, setMode] = useState(() =>
    searchParams.get('new') === '1' ? 'create' : 'list'
  );
  const [editingPost, setEditingPost] = useState(null);
  const [previewPost, setPreviewPost] = useState(null);

  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  const [selectedIds, setSelectedIds] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(null); // { type: 'single' | 'bulk', post?, ids? }
  const [deleting, setDeleting] = useState(false);

  // Sync ?new=1 when user clicks "New Post" from the topbar while already on /admin/posts
  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingPost(null);
      setMode('create');
    }
  }, [searchParams]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({
        search: search.trim(),
        status: statusFilter,
        type: typeFilter,
        sort: sortBy,
        page: String(page),
        limit: '8',
      });

      const res = await fetch(`/api/admin/posts?${qs.toString()}`, {
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        router.refresh();
        return;
      }
      if (!res.ok) {
        setError(data?.error || 'Failed to load posts.');
        return;
      }

      setPosts(data.posts || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
      setSelectedIds([]);
    } catch {
      setError('Network error while loading posts.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, typeFilter, sortBy, page, router]);

  useEffect(() => {
    if (mode === 'list') {
      fetchPosts();
    }
  }, [mode, fetchPosts]);

  const handleToggleFlag = async (post, field) => {
    const nextVal = !post[field];
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [field]: nextVal }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast({
          title: 'Update failed',
          description: data?.error || 'Unable to update post.',
          variant: 'error',
        });
        return;
      }

      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? data.post : p))
      );

      if (field === 'published') {
        showToast({
          title: nextVal ? 'Post published' : 'Moved to drafts',
          description: post.title,
          variant: 'success',
        });
      } else {
        showToast({
          title: nextVal ? 'Post pinned' : 'Post unpinned',
          description: post.title,
          variant: 'info',
        });
      }
      router.refresh();
    } catch {
      showToast({
        title: 'Network error',
        description: 'Could not update post status.',
        variant: 'error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      if (confirmDelete.type === 'single') {
        const res = await fetch(`/api/admin/posts/${confirmDelete.post.id}`, {
          method: 'DELETE',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || 'Failed to delete post.');
        }
        showToast({
          title: 'Post deleted',
          description: confirmDelete.post.title,
          variant: 'success',
        });
      } else if (confirmDelete.type === 'bulk') {
        const res = await fetch('/api/admin/posts/bulk-delete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids: confirmDelete.ids }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.error || 'Bulk delete failed.');
        }
        showToast({
          title: 'Selected posts deleted',
          description: `${data.deletedCount || confirmDelete.ids.length} post(s) removed.`,
          variant: 'success',
        });
      }

      setConfirmDelete(null);
      router.refresh();
      await fetchPosts();
    } catch (err) {
      showToast({
        title: 'Delete failed',
        description: err?.message || 'Unable to delete.',
        variant: 'error',
      });
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === posts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(posts.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openCreate = () => {
    setEditingPost(null);
    setMode('create');
  };

  const openEdit = (post) => {
    setEditingPost(post);
    setMode('edit');
  };

  const closeEditor = () => {
    setEditingPost(null);
    setMode('list');
    if (searchParams.get('new')) {
      router.replace('/admin/posts');
    }
  };

  if (mode === 'create' || mode === 'edit') {
    return (
      <PostEditor
        initialPost={editingPost}
        onSaved={() => {
          closeEditor();
          fetchPosts();
        }}
        onCancel={closeEditor}
      />
    );
  }

  return (
    <div className={styles.wrap}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <Search size={16} className={styles.searchIcon} aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search posts by title, body, or tag..."
            className={styles.searchInput}
            aria-label="Search posts"
          />
        </div>

        <div className={styles.filters}>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className={styles.select}
            aria-label="Filter by status"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className={styles.select}
            aria-label="Filter by media type"
          >
            <option value="all">All Media</option>
            <option value="photo">Has Photo</option>
            <option value="video">Has Video</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className={styles.select}
            aria-label="Sort posts"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="pinned">Pinned First</option>
            <option value="title">Title A–Z</option>
          </select>

          <button type="button" onClick={openCreate} className={styles.createBtn}>
            <Plus size={16} aria-hidden="true" />
            <span>New Post</span>
          </button>
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedIds.length > 0 && (
        <div className={styles.bulkBar}>
          <span>{selectedIds.length} selected</span>
          <button
            type="button"
            onClick={() =>
              setConfirmDelete({ type: 'bulk', ids: selectedIds })
            }
            className={styles.bulkDeleteBtn}
          >
            <Trash2 size={14} aria-hidden="true" />
            <span>Delete Selected</span>
          </button>
        </div>
      )}

      {error && (
        <div className={styles.errorBanner} role="alert">
          <span>{error}</span>
          <button type="button" onClick={fetchPosts} className={styles.retryBtn}>
            Retry
          </button>
        </div>
      )}

      {/* List / Table */}
      <div className={styles.card}>
        {loading ? (
          <div className={styles.skeletonStack} aria-hidden="true">
            <div className={styles.skeletonRow} />
            <div className={styles.skeletonRow} />
            <div className={styles.skeletonRow} />
          </div>
        ) : posts.length === 0 ? (
          <div className={styles.emptyState}>
            <FileText size={28} className={styles.emptyIcon} aria-hidden="true" />
            <h2 className={styles.emptyTitle}>No posts found</h2>
            <p className={styles.emptySub}>
              {search || statusFilter !== 'all' || typeFilter !== 'all'
                ? 'Try clearing your search or filters.'
                : 'Create your first post with photos, videos, and tags.'}
            </p>
            <button type="button" onClick={openCreate} className={styles.createBtn}>
              <Plus size={16} aria-hidden="true" />
              <span>Create Post</span>
            </button>
          </div>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th className={styles.checkCol}>
                    <input
                      type="checkbox"
                      checked={selectedIds.length === posts.length && posts.length > 0}
                      onChange={toggleSelectAll}
                      aria-label="Select all posts on page"
                    />
                  </th>
                  <th>Post</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Tags</th>
                  <th>Date</th>
                  <th className={styles.actionsCol}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((post) => (
                  <tr key={post.id}>
                    <td className={styles.checkCol}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(post.id)}
                        onChange={() => toggleSelectOne(post.id)}
                        aria-label={`Select ${post.title}`}
                      />
                    </td>

                    <td>
                      <div className={styles.postCell}>
                        <div className={styles.thumbBox}>
                          {post.thumbnailUrl ? (
                            post.thumbnailType === 'video' ? (
                              <video
                                src={post.thumbnailUrl}
                                muted
                                className={styles.thumbMedia}
                              />
                            ) : (
                              <img
                                src={post.thumbnailUrl}
                                alt=""
                                className={styles.thumbMedia}
                              />
                            )
                          ) : (
                            <FileText size={16} className={styles.thumbFallback} />
                          )}
                        </div>
                        <div className={styles.postInfo}>
                          <div className={styles.titleRow}>
                            <span className={styles.postTitle}>{post.title}</span>
                            {post.pinned && (
                              <span className={styles.pinBadge}>Pinned</span>
                            )}
                          </div>
                          <span className={styles.postSlug}>/{post.slug}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={styles.typeChip}>
                        {post.mediaSummaryType === 'Video' ? (
                          <Play size={12} aria-hidden="true" />
                        ) : (
                          <ImageIcon size={12} aria-hidden="true" />
                        )}
                        <span>{post.mediaSummaryType}</span>
                      </span>
                    </td>

                    <td>
                      <span
                        className={`${styles.statusPill} ${
                          post.published ? styles.statusPublished : styles.statusDraft
                        }`}
                      >
                        {post.published ? 'Published' : 'Draft'}
                      </span>
                    </td>

                    <td>
                      <div className={styles.tagWrap}>
                        {post.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className={styles.tagMini}>
                            #{tag}
                          </span>
                        ))}
                        {post.tags.length > 3 && (
                          <span className={styles.tagMore}>
                            +{post.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className={styles.dateCell}>
                      {post.createdAt
                        ? new Date(post.createdAt).toLocaleDateString()
                        : '—'}
                    </td>

                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          className={styles.actionBtn}
                          title="Edit"
                          aria-label={`Edit ${post.title}`}
                        >
                          <Edit3 size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setPreviewPost(post)}
                          className={styles.actionBtn}
                          title="Preview"
                          aria-label={`Preview ${post.title}`}
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleFlag(post, 'published')}
                          className={`${styles.actionBtn} ${
                            post.published ? styles.actionTeal : ''
                          }`}
                          title={post.published ? 'Unpublish' : 'Publish'}
                          aria-label={
                            post.published
                              ? `Unpublish ${post.title}`
                              : `Publish ${post.title}`
                          }
                        >
                          {post.published ? <FileEdit size={15} /> : <Globe size={15} />}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleFlag(post, 'pinned')}
                          className={`${styles.actionBtn} ${
                            post.pinned ? styles.actionPurple : ''
                          }`}
                          title={post.pinned ? 'Unpin' : 'Pin'}
                          aria-label={
                            post.pinned ? `Unpin ${post.title}` : `Pin ${post.title}`
                          }
                        >
                          {post.pinned ? <PinOff size={15} /> : <Pin size={15} />}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({ type: 'single', post })
                          }
                          className={styles.deleteBtn}
                          title="Delete"
                          aria-label={`Delete ${post.title}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className={styles.pagination}>
            <span className={styles.pageInfo}>
              Page {page} of {totalPages} ({total} total)
            </span>
            <div className={styles.pageBtns}>
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                className={styles.pageBtn}
                aria-label="Previous page"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                className={styles.pageBtn}
                aria-label="Next page"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={
          confirmDelete?.type === 'bulk'
            ? `Delete ${confirmDelete.ids.length} posts?`
            : 'Delete post?'
        }
        message={
          confirmDelete?.type === 'bulk'
            ? 'Selected posts and their uploaded Cloudinary photos/videos will be permanently deleted.'
            : `"${confirmDelete?.post?.title || ''}" and any uploaded Cloudinary media attached to it will be permanently deleted.`
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!deleting) setConfirmDelete(null);
        }}
      />

      {previewPost && (
        <PostPreviewModal
          post={previewPost}
          onClose={() => setPreviewPost(null)}
        />
      )}
    </div>
  );
}
