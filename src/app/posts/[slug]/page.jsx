import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Play } from 'lucide-react';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';
import { portfolioData } from '@/data/portfolio';
import styles from './page.module.scss';

export function generateStaticParams() {
  return portfolioData.posts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = portfolioData.posts.find((p) => p.slug === slug);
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
  const post = portfolioData.posts.find(
    (p) => p.slug === slug && p.published !== false
  );

  if (!post) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.page}>
        <article className="container">
          <div className={styles.inner}>
            <Link href="/posts" className={styles.backLink}>
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to All Posts</span>
            </Link>

            <header className={styles.header}>
              <div className={styles.meta}>
                {post.createdAt && (
                  <span className={styles.date}>
                    <Calendar size={14} aria-hidden="true" />
                    <span>{post.createdAt}</span>
                  </span>
                )}
              </div>

              <h1 className={styles.title}>{post.title}</h1>
              <p className={styles.excerpt}>{post.excerpt}</p>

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

            {Array.isArray(post.media) && post.media.length > 0 && (
              <div className={styles.mediaStack}>
                {post.media.map((item, idx) => (
                  <figure key={`${item.url || item.poster}-${idx}`} className={styles.mediaCard}>
                    {item.type === 'video' ? (
                      item.url ? (
                        <video
                          controls
                          poster={item.poster}
                          className={styles.videoPlayer}
                        >
                          <source src={item.url} />
                        </video>
                      ) : (
                        <div className={styles.videoSampleBox}>
                          {item.poster && (
                            <img
                              src={item.poster}
                              alt={item.caption || post.title}
                              className={styles.mediaImg}
                            />
                          )}
                          <div className={styles.videoOverlay}>
                            <span className={styles.playPill}>
                              <Play size={16} aria-hidden="true" />
                              <span>Sample Video Post Preview</span>
                            </span>
                          </div>
                        </div>
                      )
                    ) : (
                      <img
                        src={item.url}
                        alt={item.caption || post.title}
                        className={styles.mediaImg}
                      />
                    )}
                    {item.caption && (
                      <figcaption className={styles.caption}>{item.caption}</figcaption>
                    )}
                  </figure>
                ))}
              </div>
            )}

            <div className={styles.bodyContent}>
              {Array.isArray(post.body) ? (
                post.body.map((paragraph, i) => <p key={i}>{paragraph}</p>)
              ) : (
                <p>{post.body}</p>
              )}
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
