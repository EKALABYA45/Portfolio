import { Suspense } from 'react';
import PostsManager from '@/components/Admin/Posts/PostsManager';

export default function AdminPostsPage() {
  return (
    <Suspense fallback={<div style={{ color: '#9A9AAB' }}>Loading posts...</div>}>
      <PostsManager />
    </Suspense>
  );
}
