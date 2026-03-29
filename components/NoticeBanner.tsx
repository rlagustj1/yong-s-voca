import { Notice } from '@/types';

interface NoticeBannerProps {
  notice: Notice;
}

export default function NoticeBanner({ notice }: NoticeBannerProps) {
  const bgMap = {
    info: 'bg-blue-50 border-blue-100',
    warning: 'bg-amber-50 border-amber-100',
    success: 'bg-emerald-50 border-emerald-100',
  };

  const iconMap = {
    info: '📢',
    warning: '⚠️',
    success: '✅',
  };

  const textMap = {
    info: 'text-blue-700',
    warning: 'text-amber-700',
    success: 'text-emerald-700',
  };

  return (
    <div className={`rounded-2xl border p-4 ${bgMap[notice.type]} transition-all duration-300`}>
      <div className="flex items-start gap-3">
        <span className="text-xl flex-shrink-0 mt-0.5">{iconMap[notice.type]}</span>
        <div>
          <p className="text-xs font-semibold text-gray-400 mb-1">공지사항</p>
          <p className={`text-sm font-medium leading-relaxed ${textMap[notice.type]}`}>
            {notice.message}
          </p>
        </div>
      </div>
    </div>
  );
}
