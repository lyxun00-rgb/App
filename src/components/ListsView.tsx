import { Check, Footprints, Route, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { calculateOptimalWalkingRoute } from '../services/golmokService';
import type { AlleyCourse, CandidateItem, Place } from '../types/golmok';

interface ListsViewProps {
  places: Place[];
  candidates: CandidateItem[];
  savedCourses: AlleyCourse[];
  onToggleSelectCandidate: (item: CandidateItem) => void;
  onRemoveCandidate: (id: string) => void;
  onOpenPlaceDetail: (place: Place) => void;
  onSaveOptimalCourse: (course: AlleyCourse) => void;
}

export function ListsView({
  places,
  candidates,
  savedCourses,
  onToggleSelectCandidate,
  onRemoveCandidate,
  onOpenPlaceDetail,
  onSaveOptimalCourse,
}: ListsViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'dinner' | 'courses'>('dinner');
  const [routeModalOpen, setRouteModalOpen] = useState(false);

  const selectedCandidates = candidates.filter((c) => c.is_selected);
  const selectedPlaces = selectedCandidates
    .map((c) => places.find((p) => p.id === c.place_id))
    .filter((p): p is Place => Boolean(p));

  const optimalRoute = calculateOptimalWalkingRoute(selectedPlaces);

  const handleSaveOptimalAsCourse = () => {
    if (optimalRoute.orderedPlaces.length === 0) return;

    const newCourse: AlleyCourse = {
      id: `course-custom-${optimalRoute.orderedPlaces.map((p) => p.id).join('-')}`,
      title: `선택한 ${optimalRoute.orderedPlaces.length}곳 최적 도보 동선`,
      summaryTitle: '내 후보 맞춤 동선',
      totalDistanceM: optimalRoute.totalDistanceM,
      totalWalkMinutes: optimalRoute.totalWalkMinutes,
      purpose: 'friends',
      steps: optimalRoute.orderedPlaces.map((p, idx) => ({
        step: idx + 1,
        categoryLabel: p.category.split('·')[0].trim(),
        durationLabel: idx === 0 ? '50분' : '30분',
        placeId: p.id,
        shortName: p.name.split(' ')[0],
        placeName: p.name,
        note: p.waiting_point,
        walkToNextMinutes: optimalRoute.legs[idx]?.walkMin,
        distanceToNextM: optimalRoute.legs[idx]?.distanceM,
      })),
    };

    onSaveOptimalCourse(newCourse);
    setRouteModalOpen(false);
    setActiveSubTab('courses');
  };

  return (
    <div className="pb-28 md:pb-12">
      <div className="max-w-3xl mx-auto px-5 pt-5">
        <header>
          <h1 className="text-[22px] md:text-[24px] font-bold tracking-tight text-[#17191C]">
            내 식사 후보 &amp; 동선
          </h1>
        </header>

        {/* Underline Tabs */}
        <div className="mt-4 grid grid-cols-2 border-b border-[#E5E7EB]">
          <button
            type="button"
            onClick={() => setActiveSubTab('dinner')}
            className={`pb-3 text-[15px] font-bold text-center relative transition-colors cursor-pointer ${
              activeSubTab === 'dinner' ? 'text-[#17191C]' : 'text-[#6B7280]'
            }`}
          >
            <span className="tabular-nums">오늘 저녁 후보 ({candidates.length})</span>
            {activeSubTab === 'dinner' && (
              <span className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#FF542E]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('courses')}
            className={`pb-3 text-[15px] font-bold text-center relative transition-colors cursor-pointer ${
              activeSubTab === 'courses' ? 'text-[#17191C]' : 'text-[#6B7280]'
            }`}
          >
            <span className="tabular-nums">저장한 코스 ({savedCourses.length})</span>
            {activeSubTab === 'courses' && (
              <span className="absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[#FF542E]" />
            )}
          </button>
        </div>

        {activeSubTab === 'dinner' ? (
          <>
            {/* Route Tip Banner */}
            <div className="mt-4 bg-[#FFF2EE] rounded-2xl px-4 py-3.5 flex items-center gap-3">
              <Route className="w-5 h-5 text-[#C83B17] shrink-0" />
              <p className="text-[13px] font-semibold text-[#C83B17] leading-snug">
                후보 중 2곳을 고르면 가장 짧은 도보 동선으로 묶어드려요.
              </p>
            </div>

            {/* Candidate Items List */}
            <div className="mt-4 space-y-3">
              {candidates.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#EBEEF2] p-8 text-center">
                  <p className="text-[15px] font-semibold text-[#17191C]">
                    아직 담아둔 식사 후보가 없어요
                  </p>
                  <p className="mt-1 text-[13px] text-[#6B7280]">
                    탐색 탭에서 마음에 드는 매장을 후보에 넣어보세요.
                  </p>
                </div>
              ) : (
                candidates.map((item) => {
                  const selected = item.is_selected;
                  return (
                    <div
                      key={item.id}
                      onClick={() => onToggleSelectCandidate(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onToggleSelectCandidate(item);
                        }
                      }}
                      className={`rounded-2xl p-4 flex items-center gap-3.5 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#FFF5F2] border-[1.5px] border-[#FF542E]'
                          : 'bg-[#F7F8FA] border border-[#EAECEF] hover:bg-[#F1F3F6]'
                      }`}
                    >
                      {/* Checkbox circle */}
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          selected
                            ? 'bg-[#FF542E] text-white'
                            : 'bg-white border-[1.5px] border-[#D1D5DB]'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="text-[16px] font-bold text-[#17191C] truncate">
                          {item.place_name}
                        </div>
                        <div className="mt-0.5 text-[13px] text-[#6B7280] truncate">
                          {item.subtitle}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[12px] font-bold px-3 py-1 rounded-full ${
                            selected
                              ? 'bg-white text-[#C83B17] border border-[#FFD6CC]'
                              : 'bg-white text-[#6B7280] border border-[#E5E7EB]'
                          }`}
                        >
                          {selected ? '선택됨' : '보류'}
                        </span>
                        <button
                          type="button"
                          aria-label={`${item.place_name} 후보 삭제`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveCandidate(item.id);
                          }}
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#9CA3AF] hover:text-[#EF4444] hover:bg-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Optimal Route Button */}
            <div className="mt-8">
              <button
                type="button"
                disabled={selectedCandidates.length === 0}
                onClick={() => setRouteModalOpen(true)}
                className="w-full h-[52px] rounded-2xl bg-[#FF542E] hover:bg-[#EB4620] disabled:bg-[#D1D5DB] text-white text-[15px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_6px_18px_rgba(255,84,46,0.22)]"
              >
                <Footprints className="w-4 h-4" />
                <span className="tabular-nums">
                  {selectedCandidates.length > 0
                    ? `선택한 ${selectedCandidates.length}곳 최적 동선으로 보기`
                    : '후보를 선택해 최적 동선 보기'}
                </span>
              </button>
            </div>
          </>
        ) : (
          /* Saved Courses Tab */
          <div className="mt-4 space-y-3.5">
            {savedCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#EAECEF] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-[16px] font-bold text-[#17191C]">
                    {course.title}
                  </h2>
                  <span className="bg-[#FFEBE5] text-[#C83B17] text-[11px] font-bold px-2.5 py-1 rounded-full tabular-nums shrink-0">
                    총 {course.totalDistanceM}m · 도보 {course.totalWalkMinutes}분
                  </span>
                </div>

                <div className="mt-3 space-y-2">
                  {course.steps.map((step) => {
                    const placeObj = places.find((p) => p.id === step.placeId);
                    return (
                      <button
                        key={`${course.id}-${step.step}`}
                        type="button"
                        onClick={() => placeObj && onOpenPlaceDetail(placeObj)}
                        className="w-full text-left flex items-center gap-3 bg-[#F7F8FA] hover:bg-[#F1F3F6] rounded-xl px-3.5 py-2.5 transition-colors cursor-pointer"
                      >
                        <span className="w-6 h-6 rounded-full bg-[#FF542E] text-white text-[12px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {step.step}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="text-[14px] font-bold text-[#17191C] truncate">
                            {step.placeName}
                          </div>
                          <div className="text-[12px] text-[#6B7280] truncate">
                            {step.note}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Optimal Walking Route Sheet/Modal */}
      {routeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] flex items-end md:items-center justify-center p-0 md:p-5"
          onClick={() => setRouteModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-3xl md:rounded-3xl p-5 pb-7 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D1D5DB] rounded-full mx-auto mb-4 md:hidden" />

            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[19px] font-bold text-[#17191C]">
                  인하대 후문 최적 도보 동선
                </h2>
                <p className="mt-0.5 text-[13px] text-[#C83B17] font-semibold tabular-nums">
                  총 {optimalRoute.totalDistanceM}m · 도보 약 {optimalRoute.totalWalkMinutes}분
                </p>
              </div>
              <button
                type="button"
                aria-label="닫기"
                onClick={() => setRouteModalOpen(false)}
                className="w-9 h-9 rounded-full bg-[#F5F6F8] flex items-center justify-center text-[#4B5563] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              {optimalRoute.orderedPlaces.map((place, idx) => (
                <div key={place.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setRouteModalOpen(false);
                      onOpenPlaceDetail(place);
                    }}
                    className="w-full text-left bg-[#F7F8FA] hover:bg-[#F1F3F6] rounded-2xl p-3.5 flex items-center gap-3 cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#FF542E] text-white text-[13px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[15px] font-bold text-[#17191C]">
                        {place.name}
                      </div>
                      <div className="text-[12px] text-[#6B7280] truncate">
                        {place.address}
                      </div>
                    </div>
                  </button>

                  {optimalRoute.legs[idx] && (
                    <div className="flex items-center gap-2 pl-6 py-1.5 text-[12px] font-medium text-[#6B7280] tabular-nums">
                      <Footprints className="w-3.5 h-3.5 text-[#C83B17]" />
                      <span>
                        도보 {optimalRoute.legs[idx].walkMin}분 ({optimalRoute.legs[idx].distanceM}m)
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSaveOptimalAsCourse}
              className="mt-5 w-full h-12 rounded-2xl bg-[#FF542E] hover:bg-[#EB4620] text-white text-[15px] font-bold cursor-pointer"
            >
              이 동선 저장한 코스에 추가하기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
