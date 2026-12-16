'use client';

import { useGameAdventure } from '../hooks/useGameAdventure';
import { AdventureScene } from './AdventureScene';
import { MapSelection } from './MapSelection';
import { GateSelection } from './GateSelection';
import { GateComplete } from './GateComplete';
import { GatePlay } from './GatePlay';
import { GameHistory } from './GameHistory';
import { CloudBridgeGate } from './cloud-bridge/CloudBridgeGate';
import { GamificationDashboard } from '@/features/gamification/components/GamificationDashboard';
import { useGamification } from '@/features/gamification/hooks/useGamification';
import { useEffect } from 'react';

const secondary =
  'min-h-11 rounded-xl border-2 border-slate-300 bg-white px-4 py-2 text-sm font-extrabold text-slate-900 hover:bg-slate-50';
const primary = 'min-h-11 rounded-xl bg-amber-400 px-5 py-2 text-sm font-extrabold text-amber-950';

export function GameAdventure() {
  const game = useGameAdventure();
  const gamification = useGamification();
  const refreshGamification = gamification.refresh;
  const gate = game.gate;
  useEffect(() => {
    if (game.latestAward) void refreshGamification();
  }, [game.latestAward, refreshGamification]);
  if (game.loading)
    return (
      <p role="status" className="p-4 text-base font-bold text-slate-800 dark:text-white">
        Đang tải hành trình của bạn...
      </p>
    );
  if (game.error)
    return (
      <div role="alert" className="space-y-3 p-4">
        <p className="text-base font-bold text-slate-900 dark:text-white">{game.error}</p>
        <button onClick={() => void game.load()} className={primary}>
          Thử lại
        </button>
      </div>
    );
  if (!game.map)
    return (
      <div className="space-y-6">
        <GamificationDashboard
          summary={gamification.summary}
          loading={gamification.loading}
          error={gamification.error}
          claimingRewardId={gamification.claimingRewardId}
          onRetry={() => void gamification.refresh()}
          onClaimReward={(rewardId) => void gamification.claimReward(rewardId)}
        />
        <MapSelection progress={game.progress} onSelect={game.openMap} />
      </div>
    );
  const map = game.map;
  const completion =
    gate && game.status === 'complete' ? (
      <GateComplete
        gate={gate}
        mistakes={game.mistakes}
        award={game.latestAward}
        onBack={game.backToGates}
        onReplay={() => game.openGate(gate.id - 1)}
      />
    ) : null;

  if (map.id === 'addition' && gate?.id === 1) {
    return (
      <CloudBridgeGate
        gate={gate}
        questionIndex={game.questionIndex}
        solvedQuestions={game.solvedQuestions}
        status={game.status}
        showHint={game.showHint}
        completion={completion}
        onAnswer={game.answer}
        onHint={() => game.setShowHint(!game.showHint)}
        onNext={game.next}
        onSave={() => void game.saveGate()}
        onBack={game.backToGates}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 pb-6">
      <button onClick={game.backToMaps} className={secondary}>
        Quay lại các vùng đất
      </button>
      <header>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
          {map.title}
        </h1>
        <p className="mt-2 text-base font-semibold text-slate-800 dark:text-slate-100">
          {map.description}
        </p>
      </header>
      <AdventureScene mapId={map.id} steps={gate ? game.solvedQuestions : 0} />
      {!gate ? (
        <>
          <GamificationDashboard
            summary={gamification.summary}
            loading={gamification.loading}
            error={gamification.error}
            claimingRewardId={gamification.claimingRewardId}
            onRetry={() => void gamification.refresh()}
            onClaimReward={(rewardId) => void gamification.claimReward(rewardId)}
          />
          <GateSelection
            map={map}
            completed={game.completed}
            difficulty={game.difficulty}
            onDifficulty={game.chooseDifficulty}
            onSelect={game.openGate}
          />
          <GameHistory map={map} history={game.history} />
        </>
      ) : (
        (completion ?? (
          <GatePlay
            map={map}
            gate={gate}
            questionIndex={game.questionIndex}
            status={game.status}
            showHint={game.showHint}
            onAnswer={game.answer}
            onHint={() => game.setShowHint(!game.showHint)}
            onNext={game.next}
            onSave={() => void game.saveGate()}
            onBack={game.backToGates}
          />
        ))
      )}
    </div>
  );
}
