import styles from './RunningOwlLoader.module.css';

/** Loading feedback for page transitions that need to wait for content. */
export function RunningOwlLoader() {
  return (
    <div className={styles.screen} role="status" aria-live="polite">
      <div className={styles.content}>
        <div className={styles.scene} aria-hidden="true">
          <div className={styles.shadow} />
          <div className={styles.runner} />
        </div>
        <p className={styles.title}>Cú Bi đang chuẩn bị nhé!</p>
        <div className={styles.track} aria-hidden="true"><div className={styles.indicator} /></div>
        <p className={styles.message}>Chúng mình sắp bắt đầu rồi.</p>
      </div>
    </div>
  );
}
