import { Bookmark, ChevronDown, Search, Sparkles, UtensilsCrossed, X } from 'lucide-react';
import { useState } from 'react';
import { PURPOSE_OPTIONS } from '../data/seedData';
import type { CandidateItem, FilterTag, Place, PurposeId, ShortReview } from '../types/golmok';

interface ExploreViewProps {
  places: Place[];
  reviews: ShortReview[];
  candidates: CandidateItem[];
  selectedPurpose: PurposeId;
  onChangePurpose: (purpose: PurposeId) => void;
  onReopenOnboarding: () => void;
  onOpenDetail: (place: Place) => void;
  onToggleCandidate: (place: Place) => void;
}

const FILTER_TABS: FilterTag[] = ['전체', '혼밥 가능', '웨이팅 없음', '가성비 갑'];

export function ExploreView({
  places,
  reviews,
  candidates,
  selectedPurpose,
  onChangePurpose,
  onReopenOnboarding,
  onOpenDetail,
  onToggleCandidate,
}: ExploreViewProps) {
  const [activeFilter, setActiveFilter] = useState<FilterTag>('혼밥 가능');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [purposeMenuOpen, setPurposeMenuOpen] = useState(false);

  const currentPurposeObj = PURPOSE_OPTIONS.find((p) => p.id === selectedPurpose);

  const filteredPlaces = places.filter((place) => {
    const matchesFilter =
      activeFilter === '전체' || place.filter_tags.includes(activeFilter);
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q === '' ||
      place.name.toLowerCase().includes(q) ||
      place.summary.toLowerCase().includes(q) ||
      place.badge_text.toLowerCase().includes(q) ||
      place.category.toLowerCase().includes(q);
    return matchesFilter && matchesQuery;
  });

  // Prioritize places matching selected purpose while keeping all filtered visible
  const sortedPlaces = [...filteredPlaces].sort((a, b) => {
    const aMatch = a.purpose_tags.includes(selectedPurpose) ? 0 : 1;
    const bMatch = b.purpose_tags.includes(selectedPurpose) ? 0 : 1;
    return aMatch - bMatch;
  });

  const isInCandidates = (placeId: string) =>
    candidates.some((c) => c.place_id === placeId);

  return (
    <div className="pb-24 md:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#F1F3F5]">
        <div className="max-w-5xl mx-auto px-5 pt-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <div className="relative">
              <button
                type="button"
                onClick={() => setPurposeMenuOpen((prev) => !prev)}
                className="flex items-center gap-1.5 text-[20px] md:text-[22px] font-bold tracking-tight text-[#17191C] min-h-[44px] cursor-pointer"
              >
                <span>인하대 후문 골목</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#17191C] transition-transform ${
                    purposeMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {purposeMenuOpen && (
                <div className="absolute left-0 top-12 w-64 bg-white rounded-2xl border border-[#E5E7EB] shadow-lg p-2 z-30">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-[#6B7280]">
                    식사 목적 바꾸기
                  </div>
                  {PURPOSE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onChangePurpose(opt.id);
                        setPurposeMenuOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                        selectedPurpose === opt.id
                          ? 'bg-[#FFF4F1] text-[#D84315] font-bold'
                          : 'text-[#1F2937] hover:bg-[#F5F6F8]'
                      }`}
                    >
                      {opt.title}
                    </button>
                  ))}
                  <div className="border-t border-[#F1F3F5] mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setPurposeMenuOpen(false);
                        onReopenOnboarding();
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl text-[12px] font-medium text-[#6B7280] hover:bg-[#F5F6F8] cursor-pointer"
                    >
                      목적 선택 화면으로 돌아가기
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {currentPurposeObj && (
                <span className="hidden sm:inline-flex items-center gap-1 text-[12px] font-medium text-[#D84315] bg-[#FFF4F1] px-2.5 py-1 rounded-lg">
                  <Sparkles className="w-3.5 h-3.5" />
                  {currentPurposeObj.title}
                </span>
              )}
              <button
                type="button"
                aria-label="매장 검색"
                onClick={() => {
                  setSearchOpen((prev) => !prev);
                  if (searchOpen) setSearchQuery('');
                }}
                className="w-10 h-10 rounded-full border border-[#E5E7EB] bg-white hover:bg-[#F8F9FB] flex items-center justify-center text-[#17191C] transition-colors cursor-pointer"
              >
                {searchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="mt-2.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="메뉴, 가게명, 혼밥·가성비 키워드 검색..."
                autoFocus
                className="w-full h-11 px-4 rounded-xl bg-[#F5F6F8] border border-[#E5E7EB] text-[14px] text-[#17191C] placeholder:text-[#9CA3AF] focus:outline-none focus:border-[#FF542E] focus:bg-white"
              />
            </div>
          )}

          {/* Filter Chips Row */}
          <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {FILTER_TABS.map((tab) => {
              const active = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`px-4 h-9 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FF542E] text-white'
                      : 'bg-[#F5F6F8] text-[#4B5563] border border-[#EBEEF2] hover:bg-[#ECEEF2]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Places Feed */}
      <main className="max-w-5xl mx-auto px-5 pt-4">
        {sortedPlaces.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EBEEF2] p-10 text-center">
            <p className="text-[15px] font-semibold text-[#17191C]">
              조건에 맞는 매장이 없어요
            </p>
            <p className="mt-1 text-[13px] text-[#6B7280]">
              필터를 ‘전체’로 바꾸거나 다른 키워드로 검색해 보세요.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('전체');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#FF542E] text-white text-[13px] font-semibold cursor-pointer"
            >
              전체 매장 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sortedPlaces.map((place) => {
              const saved = isInCandidates(place.id);
              const latestReview = reviews.find((r) => r.place_id === place.id);
              const isPrimaryVariant = place.cta_variant === 'primary';

              return (
                <article
                  key={place.id}
                  className="bg-white rounded-[20px] border border-[#EAECEF] overflow-hidden shadow-[0_2px_10px_rgba(17,24,39,0.03)] flex flex-col transition-transform duration-150 hover:border-[#D1D5DB]"
                >
                  {/* Image Banner (clickable to detail) */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => onOpenDetail(place)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onOpenDetail(place);
                      }
                    }}
                    className="relative h-44 sm:h-48 w-full bg-[#ECEEF2] overflow-hidden cursor-pointer group"
                  >
                    <img
                      src={place.image_url}
                      alt={place.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB] flex items-center justify-center">
                      <UtensilsCrossed className="w-8 h-8 text-[#9CA3AF]" />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-block bg-[#FFEBE5] text-[#C83B17] text-[11px] font-bold px-2.5 py-1 rounded-md">
                        {place.badge_text}
                      </span>

                      <button
                        type="button"
                        aria-label={`${place.name} 후보 북마크`}
                        onClick={() => onToggleCandidate(place)}
                        className="w-9 h-9 -mr-1.5 rounded-full flex items-center justify-center hover:bg-[#F5F6F8] transition-colors cursor-pointer"
                      >
                        <Bookmark
                          className={`w-5 h-5 ${
                            saved
                              ? 'text-[#FF542E] fill-[#FF542E]'
                              : 'text-[#4B5563]'
                          }`}
                        />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenDetail(place)}
                      className="mt-2 text-left cursor-pointer"
                    >
                      <h2 className="text-[19px] font-bold text-[#17191C] leading-snug hover:text-[#FF542E] transition-colors">
                        {place.name}
                      </h2>
                      <p className="mt-1.5 text-[13px] text-[#6B7280] leading-[1.45]">
                        {place.summary}
                      </p>
                    </button>

                    {latestReview && (
                      <div className="mt-2.5 px-3 py-2 rounded-xl bg-[#F8F9FB] border border-[#EFF1F4] text-[12px] text-[#374151] flex items-center justify-between gap-2">
                        <span className="truncate">
                          <strong className="text-[#C83B17] font-semibold">최근 팁</strong>{' '}
                          {latestReview.tip}
                        </span>
                      </div>
                    )}

                    {/* Action CTA */}
                    <div className="mt-4 pt-1 mt-auto">
                      <button
                        type="button"
                        onClick={() => onToggleCandidate(place)}
                        className={`w-full h-11 rounded-xl text-[14px] font-bold transition-all cursor-pointer ${
                          saved
                            ? 'bg-[#FFF4F1] text-[#D84315] border border-[#FF542E]'
                            : isPrimaryVariant
                            ? 'bg-[#FF542E] hover:bg-[#EB4620] text-white'
                            : 'bg-[#F5F6F8] hover:bg-[#ECEEF2] text-[#17191C] border border-[#E5E7EB]'
                        }`}
                      >
                        {saved
                          ? place.cta_variant === 'secondary'
                            ? '동선 후보 담김 ✓'
                            : '오늘 저녁 후보 담김 ✓'
                          : place.primary_cta_label}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
