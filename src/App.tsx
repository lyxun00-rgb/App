import { useCallback, useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { CourseView } from './components/CourseView';
import { ExploreView } from './components/ExploreView';
import { ListsView } from './components/ListsView';
import { OnboardingView } from './components/OnboardingView';
import { PlaceDetailView } from './components/PlaceDetailView';
import { ReviewView } from './components/ReviewView';
import {
  EXTRA_SAVED_COURSES,
  SEED_CANDIDATE_ITEMS,
  SEED_PLACES,
  SEED_RECOMMENDED_COURSE,
  SEED_SHORT_REVIEWS,
} from './data/seedData';
import { supabase } from './lib/supabase';
import {
  deleteCandidateItem,
  fetchCandidateItems,
  fetchPlaces,
  fetchSavedCourses,
  fetchShortReviews,
  insertShortReview,
  saveCourseLocally,
  toggleCandidateSelect,
  upsertCandidateItem,
} from './services/golmokService';
import type { AlleyCourse, CandidateItem, MainTab, Place, PurposeId, ShortReview } from './types/golmok';

export default function App() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);
  const [selectedPurpose, setSelectedPurpose] = useState<PurposeId>('solo');
  const [activeTab, setActiveTab] = useState<MainTab>('explore');
  const [detailPlace, setDetailPlace] = useState<Place | null>(null);
  const [reviewTargetPlaceId, setReviewTargetPlaceId] = useState<string>('place-buldakbal');

  const [places, setPlaces] = useState<Place[]>(SEED_PLACES);
  const [reviews, setReviews] = useState<ShortReview[]>(SEED_SHORT_REVIEWS);
  const [candidates, setCandidates] = useState<CandidateItem[]>(SEED_CANDIDATE_ITEMS);
  const [savedCourses, setSavedCourses] = useState<AlleyCourse[]>(() => {
    const initial = fetchSavedCourses();
    return initial.length > 0 ? initial : [SEED_RECOMMENDED_COURSE, ...EXTRA_SAVED_COURSES];
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2500);
  }, []);

  const syncAllFromSupabase = useCallback(async () => {
    const [placesRes, reviewsRes, candidatesRes] = await Promise.all([
      fetchPlaces(),
      fetchShortReviews(),
      fetchCandidateItems(),
    ]);
    setPlaces(placesRes.data);
    setReviews(reviewsRes.data);
    setCandidates(candidatesRes.data);
  }, []);

  useEffect(() => {
    syncAllFromSupabase();

    // Supabase Realtime subscription for short_reviews & candidate_items & places
    const channel = supabase
      .channel('golmokcut-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'short_reviews' },
        async () => {
          const res = await fetchShortReviews();
          setReviews(res.data);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'candidate_items' },
        async () => {
          const res = await fetchCandidateItems();
          setCandidates(res.data);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'places' },
        async () => {
          const res = await fetchPlaces();
          setPlaces(res.data);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [syncAllFromSupabase]);

  const handleToggleCandidate = async (place: Place) => {
    const existing = candidates.find((c) => c.place_id === place.id);
    if (existing) {
      await deleteCandidateItem(existing.id);
      setCandidates((prev) => prev.filter((c) => c.id !== existing.id));
      showToast(`${place.name} 후보에서 제외했어요`);
      return;
    }

    const subtitle =
      place.cta_variant === 'secondary'
        ? '내일 점심 후보로 이동'
        : `도보 ${place.walk_minutes}분 · 후보 추가됨`;

    const { item } = await upsertCandidateItem({
      place_id: place.id,
      place_name: place.name,
      subtitle,
      list_type: 'dinner',
      status: 'selected',
      is_selected: true,
      sort_order: candidates.length + 1,
    });

    setCandidates((prev) => {
      const without = prev.filter((c) => c.place_id !== item.place_id);
      return [...without, item];
    });
    showToast(`${place.name} 오늘 저녁 후보에 담았어요`);
  };

  const handleToggleSelectCandidate = async (item: CandidateItem) => {
    const { updated } = await toggleCandidateSelect(item);
    setCandidates((prev) => prev.map((c) => (c.id === item.id ? updated : c)));
  };

  const handleRemoveCandidate = async (id: string) => {
    await deleteCandidateItem(id);
    setCandidates((prev) => prev.filter((c) => c.id !== id));
    showToast('후보 목록에서 삭제했어요');
  };

  const handleSubmitReview = async (payload: {
    place_id: string;
    place_name: string;
    taste_tags: string[];
    waiting_tag: string;
    purpose_tag: string;
    tip: string;
  }) => {
    const { review, persistedToSupabase } = await insertShortReview(payload);
    setReviews((prev) => [review, ...prev.filter((r) => r.id !== review.id)]);
    showToast(
      persistedToSupabase
        ? '핵심 요약 카드가 Supabase에 저장되었어요'
        : '핵심 요약 카드가 등록되었어요'
    );
  };

  const handleSaveCourse = (course: AlleyCourse) => {
    const next = saveCourseLocally(course);
    setSavedCourses(next);
    showToast(`‘${course.title}’ 코스를 저장했어요`);
  };

  const handleSharePlace = async (place: Place) => {
    const shareText = `[골목컷] ${place.name} - ${place.address}`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
      }
      showToast('매장 핵심 정보를 복사했어요');
    } catch {
      showToast('매장 정보를 공유할 준비가 되었어요');
    }
  };

  const reviewTargetPlace =
    places.find((p) => p.id === reviewTargetPlaceId) ?? places[0];

  if (!hasCompletedOnboarding) {
    return (
      <OnboardingView
        selectedPurpose={selectedPurpose}
        onSelectPurpose={setSelectedPurpose}
        onStartExplore={() => {
          setHasCompletedOnboarding(true);
          setActiveTab('explore');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB] text-[#17191C]">
      {!detailPlace && (
        <BottomNav
          activeTab={activeTab}
          onChangeTab={(tab) => {
            setDetailPlace(null);
            setActiveTab(tab);
          }}
          candidateCount={candidates.length}
        />
      )}

      {detailPlace ? (
        <PlaceDetailView
          place={detailPlace}
          reviews={reviews}
          isCandidate={candidates.some((c) => c.place_id === detailPlace.id)}
          onBack={() => setDetailPlace(null)}
          onShare={handleSharePlace}
          onWriteReview={(place) => {
            setReviewTargetPlaceId(place.id);
            setDetailPlace(null);
            setActiveTab('review');
          }}
          onAddToCourse={() => {
            setDetailPlace(null);
            setActiveTab('courses');
          }}
          onToggleCandidate={handleToggleCandidate}
        />
      ) : activeTab === 'explore' ? (
        <ExploreView
          places={places}
          reviews={reviews}
          candidates={candidates}
          selectedPurpose={selectedPurpose}
          onChangePurpose={setSelectedPurpose}
          onReopenOnboarding={() => setHasCompletedOnboarding(false)}
          onOpenDetail={(place) => setDetailPlace(place)}
          onToggleCandidate={handleToggleCandidate}
        />
      ) : activeTab === 'courses' ? (
        <CourseView
          places={places}
          savedCourseIds={savedCourses.map((c) => c.id)}
          onOpenPlaceDetail={(place) => setDetailPlace(place)}
          onSaveCourse={handleSaveCourse}
        />
      ) : activeTab === 'review' ? (
        <ReviewView
          places={places}
          selectedPlace={reviewTargetPlace}
          reviews={reviews}
          onSelectPlace={(place) => setReviewTargetPlaceId(place.id)}
          onSubmitReview={handleSubmitReview}
        />
      ) : (
        <ListsView
          places={places}
          candidates={candidates}
          savedCourses={savedCourses}
          onToggleSelectCandidate={handleToggleSelectCandidate}
          onRemoveCandidate={handleRemoveCandidate}
          onOpenPlaceDetail={(place) => setDetailPlace(place)}
          onSaveOptimalCourse={handleSaveCourse}
        />
      )}

      {/* Subtle Floating Feedback Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#17191C] text-white text-[13px] font-semibold shadow-lg whitespace-nowrap pointer-events-none">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
