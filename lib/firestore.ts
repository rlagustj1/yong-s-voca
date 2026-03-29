import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Word } from '@/types';

// ========== Words ==========

/**
 * 특정 날짜의 단어 목록 가져오기
 */
export async function getWordsByDate(date: string): Promise<Word[]> {
  const wordsRef = collection(db, 'words');
  const q = query(wordsRef, where('date', '==', date), orderBy('id', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.data().id,
    english: doc.data().english,
    korean: doc.data().korean,
    example: doc.data().example,
  }));
}

/**
 * 단어 추가
 */
export async function addWord(word: Omit<Word, 'id'> & { date: string }): Promise<string> {
  const wordsRef = collection(db, 'words');
  const docRef = await addDoc(wordsRef, {
    ...word,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

/**
 * 단어 일괄 추가 (날짜별)
 */
export async function addWordsBatch(words: Omit<Word, 'id'>[], date: string): Promise<void> {
  const wordsRef = collection(db, 'words');
  for (let i = 0; i < words.length; i++) {
    await addDoc(wordsRef, {
      ...words[i],
      id: i + 1,
      date,
      createdAt: Timestamp.now(),
    });
  }
}

/**
 * 단어 삭제
 */
export async function deleteWord(docId: string): Promise<void> {
  await deleteDoc(doc(db, 'words', docId));
}

// ========== Test Results ==========

export interface FirestoreTestResult {
  studentId: string;
  studentName: string;
  date: string;
  score: number;
  total: number;
  passed: boolean;
  wrongWords: string[];
  submittedAt: Timestamp;
}

/**
 * 시험 결과 저장
 */
export async function saveTestResult(result: Omit<FirestoreTestResult, 'submittedAt'>): Promise<void> {
  const resultId = `${result.studentId}_${result.date}`;
  await setDoc(doc(db, 'testResults', resultId), {
    ...result,
    submittedAt: Timestamp.now(),
  });
}

/**
 * 특정 날짜의 모든 시험 결과 가져오기
 */
export async function getTestResultsByDate(date: string): Promise<FirestoreTestResult[]> {
  const resultsRef = collection(db, 'testResults');
  const q = query(resultsRef, where('date', '==', date));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as FirestoreTestResult);
}

/**
 * 특정 학생의 시험 결과 가져오기
 */
export async function getTestResultsByStudent(studentId: string): Promise<FirestoreTestResult[]> {
  const resultsRef = collection(db, 'testResults');
  const q = query(resultsRef, where('studentId', '==', studentId), orderBy('submittedAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => doc.data() as FirestoreTestResult);
}

// ========== Notices ==========

export interface FirestoreNotice {
  message: string;
  type: 'info' | 'warning' | 'success';
  date: string;
  createdAt: Timestamp;
}

/**
 * 공지사항 저장
 */
export async function saveNotice(notice: Omit<FirestoreNotice, 'createdAt'>): Promise<void> {
  await setDoc(doc(db, 'notices', notice.date), {
    ...notice,
    createdAt: Timestamp.now(),
  });
}

/**
 * 오늘의 공지 가져오기
 */
export async function getNoticeByDate(date: string): Promise<FirestoreNotice | null> {
  const docSnap = await getDoc(doc(db, 'notices', date));
  if (docSnap.exists()) {
    return docSnap.data() as FirestoreNotice;
  }
  return null;
}

// ========== Settings ==========

/**
 * 수능 D-Day 날짜 가져오기
 */
export async function getSuneungDate(): Promise<string | null> {
  const docSnap = await getDoc(doc(db, 'settings', 'suneung'));
  if (docSnap.exists()) {
    return docSnap.data().date as string;
  }
  return null;
}

// ========== Master Book & Range Selection ==========

export interface BookWord {
  index: number;
  english: string;
  korean: string;
}

/**
 * 단어책 전체 저장 (기존 내용 덮어쓰기)
 */
export async function saveMasterBook(words: BookWord[]): Promise<void> {
  const batchSize = 100;
  // Firestore 제한으로 인해 100개씩 끊어서 저장하는 예시 (실제로는 더 클 수 있음)
  await setDoc(doc(db, 'settings', 'masterBook'), {
    total: words.length,
    updatedAt: Timestamp.now(),
    words: words // 소규모 책인 경우 문서 하나에 저장 (1MB 미만 기준)
  });
}

/**
 * 단어책 가져오기
 */
export async function getMasterBook(): Promise<BookWord[]> {
  const docSnap = await getDoc(doc(db, 'settings', 'masterBook'));
  if (docSnap.exists()) {
    return docSnap.data().words as BookWord[];
  }
  return [];
}

/**
 * 특정 범위의 단어를 '오늘의 단어'로 시험 설정
 */
export async function setActiveRange(startIdx: number, endIdx: number, date: string): Promise<void> {
  const book = await getMasterBook();
  const selected = book.filter(w => w.index >= startIdx && w.index <= endIdx);
  
  if (selected.length === 0) return;

  // 기존 '오늘의 단어' 지우고 새로 추가
  // (실제 리셋 로직은 word.date 필터로 관리중이므로 해당 날짜로 저장)
  for (const word of selected) {
    await addDoc(collection(db, 'words'), {
      id: word.index,
      english: word.english,
      korean: word.korean,
      example: '', // PDF 추출시엔 예문이 없을 수 있음
      date,
      createdAt: Timestamp.now()
    });
  }
}
