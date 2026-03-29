'use client';

import { useState, useEffect } from 'react';
import CardDeck from '@/components/CardDeck';
import { todayWords as localWords } from '@/data/todayWords';
import { getWordsByDate } from '@/lib/firestore';
import { Word } from '@/types';
import { useAuth } from '@/contexts/AuthContext';

export default function StudyPage() {
  const { useFirebase } = useAuth();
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
        // DB에 단어가 없으면 로컬 데이터로 대체 (안정성)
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
          📖 학습
        </h1>
        <p className="text-sm text-gray-400 font-medium mt-1">
          카드를 터치하면 뜻이 나타나요
        </p>
      </div>

      {/* Card Deck */}
      <CardDeck words={words} />

      {/* Tip */}
      <div className="mt-8 rounded-xl bg-gray-50 p-4 text-center">
        <p className="text-xs text-gray-400">
          💡 <span className="font-semibold">TIP</span> — 좌우 스와이프로 카드를 넘길 수 있어요
        </p>
      </div>
    </div>
  );
}
