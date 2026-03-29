'use client';

import { useState } from 'react';
import { Word } from '@/types';

interface FlashCardProps {
  word: Word;
}

export default function FlashCard({ word }: FlashCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="w-full aspect-[3/4] max-w-xs mx-auto cursor-pointer select-none"
      style={{ perspective: '1200px' }}
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div
        className="relative w-full h-full transition-transform duration-500 ease-out"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        }}
      >
        {/* 앞면 — 영단어 */}
        <div
          className="absolute inset-0 rounded-3xl bg-white border border-gray-100 shadow-xl shadow-gray-200/50 flex flex-col items-center justify-center p-8"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <div className="absolute top-4 right-4 text-xs text-gray-300 font-medium">
            TAP TO FLIP
          </div>
          <p className="text-3xl font-extrabold text-gray-900 mb-2 text-center break-words">
            {word.english}
          </p>
          <div className="w-8 h-0.5 bg-blue-500 rounded-full mt-2" />
          <p className="text-sm text-gray-400 mt-4">터치하여 뜻 확인</p>
        </div>

        {/* 뒷면 — 뜻 + 예문 */}
        <div
          className="absolute inset-0 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-xl shadow-blue-500/30 flex flex-col items-center justify-center p-8"
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="absolute top-4 right-4 text-xs text-blue-200 font-medium">
            TAP TO FLIP
          </div>
          <p className="text-lg font-bold text-blue-100 mb-2">{word.english}</p>
          <div className="w-8 h-0.5 bg-white/30 rounded-full mb-4" />
          <p className="text-2xl font-extrabold mb-6 text-center">{word.korean}</p>
          <div className="bg-white/10 rounded-xl p-4 w-full backdrop-blur-sm">
            <p className="text-xs text-blue-200 mb-1 font-semibold">EXAMPLE</p>
            <p className="text-sm text-white/90 leading-relaxed italic">
              &ldquo;{word.example}&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
