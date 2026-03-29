'use client';

import { TestResult } from '@/types';
import { PASS_THRESHOLD } from '@/data/words';

interface TestResultViewProps {
  results: TestResult[];
  onRetry: () => void;
}

export default function TestResultView({ results, onRetry }: TestResultViewProps) {
  const correctCount = results.filter((r) => r.isCorrect).length;
  const totalCount = results.length;
  const passed = correctCount >= PASS_THRESHOLD;
  const percentage = Math.round((correctCount / totalCount) * 100);
  const wrongResults = results.filter((r) => !r.isCorrect);

  return (
    <div className="flex flex-col gap-6">
      {/* Score Card */}
      <div className={`
        rounded-3xl p-8 text-center
        ${passed
          ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30'
          : 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-red-500/30'
        }
      `}>
        <div className="text-6xl mb-3">{passed ? '🎉' : '😢'}</div>
        <p className="text-lg font-bold mb-1">
          {passed ? '통과!' : '불통과'}
        </p>
        <div className="flex items-baseline justify-center gap-1 mb-2">
          <span className="text-5xl font-extrabold">{correctCount}</span>
          <span className="text-xl font-medium opacity-70">/ {totalCount}</span>
        </div>
        <p className="text-sm opacity-80">정답률 {percentage}%</p>
        <p className="text-xs opacity-60 mt-1">
          통과 기준: {PASS_THRESHOLD}/{totalCount} (100%)
        </p>
      </div>

      {/* Wrong Answers */}
      {wrongResults.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-3">
            ❌ 틀린 단어 ({wrongResults.length}개)
          </h3>
          <div className="space-y-2">
            {wrongResults.map((r, i) => (
              <div
                key={i}
                className="rounded-xl bg-red-50 border border-red-100 p-4"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-gray-900">{r.word.english}</span>
                  <span className="text-xs text-red-400 font-medium">오답</span>
                </div>
                <p className="text-sm text-gray-600">
                  정답: <span className="font-semibold text-gray-900">{r.word.korean}</span>
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  내 답: {r.userAnswer}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Correct Answers */}
      {correctCount > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-3">
            ✅ 맞은 단어 ({correctCount}개)
          </h3>
          <div className="space-y-2">
            {results
              .filter((r) => r.isCorrect)
              .map((r, i) => (
                <div
                  key={i}
                  className="rounded-xl bg-emerald-50 border border-emerald-100 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">{r.word.english}</span>
                    <span className="text-sm text-emerald-600 font-medium">{r.word.korean}</span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Retry Button */}
      <button
        onClick={onRetry}
        className="w-full h-14 rounded-2xl bg-blue-600 text-white font-bold text-base 
          shadow-lg shadow-blue-500/30 active:scale-[0.98] transition-all duration-200"
      >
        {passed ? '다시 풀기' : '재시험 보기'}
      </button>
    </div>
  );
}
