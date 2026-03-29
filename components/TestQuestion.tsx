'use client';

import { useState, useRef, useEffect } from 'react';
import { Word, TestResult } from '@/types';
import { PASS_THRESHOLD } from '@/data/words';

interface TestQuestionProps {
  words: Word[];
  onComplete: (results: TestResult[]) => void;
}

export default function TestQuestion({ words, onComplete }: TestQuestionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [results, setResults] = useState<TestResult[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentIndex]);

  const currentWord = words[currentIndex];

  const checkAnswer = () => {
    if (!answer.trim()) return;

    const normalizedAnswer = answer.trim().replace(/\s+/g, ' ');
    const normalizedKorean = currentWord.korean.replace(/\s+/g, ' ');

    // 여러 뜻 중 하나라도 포함하면 정답 처리
    const meanings = normalizedKorean.split(/[;,]/).map((m) => m.trim());
    const correct = meanings.some(
      (m) => normalizedAnswer.includes(m) || m.includes(normalizedAnswer)
    );

    setIsCorrect(correct);
    setShowFeedback(true);

    const result: TestResult = {
      word: currentWord,
      userAnswer: answer.trim(),
      isCorrect: correct,
    };

    const newResults = [...results, result];
    setResults(newResults);

    setTimeout(() => {
      setShowFeedback(false);
      setAnswer('');

      if (currentIndex < words.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        onComplete(newResults);
      }
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      checkAnswer();
    }
  };

  const progress = ((currentIndex) / words.length) * 100;

  return (
    <div className="flex flex-col gap-6">
      {/* Progress */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-gray-900">
            문제 {currentIndex + 1} / {words.length}
          </span>
          <span className="text-xs font-medium text-gray-400">
            {results.filter((r) => r.isCorrect).length}개 정답
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className={`
        rounded-3xl p-8 text-center transition-all duration-300
        ${showFeedback
          ? isCorrect
            ? 'bg-emerald-50 border-2 border-emerald-200'
            : 'bg-red-50 border-2 border-red-200'
          : 'bg-white border border-gray-100 shadow-lg shadow-gray-100/50'
        }
      `}>
        <p className="text-sm text-gray-400 font-medium mb-4">다음 단어의 뜻을 쓰세요</p>
        <p className="text-3xl font-extrabold text-gray-900 mb-2">{currentWord.english}</p>

        {showFeedback && (
          <div className={`mt-4 text-sm font-semibold ${isCorrect ? 'text-emerald-600' : 'text-red-500'}`}>
            {isCorrect ? '✅ 정답!' : `❌ 오답 — 정답: ${currentWord.korean}`}
          </div>
        )}
      </div>

      {/* Input Area */}
      {!showFeedback && (
        <div className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="뜻을 입력하세요"
            className="flex-1 h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 
              text-gray-900 text-sm font-medium placeholder:text-gray-300
              focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400
              transition-all duration-200"
          />
          <button
            onClick={checkAnswer}
            disabled={!answer.trim()}
            className={`
              h-12 px-6 rounded-xl text-sm font-bold transition-all duration-200 active:scale-95
              ${answer.trim()
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30'
                : 'bg-gray-100 text-gray-300 cursor-not-allowed'
              }
            `}
          >
            확인
          </button>
        </div>
      )}
    </div>
  );
}
