import { Notice } from '@/types';

export const todayNotice: Notice = {
  id: 1,
  message: '오늘 단어는 난이도가 높으니 집중해서 학습하세요! 💪',
  type: 'warning',
  date: new Date().toISOString().split('T')[0],
};

// 수능 D-Day (2026-11-19)
export const SUNEUNG_DATE = '2026-11-19';

// 오늘의 시험 시각 (08:50)
export const TEST_HOUR = 8;
export const TEST_MINUTE = 40;

// 통과 기준 (10/10)
export const PASS_THRESHOLD = 10;
