import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import styles from './AdminSectionStub.module.scss';

export default function AdminSectionStub({ title, phase, description }) {
  return (
    <section className={styles.card}>
      <span className={styles.badge}>{phase}</span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.desc}>{description}</p>
      <Link href="/admin" className={styles.backBtn}>
        <ArrowLeft size={15} aria-hidden="true" />
        <span>Back to Overview</span>
      </Link>
    </section>
  );
}
