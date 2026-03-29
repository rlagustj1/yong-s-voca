'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { saveTestResult, getTestResultsByDate } from '@/lib/firestore';

export type UserRole = 'student' | 'admin' | null;

interface User {
  id: string;
  name: string;
  role: UserRole;
}

interface StudentResult {
  studentId: string;
  studentName: string;
  date: string;
  score: number;
  total: number;
  passed: boolean;
  wrongWords: string[];
}

interface AuthContextType {
  user: User | null;
  role: UserRole;
  students: StudentResult[];
  loading: boolean;
  useFirebase: boolean;
  login: (name: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  addStudentResult: (result: StudentResult) => void;
  refreshStudents: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Firebase가 설정되었는지 확인
const isFirebaseConfigured = () => {
  return !!(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY !== 'your_api_key_here'
  );
};

// Mock credentials (Firebase 미설정 시 사용)
const ADMIN_PASSWORD = 'admin1234';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [students, setStudents] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(true);
  const useFirebase = isFirebaseConfigured();

  // Firebase Auth 상태 감지
  useEffect(() => {
    if (!useFirebase) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      try {
        if (firebaseUser) {
          // Firestore에서 사용자 프로필 가져오기
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            setUser({
              id: firebaseUser.uid,
              name: data.name || firebaseUser.email || 'User',
              role: data.role || 'student',
            });
          } else {
            setUser({
              id: firebaseUser.uid,
              name: firebaseUser.email || 'User',
              role: 'student',
            });
          }
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Error in onAuthStateChanged callback:', err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [useFirebase]);

  // Firebase 로그인
  const loginWithFirebase = async (email: string, password: string): Promise<boolean> => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      // 로그인 시 admin@test.com이면 강제로 role을 admin으로 업데이트 (초기 설정용)
      if (email === 'admin@test.com') {
        await setDoc(doc(db, 'users', userCredential.user.uid), {
          email,
          name: '관리자',
          role: 'admin',
        }, { merge: true });
      }
      return true;
    } catch (error: any) {
      // 계정이 없으면 자동 생성
      if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
        try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, password);
          const isAdmin = email === 'admin@test.com';
          
          // Firestore에 사용자 프로필 저장
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            email,
            name: isAdmin ? '관리자' : email.split('@')[0],
            role: isAdmin ? 'admin' : 'student',
            createdAt: new Date().toISOString(),
          });
          return true;
        } catch (createError) {
          console.error('Firebase signup error:', createError);
          return false;
        }
      }
      console.error('Firebase login error:', error);
      return false;
    }
  };

  // Mock 로그인
  const loginWithMock = async (name: string, password: string): Promise<boolean> => {
    if (password === ADMIN_PASSWORD) {
      setUser({ id: 'admin', name, role: 'admin' });
      return true;
    }
    if (name.trim()) {
      setUser({ id: `student-${Date.now()}`, name, role: 'student' });
      return true;
    }
    return false;
  };

  const login = useCallback(async (name: string, password: string): Promise<boolean> => {
    if (useFirebase) {
      return loginWithFirebase(name, password);
    }
    return loginWithMock(name, password);
  }, [useFirebase]);

  const logout = useCallback(async () => {
    if (useFirebase) {
      await signOut(auth);
    }
    setUser(null);
  }, [useFirebase]);

  const addStudentResult = useCallback((result: StudentResult) => {
    // Firestore에도 저장
    if (useFirebase) {
      saveTestResult(result).catch(console.error);
    }

    setStudents((prev) => {
      const existing = prev.findIndex(
        (s) => s.studentId === result.studentId && s.date === result.date
      );
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = result;
        return updated;
      }
      return [...prev, result];
    });
  }, [useFirebase]);

  const refreshStudents = useCallback(async () => {
    if (!useFirebase) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const results = await getTestResultsByDate(today);
      setStudents(
        results.map((r) => ({
          studentId: r.studentId,
          studentName: r.studentName,
          date: r.date,
          score: r.score,
          total: r.total,
          passed: r.passed,
          wrongWords: r.wrongWords,
        }))
      );
    } catch (error) {
      console.error('Failed to refresh students:', error);
    }
  }, [useFirebase]);

  return (
    <AuthContext.Provider
      value={{ user, role: user?.role ?? null, students, loading, useFirebase, login, logout, addStudentResult, refreshStudents }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
