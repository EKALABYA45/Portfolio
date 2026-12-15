'use client';

import { ExternalLink, Github } from 'lucide-react';
import styles from './ProjectCard.module.scss';

export default function ProjectCard({ project, indexLabel }) {
  const hasGithub = Boolean(project.githubUrl);
  const hasLive = Boolean(project.liveUrl);
  const hasImage = Boolean(project.imageUrl);
  const accent = project.accent === 'purple' ? 'purple' : 'teal';

  const handleCardMove = (e) => {
    if (window.innerWidth < 1024) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * 8;
    const rotateX = (0.5 - py) * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-3px)`;
    card.style.setProperty('--px', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--py', `${(py * 100).toFixed(1)}%`);
  };

  const handleCardLeave = (e) => {
    e.currentTarget.style.transform =
      'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <article
      className={styles.card}
      data-accent={accent}
      onMouseMove={handleCardMove}
      onMouseLeave={handleCardLeave}
      data-cursor="interactive"
    >
      <div className={styles.cardGlow} aria-hidden="true" />
      <div className={styles.halftoneOverlay} aria-hidden="true" />
      <span className={styles.thwipBurst} aria-hidden="true">
        THWIP!
      </span>

      <div className={styles.mediaArea} data-accent={accent}>
        {hasImage ? (
          <img
            src={project.imageUrl}
            alt={project.title}
            className={styles.thumbImg}
            loading="lazy"
            draggable={false}
          />
        ) : (
          <div className={styles.gradientThumb} data-accent={accent}>
            <div className={styles.thumbGrid} aria-hidden="true" />
            <span className={styles.thumbTitle}>{project.title}</span>
          </div>
        )}
      </div>

      <div className={styles.cardBody}>
        {indexLabel && <span className={styles.indexLabel}>{indexLabel}</span>}
        <h3 className={styles.title}>{project.title}</h3>
        <p className={styles.description}>{project.description}</p>

        {Array.isArray(project.tech) && project.tech.length > 0 && (
          <ul className={styles.techList} aria-label="Technologies used">
            {project.tech.map((item) => (
              <li key={item} className={styles.techChip}>
                {item}
              </li>
            ))}
          </ul>
        )}

        {(hasGithub || hasLive) && (
          <div className={styles.linkRow}>
            {hasGithub && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.btn}
              >
                <Github size={15} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.btn} ${styles.btnPrimary}`}
              >
                <span>Live</span>
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
