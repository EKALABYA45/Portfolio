import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Pin } from 'lucide-react';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';
import PublicAtmosphere from '@/components/common/PublicAtmosphere';
import PostMediaGallery from '@/components/Posts/PostMediaGallery';
import SharePostButton from '@/components/Posts/SharePostButton';
import { portfolioData } from '@/data/portfolio';
import { getPublicPostBySlug } from '@/lib/postsRepository';
import { getPublicSiteSettings } from '@/lib/settingsRepository';
import styles from './page.module.scss';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { post } = await getPublicPostBySlug(slug);
  if (!post) {
    return { title: 'Post Not Found' };
  }
  return {
    title: `${post.title} — ${portfolioData.personal.name}`,
    description: post.excerpt,
  };
}

export default async function PostDetailPage({ params }) {
  const { slug } = await params;
  const [{ post }, { settings }] = await Promise.all([
    getPublicPostBySlug(slug),
    getPublicSiteSettings(),
  ]);

  if (!post) {
    notFound();
  }

  const formattedDate = post.createdAt
    ? new Date(post.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const paragraphs = Array.isArray(post.body)
    ? post.body
    : String(post.body || '')
        .split(/\n{2,}/)
        .map((p) => p.trim())
        .filter(Boolean);

  return (
    <>
      <Navbar />
      <PublicAtmosphere />
      <main id="main-content" className={styles.page}>
        <article className="container">
          <div className={styles.inner}>
            <Link href="/posts" className={styles.backLink}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to All Posts</span>
            </Link>

            <header className={styles.header}>
              <div className={styles.metaRow}>
                <div className={styles.metaLeft}>
                  {formattedDate && (
                    <span className={styles.date}>
                      <Calendar size={14} aria-hidden="true" />
                      <span>{formattedDate}</span>
                    </span>
                  )}
                  {post.pinned && (
                    <span className={styles.pinBadge}>
                      <Pin size={12} aria-hidden="true" />
                      <span>Pinned</span>
                    </span>
                  )}
                </div>

                <SharePostButton title={post.title} />
              </div>

              <h1 className={styles.title}>{post.title}</h1>
              {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}

              {Array.isArray(post.tags) && post.tags.length > 0 && (
                <ul className={styles.tagList} aria-label="Post tags">
                  {post.tags.map((tag) => (
                    <li key={tag} className={styles.tagChip}>
                      #{tag}
                    </li>
                  ))}
                </ul>
              )}
            </header>

            <PostMediaGallery media={post.media} title={post.title} />

            <div className={styles.bodyContent}>
              {paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </div>
        </article>
      </main>
      <Footer settings={settings} />
    </>
  );
}
