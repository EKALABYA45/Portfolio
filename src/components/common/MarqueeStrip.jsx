import styles from './MarqueeStrip.module.scss';

const DEFAULT_ITEMS = [
  'NEXT.JS',
  'PYTHON & AWS',
  'AGENTIC AI',
  'REST APIS',
  'MONGODB & POSTGRES',
  'THREE.JS & GLSL',
  'FULL-STACK SYSTEMS',
];

export default function MarqueeStrip({
  items = DEFAULT_ITEMS,
  tilt = 'left',
  accent = 'teal',
}) {
  const repeated = [...items, ...items];

  return (
    <div
      className={`${styles.stripWrap} ${tilt === 'right' ? styles.tiltRight : styles.tiltLeft}`}
      data-accent={accent}
      aria-hidden="true"
    >
      <div className={styles.track}>
        {repeated.map((label, idx) => (
          <span key={`${label}-${idx}`} className={styles.item}>
            <span>{label}</span>
            <span className={styles.dot} />
          </span>
        ))}
      </div>
    </div>
  );
}
