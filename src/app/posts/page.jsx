import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';
import PublicAtmosphere from '@/components/common/PublicAtmosphere';
import PostsDirectory from '@/components/Posts/PostsDirectory';
import { portfolioData } from '@/data/portfolio';
import { getPublicPosts } from '@/lib/postsRepository';
import { getPublicSiteSettings } from '@/lib/settingsRepository';
import styles from './page.module.scss';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: `Posts & Updates — ${portfolioData.personal.name}`,
  description:
    'Photo and video posts covering hackathons, serverless AWS backends, and full-stack builds.',
};

export default async function PostsPage() {
  const [{ posts, error }, { settings }] = await Promise.all([
    getPublicPosts({ limit: 100 }),
    getPublicSiteSettings(),
  ]);

  return (
    <>
      <Navbar />
      <PublicAtmosphere />
      <main id="main-content" className={styles.page}>
        <div className="container">
          <Link href="/" className={styles.backLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <header className={styles.header}>
            <span className={styles.eyebrow}>Journal &amp; Media</span>
            <h1 className={styles.title}>All Posts</h1>
            <p className={styles.subtitle}>
              Filter photo and video updates by tag to explore technical notes and project milestones.
            </p>
            {error && (
              <p className={styles.dbNotice} role="status">
                {error}
              </p>
            )}
          </header>

          <PostsDirectory posts={posts} />
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
