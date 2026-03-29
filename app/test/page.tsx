'use client';

import { useState, useEffect } from 'react';
import { TestResult as TestResultType, Word } from '@/types';
import { PASS_THRESHOLD } from '@/data/words';
import { todayWords as localWords } from '@/data/todayWords';
import { getWordsByDate } from '@/lib/firestore';
import TestQuestion from '@/components/TestQuestion';
import TestResultView from '@/components/TestResult';
import { useAuth } from '@/contexts/AuthContext';

type TestPhase = 'ready' | 'testing' | 'result';

export default function TestPage() {
  const { user, useFirebase, addStudentResult } = useAuth();
  const [phase, setPhase] = useState<TestPhase>('ready');
  const [results, setResults] = useState<TestResultType[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWords() {
      if (!useFirebase) {
        setWords(localWords);
        setLoading(false);
        return;
      }

      try {
        const today = new Date().toISOString().split('T')[0];
        const dbWords = await getWordsByDate(today);
        setWords(dbWords.length > 0 ? dbWords : localWords);
      } catch (error) {
        console.error('Failed to fetch words from DB:', error);
        setWords(localWords);
      } finally {
        setLoading(false);
      }
    }

    fetchWords();
  }, [useFirebase]);

  const handleStart = () => {
    setPhase('testing');
    setResults([]);
  };

  const handleComplete = (testResults: TestResultType[]) => {
    const correctCount = testResults.filter((r) => r.isCorrect).length;
    const passed = correctCount >= PASS_THRESHOLD;

    // Save to AuthContext (and Firestore if enabled)
    addStudentResult({
      studentId: user?.id || 'anonymous',
      studentName: user?.name || '익명',
      date: new Date().toISOString().split('T')[0],
      score: correctCount,
      total: testResults.length,
      passed,
      wrongWords: testResults.filter(r => !r.isCorrect).map(r => r.word.english)
    });

    setResults(testResults);
    setPhase('result');
  };

  const handleRetry = () => {
    setPhase('ready');
    setResults([]);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="px-5 pt-12 pb-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          ✏️ 테스트
        </h1>
        <p className="text-sm text-gray-400 font-medium mt-1">
          {phase === 'ready' && '준비가 되면 시작하세요'}
          {phase === 'testing' && '영단어의 뜻을 입력하세요'}
          {phase === 'result' && '시험 결과를 확인하세요'}
        </p>
      </div>

      {/* Ready State */}
      {phase === 'ready' && (
        <div className="flex flex-col items-center gap-6 mt-12">
          <div className="w-24 h-24 rounded-full bg-blue-50 flex items-center justify-center text-5xl">
            📝
          </div>
          <div className="text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              단어 테스트
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              오늘의 단어 {words.length}개를 테스트합니다<br />
              영단어를 보고 한글 뜻을 입력하세요
            </p>
          </div>

          <div className="w-full max-w-xs space-y-3 mt-4">
            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 text-sm">
              <span className="text-gray-500">문제 수</span>
              <span className="font-bold text-gray-900">{words.length}문제</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 text-sm">
              <span className="text-gray-500">통과 기준</span>
              <span className="font-bold text-blue-600">100% (전문 정답)</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-gray-50 text-sm">
              <span className="text-gray-500">유형</span>
              <span className="font-bold text-gray-900">영 → 한 입력</span>
            </div>
          </div>

          <button
            onClick={handleStart}
            className="w-full max-w-xs h-14 rounded-2xl bg-blue-600 text-white font-bold text-base 
              shadow-lg shadow-blue-500/30 active:scale-[0.97] transition-all duration-200 mt-4"
          >
            시험 시작하기
          </button>
        </div>
      )}

      {/* Testing State */}
      {phase === 'testing' && (
        <TestQuestion words={words} onComplete={handleComplete} />
      )}

      {/* Result State */}
      {phase === 'result' && (
        <TestResultView results={results} onRetry={handleRetry} />
      )}
    </div>
  );
}
