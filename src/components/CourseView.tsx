import { BookmarkPlus, Check, ChevronRight, Footprints } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_SAVED_COURSES, SEED_RECOMMENDED_COURSE } from '../data/seedData';
import type { AlleyCourse, Place } from '../types/golmok';

interface CourseViewProps {
  places: Place[];
  savedCourseIds: string[];
  onOpenPlaceDetail: (place: Place) => void;
  onSaveCourse: (course: AlleyCourse) => void;
}

const ALL_COURSES: AlleyCourse[] = [SEED_RECOMMENDED_COURSE, ...EXTRA_SAVED_COURSES];

export function CourseView({
  places,
  savedCourseIds,
  onOpenPlaceDetail,
  onSaveCourse,
}: CourseViewProps) {
  const [activeCourseIndex, setActiveCourseIndex] = useState(0);
  const course = ALL_COURSES[activeCourseIndex];
  const isSaved = savedCourseIds.includes(course.id);

  const handleOpenStepPlace = (placeId: string) => {
    const found = places.find((p) => p.id === placeId);
    if (found) onOpenPlaceDetail(found);
  };

  return (
    <div className="pb-28 md:pb-12">
      <div className="max-w-3xl mx-auto px-5 pt-5">
        {/* Header Row */}
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-[21px] md:text-[24px] font-bold tracking-tight text-[#17191C]">
            {course.title}
          </h1>
          <span className="shrink-0 bg-[#FFEBE5] text-[#C83B17] text-[12px] font-bold px-3 py-1 rounded-full tabular-nums">
            총 {course.totalDistanceM}m
          </span>
        </header>

        {/* Course Selector Switcher (optional quick toggle when >1) */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {ALL_COURSES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setActiveCourseIndex(idx)}
              className={`px-3.5 h-8 rounded-full text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                idx === activeCourseIndex
                  ? 'bg-[#17191C] text-white'
                  : 'bg-[#F3F4F6] text-[#6B7280] hover:text-[#17191C]'
              }`}
            >
              {idx === 0 ? '혼밥 2시간 순삭' : '공강 30분 컷'}
            </button>
          ))}
        </div>

        {/* Route Map Diagram Card */}
        <section className="mt-4 bg-white rounded-2xl border border-[#EAECEF] p-4 md:p-5">
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <h2 className="text-[16px] font-bold text-[#17191C]">
              {course.summaryTitle}
            </h2>
            <span className="text-[13px] font-bold text-[#C83B17] tabular-nums">
              도보 {course.totalWalkMinutes}분 · {course.steps.length}곳 연결
            </span>
          </div>

          <div className="bg-[#F7F8FA] rounded-xl px-4 py-4 flex items-center justify-between gap-1">
            {course.steps.map((step, index) => (
              <div key={step.step} className="contents">
                <button
                  type="button"
                  onClick={() => handleOpenStepPlace(step.placeId)}
                  className="flex flex-col items-center gap-1.5 min-w-[60px] cursor-pointer group"
                >
                  <span className="w-8 h-8 rounded-full bg-[#FF542E] text-white text-[13px] font-bold flex items-center justify-center tabular-nums group-hover:scale-105 transition-transform">
                    {step.step}
                  </span>
                  <span className="text-[12px] font-bold text-[#17191C] whitespace-nowrap">
                    {step.shortName}
                  </span>
                </button>

                {index < course.steps.length - 1 && (
                  <div className="flex-1 flex items-center justify-center gap-1.5 px-1 -mt-5">
                    <span className="flex-1 border-t-[1.5px] border-dashed border-[#FF9E88]" />
                    <span className="text-[11px] font-semibold text-[#6B7280] tabular-nums whitespace-nowrap">
                      {step.distanceToNextM}m
                    </span>
                    <span className="flex-1 border-t-[1.5px] border-dashed border-[#FF9E88]" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Step Cards Timeline */}
        <section className="mt-4 space-y-2.5">
          {course.steps.map((step, index) => (
            <div key={step.step}>
              <div
                role="button"
                tabIndex={0}
                onClick={() => handleOpenStepPlace(step.placeId)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenStepPlace(step.placeId);
                  }
                }}
                className="bg-white rounded-2xl border border-[#EAECEF] p-4 hover:border-[#FF542E]/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-block bg-[#FFEBE5] text-[#C83B17] text-[11px] font-bold px-2.5 py-1 rounded-md tabular-nums">
                    STEP {step.step} · {step.categoryLabel} ({step.durationLabel})
                  </span>

                  <span className="inline-flex items-center text-[12px] font-medium text-[#4B5563]">
                    상세보기
                    <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                  </span>
                </div>

                <h3 className="mt-2.5 text-[18px] font-bold text-[#17191C]">
                  {step.placeName}
                </h3>
                <p className="mt-1 text-[13px] text-[#6B7280] leading-relaxed">
                  {step.note}
                </p>
              </div>

              {index < course.steps.length - 1 && (
                <div className="flex items-center gap-2.5 pl-4 py-2.5 text-[13px] font-medium text-[#4B5563] tabular-nums">
                  <span className="w-[1.5px] h-5 bg-[#E5E7EB] mr-1" />
                  <Footprints className="w-4 h-4 text-[#C83B17]" />
                  <span>
                    도보 {step.walkToNextMinutes}분 ({step.distanceToNextM}m)
                  </span>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* Save Course CTA */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => onSaveCourse(course)}
            className={`w-full h-[52px] rounded-2xl text-[15px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isSaved
                ? 'bg-[#FFF4F1] text-[#D84315] border-[1.5px] border-[#FF542E]'
                : 'bg-[#FF542E] hover:bg-[#EB4620] text-white shadow-[0_6px_18px_rgba(255,84,46,0.22)]'
            }`}
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.5} />
                <span>내 동선에 저장 완료! (내 후보함에서 확인)</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-4 h-4" />
                <span>이 코스 그대로 내 동선에 저장</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
