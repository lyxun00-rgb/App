import { Bookmark, Compass, FilePenLine, Route } from 'lucide-react';
import type { MainTab } from '../types/golmok';

interface BottomNavProps {
  activeTab: MainTab;
  onChangeTab: (tab: MainTab) => void;
  candidateCount: number;
}

const NAV_ITEMS: { id: MainTab; label: string }[] = [
  { id: 'explore', label: '탐색' },
  { id: 'courses', label: '골목코스' },
  { id: 'review', label: '한줄기록' },
  { id: 'lists', label: '내 후보함' },
];

export function BottomNav({ activeTab, onChangeTab, candidateCount }: BottomNavProps) {
  return (
    <>
      {/* Desktop Top Navigation */}
      <nav className="hidden md:block sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EBEEF2]">
        <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onChangeTab('explore')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
              <circle cx="6" cy="6" r="6" fill="#FF542E" />
            </svg>
            <span className="text-[17px] font-extrabold tracking-tight text-[#17191C]">
              골목컷
            </span>
          </button>

          <div className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onChangeTab(item.id)}
                  className={`relative px-2 py-1.5 text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-1.5 ${
                    active ? 'text-[#FF542E]' : 'text-[#4B5563] hover:text-[#17191C]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'lists' && candidateCount > 0 && (
                    <span className="text-[11px] font-bold bg-[#FFEBE5] text-[#C83B17] px-1.5 py-0.5 rounded-full tabular-nums">
                      {candidateCount}
                    </span>
                  )}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[11px] h-[2px] bg-[#FF542E]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBEEF2]">
        <div className="grid grid-cols-4 h-16">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            const iconColor = active ? 'text-[#C83B17]' : 'text-[#4B5563]';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className="relative flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer"
              >
                {item.id === 'explore' && (
                  <Compass
                    className={`w-[22px] h-[22px] ${iconColor} ${
                      active ? 'fill-[#FF542E]/15' : ''
                    }`}
                  />
                )}
                {item.id === 'courses' && (
                  <Route className={`w-[22px] h-[22px] ${iconColor}`} />
                )}
                {item.id === 'review' && (
                  <FilePenLine className={`w-[22px] h-[22px] ${iconColor}`} />
                )}
                {item.id === 'lists' && (
                  <div className="relative">
                    <Bookmark
                      className={`w-[22px] h-[22px] ${iconColor} ${
                        active ? 'fill-[#C83B17]' : ''
                      }`}
                    />
                    {candidateCount > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF542E] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                        {candidateCount}
                      </span>
                    )}
                  </div>
                )}
                <span
                  className={`text-[11px] tracking-tight ${
                    active ? 'font-bold text-[#C83B17]' : 'font-medium text-[#6B7280]'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
