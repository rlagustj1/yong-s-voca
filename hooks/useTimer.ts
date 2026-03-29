'use client';

import { useState, useEffect } from 'react';
import { SUNEUNG_DATE, TEST_HOUR, TEST_MINUTE } from '@/data/words';
import { getSuneungDate } from '@/lib/firestore';
import { useAuth } from '@/contexts/AuthContext';

interface TimerState {
  suneungDday: number;
  testCountdown: string;
  isTestPassed: boolean;
}

export function useTimer(): TimerState {
  const { useFirebase } = useAuth();
  const [suneungDate, setSuneungDate] = useState(SUNEUNG_DATE);
  const [state, setState] = useState<TimerState>({
    suneungDday: 0,
    testCountdown: '00:00:00',
    isTestPassed: false,
  });

  // Fetch Suneung date from Firestore if enabled
  useEffect(() => {
    if (useFirebase) {
      getSuneungDate().then(date => {
        if (date) setSuneungDate(date);
      });
    }
  }, [useFirebase]);

  useEffect(() => {
    function calculate() {
      const now = new Date();

      // 수능 D-Day (사용자 설정 날짜 기준)
      const suneung = new Date(suneungDate + 'T00:00:00');
      const diffMs = suneung.getTime() - now.getTime();
      const suneungDday = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

      // 오늘 시험 시각까지 남은 시간
      const testTime = new Date(now);
      testTime.setHours(TEST_HOUR, TEST_MINUTE, 0, 0);

      const testDiff = testTime.getTime() - now.getTime();

      if (now.getHours() > TEST_HOUR || (now.getHours() === TEST_HOUR && now.getMinutes() >= TEST_MINUTE)) {
        setState({
          suneungDday,
          testCountdown: '시험 시간 경과',
          isTestPassed: true,
        });
        return;
      }

      const totalSeconds = Math.floor(testDiff / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      setState({
        suneungDday,
        testCountdown: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`,
        isTestPassed: false,
      });
    }

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [suneungDate]);

  return state;
}
