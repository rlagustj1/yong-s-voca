'use client';

import { useTimer } from '@/hooks/useTimer';

export default function DdayCounter() {
  const { suneungDday, testCountdown, isTestPassed } = useTimer();

  return (
    <div className="space-y-3">
      {/* 수능 D-Day */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 p-5 text-white shadow-lg shadow-blue-500/20">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-8 translate-x-8" />
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/5 rounded-full translate-y-6 -translate-x-6" />
        <div className="relative z-10">
          <p className="text-blue-100 text-sm font-medium mb-1">2026학년도 수능</p>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-tight">D-{suneungDday}</span>
            <span className="text-blue-200 text-sm">일</span>
          </div>
        </div>
      </div>

      {/* 오늘 시험 카운트다운 */}
      <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">오늘 단어 시험</p>
            <p className="text-xs text-gray-400 mt-0.5">오전 8:40 시작</p>
          </div>
          <div className={`
            px-4 py-2 rounded-xl font-mono text-lg font-bold
            ${isTestPassed
              ? 'bg-gray-100 text-gray-400'
              : 'bg-blue-50 text-blue-600'
            }
          `}>
            {testCountdown}
          </div>
        </div>
      </div>
    </div>
  );
}
