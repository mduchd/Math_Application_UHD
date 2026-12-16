import { useState } from 'react';
import type { GameQuestion } from '@kid-elearning/types';
import styles from './CloudBridge.module.css';

interface CloudBridgeChoicesProps {
  question: GameQuestion;
  wrong: boolean;
  solved: boolean;
  onAnswer: (answer: string) => void;
}

export function CloudBridgeChoices({ question, wrong, solved, onAnswer }: CloudBridgeChoicesProps) {
  const [selected, setSelected] = useState<string>();

  return (
    <div
      className={styles.tray}
      role="group"
      aria-label="Chọn miếng ván có kết quả đúng"
      data-solved={solved}
    >
      {question.options.map((option) => (
        <button
          key={option}
          type="button"
          className={styles.choice}
          data-wrong={wrong && selected === option}
          data-placed={solved && option === question.answer}
          disabled={solved}
          onClick={() => {
            setSelected(option);
            onAnswer(option);
          }}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
