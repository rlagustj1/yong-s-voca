'use client';

import { useAuth } from '@/contexts/AuthContext';
import { todayWords } from '@/data/todayWords';
import { Word } from '@/types';
import { addWordsBatch, BookWord, saveMasterBook, getMasterBook, setActiveRange } from '@/lib/firestore';
import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const { user, students, logout, useFirebase, refreshStudents } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'words' | 'book'>('overview');
  const [isInitializing, setIsInitializing] = useState(false);
  const [initStatus, setInitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Book related states
  const [bookWords, setBookWords] = useState<BookWord[]>([]);
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(10);
  const [isParsing, setIsParsing] = useState(false);

  // Fetch initial book data
  useEffect(() => {
    if (useFirebase) {
      getMasterBook().then(setBookWords);
    }
  }, [useFirebase]);

  const passedCount = students.filter((s) => s.passed).length;
  const failedCount = students.filter((s) => !s.passed)
    .sort((a, b) => b.score - a.score).length;
  const passRate = students.length > 0 ? Math.round((passedCount / students.length) * 100) : 0;

  const handleInitializeData = async () => {
    if (!useFirebase) {
      alert('Firebase가 연동되어 있지 않습니다. .env.local 설정을 확인해주세요.');
      return;
    }

    if (!confirm('현재 로컬 단어 데이터를 Firestore로 업로드하시겠습니까? 기존 데이터에 추가됩니다.')) {
      return;
    }

    setIsInitializing(true);
    setInitStatus('idle');
    try {
      const today = new Date().toISOString().split('T')[0];
      await addWordsBatch(todayWords, today);
      setInitStatus('success');
      setTimeout(() => setInitStatus('idle'), 3000);
      alert('데이터 초기화가 완료되었습니다!');
    } catch (error) {
      console.error('Initialization failed:', error);
      setInitStatus('error');
      alert('데이터 업로드 중 오류가 발생했습니다.');
    } finally {
      setIsInitializing(false);
    }
  };

  return (
    <div className="px-5 pt-12 pb-24 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            관리자
          </h1>
          <p className="text-sm text-gray-400 font-medium mt-1">
            안녕하세요, {user?.name}님 👋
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

      {/* Tab Navigation */}
      <div className="flex bg-gray-100 p-1 rounded-xl">
        {[
          { key: 'overview' as const, label: '📊 개요' },
          { key: 'students' as const, label: '👥 학생' },
          { key: 'words' as const, label: '📝 단어' },
          { key: 'book' as const, label: '📕 단어책' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${activeTab === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-400'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content Rendering Logic ... (kept the same structure but fixing potential errors) */}

      {activeTab === 'overview' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="전체" value={students.length} unit="명" color="blue" />
            <StatCard label="통과" value={passedCount} unit="명" color="emerald" />
            <StatCard label="불통과" value={failedCount} unit="명" color="red" />
          </div>

          <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-gray-900">통과율</span>
              <span className="text-2xl font-extrabold text-blue-600">{passRate}%</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${passRate}%`,
                  background: passRate >= 80
                    ? 'linear-gradient(to right, #10b981, #059669)'
                    : passRate >= 50
                      ? 'linear-gradient(to right, #f59e0b, #d97706)'
                      : 'linear-gradient(to right, #ef4444, #dc2626)',
                }}
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="space-y-2">
          {students.map((s) => (
            <div
              key={s.studentId}
              className={`rounded-xl border p-4 ${s.passed ? 'bg-white border-gray-100' : 'bg-red-50/50 border-red-100'
                }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${s.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-500'
                    }`}>
                    {s.studentName[0]}
                  </div>
                  <span className="font-bold text-gray-900 text-sm">{s.studentName}</span>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${s.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-500'
                  }`}>
                  {s.passed ? '통과' : '불통과'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-gray-400 mt-2">
                <span>점수: {s.score}/{s.total}</span>
                {s.wrongWords.length > 0 && (
                  <span className="text-red-400 truncate ml-2">오답: {s.wrongWords.join(', ')}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'words' && (
        <div className="space-y-4">
          {useFirebase && (
            <div className="rounded-2xl bg-blue-50 border border-blue-100 p-5 shadow-sm">
              <h3 className="text-sm font-bold text-blue-900 mb-2">데이터 동기화</h3>
              <button
                onClick={handleInitializeData}
                disabled={isInitializing}
                className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-lg"
              >
                {isInitializing ? '업로드 중...' : '🔥 Firestore로 데이터 전송'}
              </button>
            </div>
          )}
          {todayWords.map((word, i) => (
            <WordCard key={word.id} word={word} index={i + 1} />
          ))}
        </div>
      )}

      {activeTab === 'book' && (
        <div className="space-y-4">
          {/* PDF Uploader */}
          <div className="rounded-2xl bg-white border border-gray-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-900 mb-2">단어책 PDF 등록</h3>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              지원 형식: <span className="font-semibold text-blue-600">단어 뜻</span> (예: apple 사과)
            </p>

            <input
              type="file"
              accept=".pdf"
              id="pdf-upload"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;

                setIsParsing(true);
                try {
                  const pdfjs = await import('pdfjs-dist');
                  // 5.5.207 버전에 맞는 워커 소스 설정 (unpkg 사용)
                  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@5.5.207/build/pdf.worker.min.mjs`;

                  const arrayBuffer = await file.arrayBuffer();
                  const loadingTask = pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) });
                  const pdf = await loadingTask.promise;

                  let fullText = '';
                  for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();
                    const textLines = content.items.map((item: any) => item.str);
                    fullText += textLines.join(' ') + '\n';
                  }

                  const lines = fullText.split(/\r?\n/).filter(line => line.trim().length > 1);
                  const parsed: BookWord[] = [];

                  lines.forEach((line) => {
                    const trimmedLine = line.trim();
                    // 첫 번째 온점(.) 또는 공백을 기준으로 분리
                    const match = trimmedLine.match(/^([a-zA-Z\s-]+)[.\s]+(.+)$/);

                    if (match) {
                      const english = match[1].trim();
                      const korean = match[2].trim();
                      if (english && korean) {
                        parsed.push({
                          index: parsed.length + 1,
                          english,
                          korean
                        });
                      }
                    } else {
                      // 정규식 실패 시 공백 기준 단순 분리 시도
                      const parts = trimmedLine.split(/\s+/);
                      if (parts.length >= 2) {
                        const english = parts[0].trim();
                        const korean = parts.slice(1).join(' ').trim();
                        parsed.push({
                          index: parsed.length + 1,
                          english,
                          korean
                        });
                      }
                    }
                  });

                  if (parsed.length > 0) {
                    if (confirm(`${parsed.length}개의 단어가 분석되었습니다. 저장하시겠습니까?`)) {
                      await saveMasterBook(parsed);
                      setBookWords(parsed);
                      alert('단어책이 성공적으로 저장되었습니다!');
                    }
                  } else {
                    alert('단어를 추출하지 못했습니다. PDF 내용을 확인해 주세요.');
                  }
                } catch (error) {
                  console.error('PDF Analysis Error:', error);
                  alert('PDF 분석 중 오류가 발생했습니다.');
                } finally {
                  setIsParsing(false);
                }
              }}
            />
            <label
              htmlFor="pdf-upload"
              className="block w-full py-4 rounded-xl text-center border-2 border-dashed border-gray-100 cursor-pointer text-sm font-bold text-blue-600 hover:bg-blue-50 transition-all"
            >
              {isParsing ? '📄 분석 중...' : '📁 PDF 파일 선택'}
            </label>
          </div>

          {/* Range Selection */}
          <div className="rounded-2xl bg-blue-50 border border-blue-100 p-5 shadow-sm">
            <h3 className="text-sm font-bold text-blue-900 mb-3">시험 범위 설정</h3>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-[10px] font-bold text-blue-400 block mb-1">시작 번호</label>
                <input
                  type="number"
                  value={rangeStart}
                  onChange={(e) => setRangeStart(parseInt(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-blue-100 shadow-sm outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-blue-400 block mb-1">끝 번호</label>
                <input
                  type="number"
                  value={rangeEnd}
                  onChange={(e) => setRangeEnd(parseInt(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-blue-100 shadow-sm outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
            </div>
            <button
              onClick={async () => {
                const today = new Date().toISOString().split('T')[0];
                setIsInitializing(true);
                try {
                  await setActiveRange(rangeStart, rangeEnd, today);
                  alert(`${rangeStart}~${rangeEnd}번 범위로 시험지가 업데이트되었습니다!`);
                } catch (error) {
                  alert('범위 설정 중 오류가 발생했습니다.');
                } finally {
                  setIsInitializing(false);
                }
              }}
              disabled={isInitializing || bookWords.length === 0}
              className="w-full py-3 rounded-xl bg-blue-600 text-white text-sm font-bold disabled:bg-gray-200"
            >
              {isInitializing ? '설정 중...' : '⚡ 시험 범위 업데이트'}
            </button>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <h4 className="text-sm font-bold text-gray-900">단어책 미리보기</h4>
            {bookWords.slice(0, 30).map((w) => (
              <div key={w.index} className="flex items-center justify-between p-3 rounded-lg bg-white border border-gray-50 text-xs">
                <span className="font-bold text-gray-400 w-6">{w.index}</span>
                <span className="font-bold text-gray-900 flex-1">{w.english}</span>
                <span className="text-gray-500">{w.korean}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    red: 'bg-red-50 text-red-500',
  };

  return (
    <div className={`rounded-xl p-4 text-center ${colorMap[color]}`}>
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-xs font-medium mt-0.5 opacity-70">{label} ({unit})</p>
    </div>
  );
}

function WordCard({ word, index }: { word: Word; index: number }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      className="rounded-xl bg-white border border-gray-100 p-4 cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <div className="flex items-center gap-3">
        <span className="w-7 h-7 flex items-center justify-center text-xs font-bold text-blue-600 bg-blue-50 rounded-lg">{index}</span>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-900 text-sm">{word.english}</span>
            <span className={`text-[10px] transform transition-transform ${expanded ? 'rotate-180' : ''}`}>▼</span>
          </div>
          {expanded && (
            <div className="mt-2 text-sm text-gray-600">
              <p>{word.korean}</p>
              {word.example && <p className="text-xs text-gray-400 italic mt-1">&ldquo;{word.example}&rdquo;</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
