export interface Word {
  id: number;
  english: string;
  korean: string;
  example: string;
}

export interface TestResult {
  word: Word;
  userAnswer: string;
  isCorrect: boolean;
}

export interface Notice {
  id: number;
  message: string;
  type: 'info' | 'warning' | 'success';
  date: string;
}
