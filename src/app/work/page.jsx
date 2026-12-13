import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar/Navbar';
import Footer from '@/components/Footer/Footer';
import ProjectCard from '@/components/Projects/ProjectCard';
import { portfolioData } from '@/data/portfolio';
import styles from './page.module.scss';

export const metadata = {
  title: `Work & Projects — ${portfolioData.personal.name}`,
  description:
    'Complete archive of featured full-stack platforms, academic portals, and web projects built by Ekalabya Meher.',
};

export default function WorkPage() {
  const allProjects = [
    ...portfolioData.featuredProjects,
    ...portfolioData.moreProjects,
  ];

  return (
    <>
      <Navbar />
      <main id="main-content" className={styles.page}>
        <div className="container">
          <Link href="/" className={styles.backLink}>
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>

          <header className={styles.header}>
            <span className={styles.eyebrow}>All Projects</span>
            <h1 className={styles.title}>Selected Work &amp; Builds</h1>
            <p className={styles.subtitle}>
              Full-stack applications, department portals, business websites, and interactive frontend utilities.
            </p>
          </header>

          <div className={styles.grid}>
            {allProjects.map((project, idx) => (
              <ProjectCard
                key={project.id || project.slug}
                project={project}
                indexLabel={
                  project.featured
                    ? `0${idx + 1} / Featured`
                    : `0${idx + 1} / Project`
                }
              />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
