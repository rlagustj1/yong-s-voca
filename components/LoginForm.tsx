'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function LoginForm() {
  const { login, useFirebase } = useAuth();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(useFirebase ? '이메일을 입력해주세요' : '이름을 입력해주세요');
      triggerShake();
      return;
    }

    if ((isAdmin || useFirebase) && !password) {
      setError('비밀번호를 입력해주세요');
      triggerShake();
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await login(name, isAdmin ? password : (useFirebase ? password : ''));
      if (!success) {
        setError('로그인에 실패했습니다');
        triggerShake();
      }
    } catch {
      setError('로그인 중 오류가 발생했습니다');
      triggerShake();
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-gradient-to-b from-white to-blue-50/50">
      {/* Logo */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
          Yong&apos;s-Voca
        </h1>
        <p className="text-sm text-gray-400 mt-2">단어 시험 플랫폼에 오신 것을 환영합니다</p>
        {useFirebase && (
          <span className="inline-block mt-2 text-[10px] font-semibold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full">
            🔥 Firebase 연동
          </span>
        )}
      </div>

      {/* Role Toggle — only show if not using Firebase */}
      {!useFirebase && (
        <div className="flex bg-gray-100 p-1 rounded-xl mb-8 w-full max-w-xs">
          <button
            type="button"
            onClick={() => { setIsAdmin(false); setError(''); }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
              !isAdmin ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'
            }`}
          >
            🎓 학생
          </button>
          <button
            type="button"
            onClick={() => { setIsAdmin(true); setError(''); }}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all duration-200 ${
              isAdmin ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'
            }`}
          >
            👨‍🏫 관리자
          </button>
        </div>
      )}

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className={`w-full max-w-xs space-y-4 ${shake ? 'animate-shake' : ''}`}
      >
        <div>
          <label className="text-xs font-semibold text-gray-500 mb-1.5 block">
            {useFirebase ? '이메일' : '이름'}
          </label>
          <input
            type={useFirebase ? 'email' : 'text'}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={useFirebase ? 'student@example.com' : (isAdmin ? '관리자 이름' : '학생 이름')}
            className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-white text-gray-900 
              text-sm font-medium placeholder:text-gray-300
              focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400
              transition-all duration-200"
          />
        </div>

        {(isAdmin || useFirebase) && (
          <div>
            <label className="text-xs font-semibold text-gray-500 mb-1.5 block">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={useFirebase ? '비밀번호 (6자 이상)' : '관리자 비밀번호'}
              className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-white text-gray-900 
                text-sm font-medium placeholder:text-gray-300
                focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400
                transition-all duration-200"
            />
          </div>
        )}

        {error && (
          <p className="text-xs text-red-500 font-medium text-center">{error}</p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full h-12 rounded-xl text-white font-bold text-sm
            shadow-lg shadow-blue-500/30 active:scale-[0.97] transition-all duration-200
            ${isSubmitting ? 'bg-blue-400 cursor-wait' : 'bg-blue-600'}`}
        >
          {isSubmitting ? '로그인 중...' : (useFirebase ? '로그인' : (isAdmin ? '관리자 로그인' : '학생 로그인'))}
        </button>
      </form>

      {!useFirebase && isAdmin && (
        <p className="text-xs text-gray-300 mt-6">기본 비밀번호: admin1234</p>
      )}
      {useFirebase && (
        <p className="text-xs text-gray-300 mt-6">계정이 없으면 자동으로 생성됩니다</p>
      )}
    </div>
  );
}
