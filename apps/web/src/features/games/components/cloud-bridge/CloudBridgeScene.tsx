import Image from 'next/image';
import type { ReactNode } from 'react';
import styles from './CloudBridge.module.css';

interface CloudBridgeSceneProps {
  builtPlanks: number;
  totalPlanks: number;
  children?: ReactNode;
}

const artPath = '/assets/games/cloud-bridge';

export function CloudBridgeScene({ builtPlanks, totalPlanks, children }: CloudBridgeSceneProps) {
  const reachedIsland = builtPlanks === totalPlanks;
  const owlPosition = reachedIsland
    ? 88
    : builtPlanks === 0
      ? 13
      : 27 + (52 * (builtPlanks - 0.5)) / totalPlanks;

  return (
    <div className={styles.stage}>
      <div className={styles.scenery} aria-hidden="true">
        <Image src={`${artPath}/island.webp`} alt="" fill unoptimized />
        <div className={styles.deck} style={{ gridTemplateColumns: `repeat(${totalPlanks}, 1fr)` }}>
          {Array.from({ length: totalPlanks }, (_, index) => (
            <div key={index} className={styles.slot} data-next={index === builtPlanks}>
              {index < builtPlanks && <span className={styles.board} />}
            </div>
          ))}
        </div>
        <div
          className={styles.owlTrack}
          data-moving={builtPlanks > 0}
          style={{ transform: `translateX(${owlPosition}%)` }}
        >
          <div className={styles.owlShadow} />
          <div key={builtPlanks} className={styles.owl} data-stepping={builtPlanks > 0}>
            <Image src={`${artPath}/cu-bi.webp`} alt="" width={360} height={329} unoptimized />
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
