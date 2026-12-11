import { ArrowLeft, Check, ChevronRight, Share2, UtensilsCrossed } from 'lucide-react';
import type { Place, ShortReview } from '../types/golmok';

interface PlaceDetailViewProps {
  place: Place;
  reviews: ShortReview[];
  isCandidate: boolean;
  onBack: () => void;
  onShare: (place: Place) => void;
  onWriteReview: (place: Place) => void;
  onAddToCourse: () => void;
  onToggleCandidate: (place: Place) => void;
}

export function PlaceDetailView({
  place,
  reviews,
  isCandidate,
  onBack,
  onShare,
  onWriteReview,
  onAddToCourse,
  onToggleCandidate,
}: PlaceDetailViewProps) {
  const placeReviews = reviews.filter((r) => r.place_id === place.id);

  return (
    <div className="min-h-screen bg-white pb-28 md:pb-24">
      <div className="max-w-3xl mx-auto">
        {/* Hero Image with Floating Header Actions */}
        <div className="relative h-60 sm:h-72 w-full bg-[#ECEEF2] overflow-hidden md:rounded-b-3xl">
          <img
            src={place.image_url}
            alt={place.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB] flex items-center justify-center">
            <UtensilsCrossed className="w-10 h-10 text-[#9CA3AF]" />
          </div>

          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <button
              type="button"
              aria-label="뒤로 가기"
              onClick={onBack}
              className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-sm flex items-center justify-center text-[#17191C] hover:bg-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <button
              type="button"
              aria-label="공유하기"
              onClick={() => onShare(place)}
              className="w-10 h-10 rounded-full bg-white/95 backdrop-blur-sm shadow-sm flex items-center justify-center text-[#17191C] hover:bg-white transition-colors cursor-pointer"
            >
              <Share2 className="w-[18px] h-[18px]" />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="px-5 pt-5">
          <h1 className="text-[24px] font-bold tracking-tight text-[#17191C]">
            {place.name}
          </h1>
          <p className="mt-1 text-[13px] text-[#6B7280]">{place.address}</p>

          {/* 2x2 Attribute Grid */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="bg-[#F6F7F9] rounded-2xl p-4">
              <div className="text-[12px] font-bold text-[#C83B17]">맛 포인트</div>
              <p className="mt-1.5 text-[13px] text-[#17191C] leading-[1.45] font-medium">
                {place.taste_point}
              </p>
            </div>

            <div className="bg-[#F6F7F9] rounded-2xl p-4">
              <div className="text-[12px] font-bold text-[#C83B17]">분위기</div>
              <p className="mt-1.5 text-[13px] text-[#17191C] leading-[1.45] font-medium">
                {place.mood_point}
              </p>
            </div>

            <div className="bg-[#F6F7F9] rounded-2xl p-4">
              <div className="text-[12px] font-bold text-[#C83B17]">웨이팅</div>
              <p className="mt-1.5 text-[13px] text-[#17191C] leading-[1.45] font-medium">
                {place.waiting_point}
              </p>
            </div>

            <div className="bg-[#F6F7F9] rounded-2xl p-4">
              <div className="text-[12px] font-bold text-[#C83B17]">가성비</div>
              <p className="mt-1.5 text-[13px] text-[#17191C] leading-[1.45] font-medium">
                {place.value_point}
              </p>
            </div>
          </div>

          {/* Visitor 3-second summary tags */}
          <section className="mt-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold text-[#17191C]">
                방문자 3초 요약 태그
              </h2>
              <button
                type="button"
                onClick={() => onWriteReview(place)}
                className="inline-flex items-center text-[13px] font-semibold text-[#C83B17] hover:underline cursor-pointer min-h-[36px]"
              >
                10초 기록 남기기
                <ChevronRight className="w-4 h-4 ml-0.5" />
              </button>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {place.quick_tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-[#FFEBE5] text-[#C83B17] text-[12px] font-semibold px-3 py-1.5 rounded-full"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          {/* Live Short Reviews Section */}
          <section className="mt-6 pt-5 border-t border-[#F1F3F5]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-[#17191C]">
                최근 10초 핵심 기록 ({placeReviews.length})
              </h2>
            </div>

            {placeReviews.length === 0 ? (
              <div className="bg-[#F8F9FB] rounded-2xl p-4 text-[13px] text-[#6B7280]">
                아직 등록된 한 줄 팁이 없어요. 첫 번째 핵심 기록을 남겨보세요!
              </div>
            ) : (
              <div className="space-y-2.5">
                {placeReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="bg-[#F8F9FB] border border-[#EBEEF2] rounded-2xl p-3.5"
                  >
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#C83B17]">
                      {rev.taste_tags.map((t) => (
                        <span key={t} className="bg-[#FFEBE5] px-2 py-0.5 rounded-md">
                          {t}
                        </span>
                      ))}
                      <span className="bg-white border border-[#E5E7EB] text-[#374151] px-2 py-0.5 rounded-md">
                        {rev.waiting_tag}
                      </span>
                      <span className="bg-white border border-[#E5E7EB] text-[#374151] px-2 py-0.5 rounded-md">
                        {rev.purpose_tag}
                      </span>
                    </div>
                    <p className="mt-2 text-[14px] font-medium text-[#17191C]">
                      “{rev.tip}”
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#EBEEF2]">
        <div className="max-w-3xl mx-auto px-5 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={onAddToCourse}
            className="w-[34%] h-12 rounded-2xl bg-[#F5F6F8] hover:bg-[#ECEEF2] border border-[#E5E7EB] text-[14px] font-bold text-[#17191C] transition-colors cursor-pointer"
          >
            코스 추가
          </button>

          <button
            type="button"
            onClick={() => onToggleCandidate(place)}
            className={`flex-1 h-12 rounded-2xl text-[15px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              isCandidate
                ? 'bg-[#FFF4F1] text-[#D84315] border-[1.5px] border-[#FF542E]'
                : 'bg-[#FF542E] hover:bg-[#EB4620] text-white shadow-[0_6px_16px_rgba(255,84,46,0.22)]'
            }`}
          >
            {isCandidate ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.5} />
                <span>오늘 저녁 후보 담김</span>
              </>
            ) : (
              <span>오늘 저녁 후보에 넣기</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
