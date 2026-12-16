'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ArrowRight,
  CheckCircle,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { AudioButton } from '@/components/shared/AudioButton';
import { sound } from '@/lib/sound';

interface Question {
  title: string;
  question: string;
  illustration: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  explanation: string;
  rewardStars: number;
}

const SAMPLE_QUESTION: Question = {
  title: 'Toán vui đếm thỏ',
  question: 'Bác Thỏ có 3 củ cà rốt trong giỏ. Bé gấu tặng thêm 2 củ nữa. Hỏi bác Thỏ có tất cả mấy củ cà rốt?',
  illustration: '🥕 🥕 🥕  +  🥕 🥕',
  options: [
    { id: 'a', text: '4 củ cà rốt', isCorrect: false },
    { id: 'b', text: '5 củ cà rốt', isCorrect: true },
    { id: 'c', text: '6 củ cà rốt', isCorrect: false },
  ],
  explanation: 'Chính xác! Ta lấy 3 + 2 = 5 củ cà rốt. Bé đếm siêu quá!',
  rewardStars: 10,
};

export const InteractiveQuizDemo: React.FC = () => {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const quizRef = useRef<HTMLDivElement>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSelectOption = useCallback((optionId: string) => {
    if (isSubmitted) return;
    sound.playPop();
    setSelectedOption(optionId);
  }, [isSubmitted]);

  const handleCheckAnswer = useCallback(() => {
    if (!selectedOption) return;
    setIsSubmitted(true);

    const chosen = SAMPLE_QUESTION.options.find((option) => option.id === selectedOption);
    if (chosen?.isCorrect) {
      sound.playSuccess();
      try {
        confetti({
          disableForReducedMotion: true,
          particleCount: 80,
          spread: 70,
          origin: { y: 0.65 },
          colors: ['#B8DDF2', '#22C55E', '#38BDF8', '#AB47BC', '#FF5252'],
        });
      } catch {
        // Canvas effects are optional; success feedback remains available without them.
      }
    }
  }, [selectedOption]);

  const handleReset = useCallback(() => {
    sound.playPop();
    setSelectedOption(null);
    setIsSubmitted(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable ||
        (target?.closest('a, button') && (!quizRef.current?.contains(target) || e.key === 'Enter'))
      ) {
        return;
      }

      if (isSubmitted) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleReset();
        }
        return;
      }

      const key = e.key.toLowerCase();
      let targetId = '';
      if (key === 'a' || key === 'â' || key === 'ă' || key === '1') targetId = 'a';
      else if (key === 'b' || key === '2') targetId = 'b';
      else if (key === 'c' || key === '3') targetId = 'c';

      if (targetId) {
        const exists = SAMPLE_QUESTION.options.some((o) => o.id === targetId);
        if (exists) {
          e.preventDefault();
          handleSelectOption(targetId);
        }
        return;
      }

      if (e.key === 'Enter' && selectedOption) {
        e.preventDefault();
        handleCheckAnswer();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleCheckAnswer, handleReset, handleSelectOption, isSubmitted, selectedOption]);

  const selectedAnswer = SAMPLE_QUESTION.options.find((option) => option.id === selectedOption);
  const isCorrect = selectedAnswer?.isCorrect;

  return (
    <section id="hoc-thu" className="scroll-mt-24 bg-kid-cream py-16 md:py-24">
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
          <h2 className="font-display text-2xl font-black tracking-tight text-slate-800 sm:text-3xl md:text-4xl">
            Thử sức với một bài Toán
          </h2>
          <p className="text-sm font-bold text-slate-700 sm:text-base">
            Không cần tài khoản, bé có thể bấm loa nghe đề bài và giải thử ngay một câu đố dưới đây.
          </p>
        </div>

        <div ref={quizRef} className="mx-auto max-w-3xl kid-surface p-4 sm:p-8">
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <h3 className="font-display text-base font-black text-slate-800 sm:text-lg">
                {SAMPLE_QUESTION.title}
              </h3>
              <AudioButton textToRead={SAMPLE_QUESTION.question} />
            </div>

            <div className="rounded-2xl bg-amber-50 px-4 py-5 text-center">
              <div className="select-none text-2xl tracking-widest sm:text-3xl">
                {SAMPLE_QUESTION.illustration}
              </div>
            </div>

            <p className="text-sm font-bold leading-relaxed text-slate-800 sm:text-base">
              {SAMPLE_QUESTION.question}
            </p>

            <div className="grid grid-cols-1 gap-3">
              {SAMPLE_QUESTION.options.map((option) => {
                const isSelected = selectedOption === option.id;
                let optionStyle =
                  'border-slate-200 bg-white text-slate-800 hover:border-amber-400 hover:bg-amber-50/50';

                if (isSelected && !isSubmitted) {
                  optionStyle = 'border-amber-500 bg-amber-50 text-amber-950';
                } else if (isSubmitted && option.isCorrect) {
                  optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-950';
                } else if (isSubmitted && isSelected) {
                  optionStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => handleSelectOption(option.id)}
                    aria-pressed={isSelected}
                    className={`flex min-h-14 items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-bold transition-colors disabled:cursor-default ${optionStyle}`}
                  >
                    <span>{option.text}</span>
                    {isSubmitted && option.isCorrect && (
                      <CheckCircle className="ml-2 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {isSubmitted && (
                <m.div
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18 }}
                  className={`flex items-start gap-3 rounded-xl border-l-4 p-4 ${
                    isCorrect
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                      : 'border-amber-400 bg-amber-50 text-amber-950'
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
                  )}
                  <div className="space-y-1 text-sm font-bold">
                    <p className="font-black">
                      {isCorrect
                        ? `Tuyệt vời! Bé trả lời đúng và nhận ${SAMPLE_QUESTION.rewardStars} sao.`
                        : 'Chưa chuẩn xác rồi, nhưng không sao!'}
                    </p>
                    <p className="font-semibold text-slate-700">{SAMPLE_QUESTION.explanation}</p>
                  </div>
                </m.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!isSubmitted ? (
                <button
                  type="button"
                  disabled={!selectedOption}
                  onClick={handleCheckAnswer}
                  className="kid-button-primary w-full sm:w-auto"
                >
                  Kiểm tra đáp án
                </button>
              ) : (
                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="kid-button-secondary"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Làm lại
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      router.push('/assessment');
                    }}
                    className="kid-button-primary"
                  >
                    Làm khảo sát đầy đủ
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
