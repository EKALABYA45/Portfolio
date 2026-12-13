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
import styles from './page.module.scss';

export default function HomePage() {
  const imagesDir = path.join(process.cwd(), 'public', 'images');
  const hasHeroPhoto = fs.existsSync(path.join(imagesDir, 'hero.png'));
  const hasAboutPhoto = fs.existsSync(path.join(imagesDir, 'about.jpg'));

  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.main}>
        <Hero hasHeroPhoto={hasHeroPhoto} />
        <About hasAboutPhoto={hasAboutPhoto} />
        <Skills />
        <Projects />
        <LatestPosts />
        <Timeline />
        <Achievements />
        <HireMe />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
