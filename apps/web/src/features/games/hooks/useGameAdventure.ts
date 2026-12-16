'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  GameAttempt,
  GameDifficulty,
  GameMap,
  GameProgress,
  GamificationAward,
  getGameGate,
} from '@kid-elearning/types';
import { completeGameGate, getGameHistory, getGameProgress } from '@/lib/api';
import { useAppStore } from '@/stores/useAppStore';
import type { GameGateStatus } from '../types';

export function useGameAdventure() {
  const [progress, setProgress] = useState<GameProgress[]>([]);
  const [history, setHistory] = useState<GameAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [map, setMap] = useState<GameMap | null>(null);
  const [gateIndex, setGateIndex] = useState<number | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [status, setStatus] = useState<GameGateStatus>('waiting');
  const [showHint, setShowHint] = useState(false);
  const [mistakes, setMistakes] = useState<number[]>([]);
  const [attemptId, setAttemptId] = useState('');
  const [difficulty, setDifficulty] = useState<GameDifficulty>('BASIC');
  const [chosenDifficulty, setChosenDifficulty] = useState(false);
  const [latestAward, setLatestAward] = useState<GamificationAward | null>(null);
  const assessmentLevel = useAppStore((state) => state.currentSubmission?.proficiencyLevel);
  useEffect(() => {
    if (assessmentLevel && !chosenDifficulty && gateIndex === null) setDifficulty(assessmentLevel);
  }, [assessmentLevel, chosenDifficulty, gateIndex]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [savedProgress, savedHistory] = await Promise.all([
        getGameProgress(),
        getGameHistory(),
      ]);
      setProgress(savedProgress);
      setHistory(savedHistory);
    } catch {
      setError('Chưa tải được tiến độ. Bạn hãy thử lại nhé.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);
  const completed = map
    ? (progress.find((entry) => entry.mapId === map.id)?.completedGate ?? 0)
    : 0;
  const gate =
    map && gateIndex !== null ? getGameGate(map.id, gateIndex + 1, difficulty) : undefined;
  function chooseDifficulty(next: GameDifficulty) {
    setDifficulty(next);
    setChosenDifficulty(true);
  }
  function openMap(next: GameMap) {
    setMap(next);
    setGateIndex(null);
  }
  function openGate(index: number) {
    if (!map || index > completed || !map.gates[index]) return;
    setGateIndex(index);
    setQuestionIndex(0);
    setAnswers([]);
    setMistakes([]);
    setLatestAward(null);
    setAttemptId(crypto.randomUUID());
    setStatus('waiting');
    setShowHint(false);
  }
  function answer(value: string) {
    if (!map || gateIndex === null || (status !== 'waiting' && status !== 'wrong')) return;
    const question = gate!.questions[questionIndex];
    if (value !== question.answer) {
      setStatus('wrong');
      setMistakes((old) => (old.includes(questionIndex) ? old : [...old, questionIndex]));
      return;
    }
    setAnswers((old) => [...old.slice(0, questionIndex), value]);
    setStatus('correct');
  }
  async function saveGate() {
    if (!map || gateIndex === null) return;
    setStatus('saving');
    try {
      const result = await completeGameGate(
        map.id,
        gateIndex + 1,
        answers,
        difficulty,
        mistakes,
        attemptId,
      );
      setProgress((old) => [...old.filter((entry) => entry.mapId !== map.id), result.progress]);
      setHistory((old) => [
        {
          id: attemptId,
          mapId: map.id,
          gateId: gateIndex + 1,
          difficulty,
          missedIndexes: mistakes,
          completedAt: new Date().toISOString(),
        },
        ...old.filter((entry) => entry.id !== attemptId),
      ]);
      setLatestAward(result.award);
      setStatus('complete');
    } catch {
      setStatus('save-error');
    }
  }
  function next() {
    if (!map || gateIndex === null || status !== 'correct') return;
    if (questionIndex + 1 < gate!.questions.length) {
      setQuestionIndex((index) => index + 1);
      setStatus('waiting');
      setShowHint(false);
    } else void saveGate();
  }
  return {
    progress,
    history,
    loading,
    error,
    load,
    map,
    gate,
    gateIndex,
    questionIndex,
    solvedQuestions: answers.length,
    status,
    showHint,
    setShowHint,
    mistakes,
    latestAward,
    completed,
    difficulty,
    chooseDifficulty,
    openMap,
    openGate,
    answer,
    next,
    saveGate,
    backToMaps: () => {
      setMap(null);
      setGateIndex(null);
    },
    backToGates: () => {
      setGateIndex(null);
      setStatus('waiting');
    },
  };
}
