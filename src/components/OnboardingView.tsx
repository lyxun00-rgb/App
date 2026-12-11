import { Check, Martini, Users, Utensils, Zap } from 'lucide-react';
import { PURPOSE_OPTIONS } from '../data/seedData';
import type { PurposeId } from '../types/golmok';

interface OnboardingViewProps {
  selectedPurpose: PurposeId;
  onSelectPurpose: (purpose: PurposeId) => void;
  onStartExplore: () => void;
}

function PurposeIcon({ id, active }: { id: PurposeId; active: boolean }) {
  const colorClass = active ? 'text-[#C83B17]' : 'text-[#374151]';
  switch (id) {
    case 'solo':
      return <Utensils className={`w-5 h-5 ${colorClass}`} strokeWidth={2} />;
    case 'friends':
      return <Users className={`w-5 h-5 ${colorClass}`} strokeWidth={2} />;
    case 'quick':
      return <Zap className={`w-5 h-5 ${colorClass} fill-current`} strokeWidth={1.8} />;
    case 'latenight':
      return <Martini className={`w-5 h-5 ${colorClass}`} strokeWidth={2} />;
  }
}

export function OnboardingView({
  selectedPurpose,
  onSelectPurpose,
  onStartExplore,
}: OnboardingViewProps) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col px-5 pt-5 pb-6 md:pt-12 md:pb-12">
        {/* Top brand row */}
        <header className="flex items-center justify-between mb-9 md:mb-12">
          <div className="flex items-center gap-2">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <circle cx="7" cy="7" r="7" fill="#FF542E" />
            </svg>
            <span className="text-[18px] font-extrabold tracking-tight text-[#17191C]">
              골목컷
            </span>
          </div>
          <span className="text-[14px] font-medium text-[#6B7280]">인하대 후문</span>
        </header>

        {/* Hero Heading */}
        <div className="mb-7 md:mb-9">
          <h1 className="text-[26px] md:text-[32px] font-bold tracking-tight text-[#17191C] leading-[1.3]">
            지금 어떤 식사를 찾고 있나요?
          </h1>
          <p className="mt-2 text-[14px] md:text-[15px] text-[#6B7280] leading-relaxed">
            목적만 고르면 긴 후기 대신 핵심만 추려드릴게요.
          </p>
        </div>

        {/* 4 Purpose Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 flex-1 content-start">
          {PURPOSE_OPTIONS.map((option) => {
            const active = selectedPurpose === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectPurpose(option.id)}
                className={`w-full text-left rounded-2xl p-4 md:p-5 flex items-center gap-3.5 transition-all duration-150 min-h-[78px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF542E] ${
                  active
                    ? 'bg-[#FFF5F2] border-[1.5px] border-[#FF542E] shadow-xs'
                    : 'bg-[#F6F7F9] border border-[#EBEEF2] hover:bg-[#F1F3F6]'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-white border border-[#ECEEF2] flex items-center justify-center shrink-0 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                  <PurposeIcon id={option.id} active={active} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-[16px] font-bold text-[#17191C] leading-snug">
                    {option.title}
                  </div>
                  <div className="mt-0.5 text-[13px] text-[#6B7280] truncate">
                    {option.subtitle}
                  </div>
                </div>

                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    active
                      ? 'bg-[#C83B17] text-white'
                      : 'border-[1.5px] border-[#D1D5DB] bg-transparent'
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Primary CTA */}
        <div className="mt-8 pt-2">
          <button
            type="button"
            onClick={onStartExplore}
            className="w-full h-[54px] rounded-2xl bg-[#FF542E] hover:bg-[#EB4620] active:scale-[0.99] text-white text-[16px] font-bold transition-all cursor-pointer shadow-[0_6px_18px_rgba(255,84,46,0.25)]"
          >
            맞춤 골목 탐색 시작하기
          </button>
        </div>
      </div>
    </div>
  );
}
