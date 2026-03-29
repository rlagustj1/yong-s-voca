'use client';

import { useState, useEffect } from 'react';
import DdayCounter from '@/components/DdayCounter';
import NoticeBanner from '@/components/NoticeBanner';
import { todayNotice as localNotice } from '@/data/words';
import { todayWords as localWords } from '@/data/todayWords';
import { useAuth } from '@/contexts/AuthContext';
import { getWordsByDate, getNoticeByDate, FirestoreNotice } from '@/lib/firestore';
import { Word } from '@/types';
import Link from 'next/link';

export default function HomePage() {
  const { user, logout, useFirebase } = useAuth();
  const [words, setWords] = useState<Word[]>([]);
  const [notice, setNotice] = useState<FirestoreNotice | { message: string; type: string }>(localNotice);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!useFirebase) {
        setWords(localWords);
        setNotice(localNotice);
        setLoading(false);
        return;
      }

      try {
        const today = new Date().toISOString().split('T')[0];
        const [dbWords, dbNotice] = await Promise.all([
          getWordsByDate(today),
          getNoticeByDate(today)
        ]);

        setWords(dbWords.length > 0 ? dbWords : localWords);
        if (dbNotice) setNotice(dbNotice);
      } catch (error) {
        console.error('Failed to fetch home data:', error);
        setWords(localWords);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [useFirebase]);

  return (
    <div className="px-5 pt-12 pb-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Yong&apos;s-Voca
          </h1>
          <p className="text-sm text-gray-400 font-medium mt-1">
            {user?.name}님, 오늘도 화이팅! 🔥
          </p>
        </div>
        <button
          onClick={logout}
          className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-400 bg-gray-100 
            active:scale-95 transition-all duration-200"
        >
          로그아웃
        </button>
      </div>

      {/* D-Day Counter */}
      <DdayCounter />

      {/* Push Notification Toggle */}
      <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-sm font-bold text-gray-900">알림 설정</p>
          <p className="text-xs text-gray-400 mt-0.5">시험 시작 알림 받기</p>
        </div>
        <button
          onClick={() => {
            if ('Notification' in window) {
              Notification.requestPermission().then((permission) => {
                if (permission === 'granted') {
                  new Notification("알림 설정 완료!", {
                    body: "이제 정해진 시간에 알림을 보내드릴게요.",
                    icon: "/icon-192x192.png"
                  });
                }
              });
            }
          }}
          className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 text-xs font-bold active:scale-95 transition-all"
        >
          알림 켜기
        </button>
      </div>

      {/* Notice Banner */}
      <NoticeBanner notice={notice as any} />

      {/* Today's Study Status */}
      <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-900">오늘의 학습</h2>
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
            {loading ? '...' : words.length}단어
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link
            href="/study"
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 
              border border-blue-100/50 active:scale-[0.97] transition-all duration-200"
          >
            <span className="text-2xl">📖</span>
            <span className="text-sm font-bold text-blue-700">학습하기</span>
            <span className="text-xs text-blue-400">플래시카드</span>
          </Link>

          <Link
            href="/test"
            className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 
              border border-emerald-100/50 active:scale-[0.97] transition-all duration-200"
          >
            <span className="text-2xl">✏️</span>
            <span className="text-sm font-bold text-emerald-700">테스트</span>
            <span className="text-xs text-emerald-400">시험 보기</span>
          </Link>
        </div>
      </div>

      {/* Word Preview */}
      <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
        <h2 className="text-base font-bold text-gray-900 mb-3">오늘의 단어 미리보기</h2>
        <div className="space-y-2">
          {loading ? (
            <div className="py-10 flex justify-center"><div className="w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" /></div>
          ) : (
            words.slice(0, 5).map((word, i) => (
              <div
                key={word.id}
                className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 flex items-center justify-center text-xs font-bold text-blue-600 bg-blue-50 rounded-lg">
                    {i + 1}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{word.english}</span>
                </div>
                <span className="text-xs text-gray-400 font-medium">터치하여 확인</span>
              </div>
            ))
          )}
        </div>
        <Link
          href="/study"
          className="block text-center text-sm font-semibold text-blue-600 mt-4 py-2 rounded-xl bg-blue-50/50 active:bg-blue-100 transition-colors"
        >
          전체 단어 학습하기 →
        </Link>
      </div>
    </div>
  );
}
