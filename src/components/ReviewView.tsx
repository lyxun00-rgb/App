import { Check, ChevronDown, Store } from 'lucide-react';
import { useState } from 'react';
import type { Place, ShortReview } from '../types/golmok';

interface ReviewViewProps {
  places: Place[];
  selectedPlace: Place;
  reviews: ShortReview[];
  onSelectPlace: (place: Place) => void;
  onSubmitReview: (payload: {
    place_id: string;
    place_name: string;
    taste_tags: string[];
    waiting_tag: string;
    purpose_tag: string;
    tip: string;
  }) => Promise<void>;
}

const TASTE_OPTIONS = ['양 푸짐함', '맵기 조절 가능', '자극적이지 않음'];
const WAITING_OPTIONS = ['바로 입장', '10분 내외', '피크타임 주의'];
const PURPOSE_OPTIONS = ['혼밥 추천', '친구 모임', '가성비 야식'];

export function ReviewView({
  places,
  selectedPlace,
  reviews,
  onSelectPlace,
  onSubmitReview,
}: ReviewViewProps) {
  const [tasteTags, setTasteTags] = useState<string[]>(['양 푸짐함', '맵기 조절 가능']);
  const [waitingTag, setWaitingTag] = useState<string>('바로 입장');
  const [purposeTag, setPurposeTag] = useState<string>('친구 모임');
  const [tip, setTip] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [storeDropdownOpen, setStoreDropdownOpen] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);

  const toggleTasteTag = (tag: string) => {
    setTasteTags((prev) =>
      prev.includes(tag)
        ? prev.length > 1
          ? prev.filter((t) => t !== tag)
          : prev
        : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const finalTip =
      tip.trim() || '12시 40분쯤 가면 웨이팅 없이 바로 앉아요';

    setSubmitting(true);
    try {
      await onSubmitReview({
        place_id: selectedPlace.id,
        place_name: selectedPlace.name,
        taste_tags: tasteTags,
        waiting_tag: waitingTag,
        purpose_tag: purposeTag,
        tip: finalTip.slice(0, 35),
      });
      setTip('');
      setJustSubmitted(true);
      setTimeout(() => setJustSubmitted(false), 2600);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-28 md:pb-12">
      <div className="max-w-2xl mx-auto px-5 pt-5">
        <header>
          <h1 className="text-[21px] md:text-[24px] font-bold tracking-tight text-[#17191C]">
            긴 글 대신 10초 만에 핵심만 남기기
          </h1>
        </header>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Selected Place Card with Selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setStoreDropdownOpen((prev) => !prev)}
              className="w-full text-left bg-[#F7F8FA] hover:bg-[#F1F3F6] border border-[#EBEEF2] rounded-2xl p-4 flex items-center gap-3.5 transition-colors cursor-pointer"
            >
              <div className="w-11 h-11 rounded-xl bg-[#FFEBE5] flex items-center justify-center shrink-0 text-[#C83B17]">
                <Store className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[15px] font-bold text-[#17191C] truncate">
                  {selectedPlace.name} 방문 기록
                </div>
                <div className="mt-0.5 text-[13px] text-[#6B7280] truncate">
                  {selectedPlace.short_address} · 방금 전 방문
                </div>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${
                  storeDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {storeDropdownOpen && (
              <div className="absolute left-0 right-0 top-[76px] z-20 bg-white rounded-2xl border border-[#E5E7EB] shadow-lg p-2">
                {places.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPlace(p);
                      setStoreDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-[14px] flex items-center justify-between cursor-pointer ${
                      p.id === selectedPlace.id
                        ? 'bg-[#FFF4F1] text-[#C83B17] font-bold'
                        : 'text-[#17191C] hover:bg-[#F5F6F8]'
                    }`}
                  >
                    <span>{p.name}</span>
                    <span className="text-[12px] text-[#6B7280]">{p.short_address}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Section 1: 맛/양 */}
          <div>
            <label className="block text-[14px] font-bold text-[#17191C] mb-2.5">
              맛/양
            </label>
            <div className="flex flex-wrap gap-2">
              {TASTE_OPTIONS.map((opt) => {
                const active = tasteTags.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleTasteTag(opt)}
                    className={`px-4 h-10 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FF542E] text-white'
                        : 'bg-[#F5F6F8] text-[#374151] border border-[#EBEEF2] hover:bg-[#ECEEF2]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: 웨이팅 */}
          <div>
            <label className="block text-[14px] font-bold text-[#17191C] mb-2.5">
              웨이팅
            </label>
            <div className="flex flex-wrap gap-2">
              {WAITING_OPTIONS.map((opt) => {
                const active = waitingTag === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setWaitingTag(opt)}
                    className={`px-4 h-10 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FF542E] text-white'
                        : 'bg-[#F5F6F8] text-[#374151] border border-[#EBEEF2] hover:bg-[#ECEEF2]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: 추천 목적 */}
          <div>
            <label className="block text-[14px] font-bold text-[#17191C] mb-2.5">
              추천 목적
            </label>
            <div className="flex flex-wrap gap-2">
              {PURPOSE_OPTIONS.map((opt) => {
                const active = purposeTag === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPurposeTag(opt)}
                    className={`px-4 h-10 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FF542E] text-white'
                        : 'bg-[#F5F6F8] text-[#374151] border border-[#EBEEF2] hover:bg-[#ECEEF2]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 4: 한 줄 핵심 팁 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="quick-tip-input"
                className="text-[14px] font-bold text-[#17191C]"
              >
                한 줄 핵심 팁
              </label>
              <span className="text-[12px] font-medium text-[#6B7280] tabular-nums">
                {tip.length}/35자
              </span>
            </div>
            <input
              id="quick-tip-input"
              type="text"
              maxLength={35}
              value={tip}
              onChange={(e) => setTip(e.target.value)}
              placeholder="예: 12시 40분쯤 가면 웨이팅 없이 바로 앉아요"
              className="w-full h-12 px-4 rounded-xl bg-[#F6F7F9] border border-[#E5E7EB] text-[14px] text-[#17191C] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#FF542E]"
            />
          </div>

          {/* Submit CTA */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-[52px] rounded-2xl bg-[#FF542E] hover:bg-[#EB4620] disabled:opacity-60 text-white text-[15px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_6px_18px_rgba(255,84,46,0.22)]"
            >
              {justSubmitted ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>핵심 요약 카드가 등록되었어요!</span>
                </>
              ) : submitting ? (
                <span>등록 중...</span>
              ) : (
                <span>핵심 요약 카드 등록하기</span>
              )}
            </button>
          </div>
        </form>

        {/* Live Registered Short Reviews Feed */}
        <section className="mt-8 pt-6 border-t border-[#EBEEF2]">
          <h2 className="text-[15px] font-bold text-[#17191C] mb-3">
            방금 올라온 한 줄 핵심 카드 ({reviews.length})
          </h2>
          <div className="space-y-2.5">
            {reviews.slice(0, 5).map((rev) => (
              <div
                key={rev.id}
                className="bg-white border border-[#EAECEF] rounded-2xl p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-[#17191C]">
                    {rev.place_name}
                  </span>
                  <span className="text-[11px] font-semibold text-[#C83B17] bg-[#FFEBE5] px-2 py-0.5 rounded-md">
                    {rev.purpose_tag}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-[#374151]">{rev.tip}</p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-[#6B7280]">
                  {rev.taste_tags.map((tag) => (
                    <span key={tag}>#{tag.replace(/\s+/g, '')}</span>
                  ))}
                  <span>· {rev.waiting_tag}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
