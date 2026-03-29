'use client';

import { useState, useRef, useCallback } from 'react';
import { Word } from '@/types';
import FlashCard from './FlashCard';

interface CardDeckProps {
  words: Word[];
}

export default function CardDeck({ words }: CardDeckProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const goNext = useCallback(() => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  }, [currentIndex, words.length]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    touchEndX.current = e.changedTouches[0].clientX;
    const diff = touchStartX.current - touchEndX.current;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goNext();
      else goPrev();
    }
  };

  const progress = ((currentIndex + 1) / words.length) * 100;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Progress Bar */}
      <div className="w-full max-w-xs">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-gray-500">학습 진행률</span>
          <span className="text-xs font-bold text-blue-600">
            {currentIndex + 1} / {words.length}
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Card Area */}
      <div
        className="w-full"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <FlashCard key={currentIndex} word={words[currentIndex]} />
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center gap-4">
        <button
          onClick={goPrev}
          disabled={currentIndex === 0}
          className={`
            w-12 h-12 rounded-full flex items-center justify-center 
            transition-all duration-200 active:scale-90
            ${currentIndex === 0
              ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
              : 'bg-white border border-gray-200 text-gray-600 shadow-sm hover:shadow-md'
            }
          `}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div className="flex gap-1.5">
          {words.map((_, i) => (
            <div
              key={i}
              className={`
                w-2 h-2 rounded-full transition-all duration-300
                ${i === currentIndex
                  ? 'bg-blue-600 scale-125'
                  : 'bg-gray-200'
                }
              `}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={currentIndex === words.length - 1}
          className={`
            w-12 h-12 rounded-full flex items-center justify-center 
            transition-all duration-200 active:scale-90
            ${currentIndex === words.length - 1
              ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
              : 'bg-blue-600 text-white shadow-md shadow-blue-500/30 hover:shadow-lg'
            }
          `}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
