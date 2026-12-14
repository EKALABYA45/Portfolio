import fs from 'node:fs';
import path from 'node:path';
import Navbar from '@/components/Navbar/Navbar';
import Hero from '@/components/Hero/Hero';
import About from '@/components/About/About';
import Skills from '@/components/Skills/Skills';
import Projects from '@/components/Projects/Projects';
import LatestPosts from '@/components/Posts/LatestPosts';
import Timeline from '@/components/Timeline/Timeline';
import Achievements from '@/components/Achievements/Achievements';
import HireMe from '@/components/HireMe/HireMe';
import Contact from '@/components/Contact/Contact';
import Footer from '@/components/Footer/Footer';
import { getPublicProjects } from '@/lib/projectsRepository';
import { getPublicPosts } from '@/lib/postsRepository';
import styles from './page.module.scss';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const imagesDir = path.join(process.cwd(), 'public', 'images');
  const hasHeroPhoto = fs.existsSync(path.join(imagesDir, 'hero.png'));
  const hasAboutPhoto = fs.existsSync(path.join(imagesDir, 'about.jpg'));

  const [{ featuredProjects, totalCount }, { posts, error: postsError }] =
    await Promise.all([
      getPublicProjects(),
      getPublicPosts({ limit: 8 }),
    ]);

  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.main}>
        <Hero hasHeroPhoto={hasHeroPhoto} />
        <About hasAboutPhoto={hasAboutPhoto} />
        <Skills />
        <Projects projects={featuredProjects} totalCount={totalCount} />
        <LatestPosts posts={posts} error={postsError} />
        <Timeline />
        <Achievements />
        <HireMe />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
