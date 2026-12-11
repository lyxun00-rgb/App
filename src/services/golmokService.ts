import { supabase } from '../lib/supabase';
import {
  EXTRA_SAVED_COURSES,
  SEED_CANDIDATE_ITEMS,
  SEED_PLACES,
  SEED_RECOMMENDED_COURSE,
  SEED_SHORT_REVIEWS,
} from '../data/seedData';
import type { AlleyCourse, CandidateItem, Place, ShortReview } from '../types/golmok';

const LOCAL_REVIEWS_KEY = 'golmokcut_short_reviews_v1';
const LOCAL_CANDIDATES_KEY = 'golmokcut_candidate_items_v1';
const LOCAL_COURSES_KEY = 'golmokcut_saved_courses_v1';

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, data: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchPlaces(): Promise<{ data: Place[]; usingSupabase: boolean }> {
  try {
    const { data, error } = await supabase
      .from('places')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data) && data.length > 0) {
      return { data: data as Place[], usingSupabase: true };
    }
    return { data: SEED_PLACES, usingSupabase: false };
  } catch {
    return { data: SEED_PLACES, usingSupabase: false };
  }
}

export async function fetchShortReviews(): Promise<{ data: ShortReview[]; usingSupabase: boolean }> {
  try {
    const { data, error } = await supabase
      .from('short_reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      const merged = data.length > 0 ? (data as ShortReview[]) : readLocal(LOCAL_REVIEWS_KEY, SEED_SHORT_REVIEWS);
      if (data.length > 0) writeLocal(LOCAL_REVIEWS_KEY, data);
      return { data: merged, usingSupabase: true };
    }
    return { data: readLocal(LOCAL_REVIEWS_KEY, SEED_SHORT_REVIEWS), usingSupabase: false };
  } catch {
    return { data: readLocal(LOCAL_REVIEWS_KEY, SEED_SHORT_REVIEWS), usingSupabase: false };
  }
}

export async function insertShortReview(payload: {
  place_id: string;
  place_name: string;
  taste_tags: string[];
  waiting_tag: string;
  purpose_tag: string;
  tip: string;
}): Promise<{ review: ShortReview; persistedToSupabase: boolean }> {
  const newLocalReview: ShortReview = {
    id: `rev-${Date.now()}`,
    place_id: payload.place_id,
    place_name: payload.place_name,
    taste_tags: payload.taste_tags,
    waiting_tag: payload.waiting_tag,
    purpose_tag: payload.purpose_tag,
    tip: payload.tip.slice(0, 35),
    created_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from('short_reviews')
      .insert({
        place_id: payload.place_id,
        place_name: payload.place_name,
        taste_tags: payload.taste_tags,
        waiting_tag: payload.waiting_tag,
        purpose_tag: payload.purpose_tag,
        tip: payload.tip.slice(0, 35),
      })
      .select()
      .single();

    if (!error && data) {
      const inserted = data as ShortReview;
      const existing = readLocal(LOCAL_REVIEWS_KEY, SEED_SHORT_REVIEWS);
      writeLocal(LOCAL_REVIEWS_KEY, [inserted, ...existing.filter((r) => r.id !== inserted.id)]);
      return { review: inserted, persistedToSupabase: true };
    }
  } catch {
    // Fallback below
  }

  const existing = readLocal(LOCAL_REVIEWS_KEY, SEED_SHORT_REVIEWS);
  writeLocal(LOCAL_REVIEWS_KEY, [newLocalReview, ...existing]);
  return { review: newLocalReview, persistedToSupabase: false };
}

export async function fetchCandidateItems(): Promise<{ data: CandidateItem[]; usingSupabase: boolean }> {
  try {
    const { data, error } = await supabase
      .from('candidate_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data)) {
      if (data.length > 0) {
        writeLocal(LOCAL_CANDIDATES_KEY, data);
        return { data: data as CandidateItem[], usingSupabase: true };
      }
      return { data: readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS), usingSupabase: true };
    }
    return { data: readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS), usingSupabase: false };
  } catch {
    return { data: readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS), usingSupabase: false };
  }
}

export async function upsertCandidateItem(payload: {
  place_id: string;
  place_name: string;
  subtitle: string;
  list_type?: 'dinner' | 'lunch' | 'course';
  status?: 'selected' | 'pending';
  is_selected?: boolean;
  sort_order?: number;
}): Promise<{ item: CandidateItem; persistedToSupabase: boolean }> {
  const localItem: CandidateItem = {
    id: `cand-${Date.now()}`,
    place_id: payload.place_id,
    place_name: payload.place_name,
    subtitle: payload.subtitle,
    list_type: payload.list_type ?? 'dinner',
    status: payload.status ?? 'selected',
    is_selected: payload.is_selected ?? true,
    sort_order: payload.sort_order ?? 10,
    created_at: new Date().toISOString(),
  };

  try {
    const { data, error } = await supabase
      .from('candidate_items')
      .insert({
        place_id: localItem.place_id,
        place_name: localItem.place_name,
        subtitle: localItem.subtitle,
        list_type: localItem.list_type,
        status: localItem.status,
        is_selected: localItem.is_selected,
        sort_order: localItem.sort_order,
      })
      .select()
      .single();

    if (!error && data) {
      const inserted = data as CandidateItem;
      const existing = readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS);
      const filtered = existing.filter((c) => c.place_id !== inserted.place_id);
      writeLocal(LOCAL_CANDIDATES_KEY, [...filtered, inserted]);
      return { item: inserted, persistedToSupabase: true };
    }
  } catch {
    // Fallback below
  }

  const existing = readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS);
  const already = existing.find((c) => c.place_id === localItem.place_id);
  const next = already
    ? existing.map((c) => (c.place_id === localItem.place_id ? { ...c, is_selected: true, status: 'selected' as const, subtitle: localItem.subtitle } : c))
    : [...existing, localItem];
  writeLocal(LOCAL_CANDIDATES_KEY, next);
  return { item: already ?? localItem, persistedToSupabase: false };
}

export async function toggleCandidateSelect(item: CandidateItem): Promise<{ updated: CandidateItem; persistedToSupabase: boolean }> {
  const nextSelected = !item.is_selected;
  const nextStatus: 'selected' | 'pending' = nextSelected ? 'selected' : 'pending';
  const updated: CandidateItem = {
    ...item,
    is_selected: nextSelected,
    status: nextStatus,
  };

  try {
    const { data, error } = await supabase
      .from('candidate_items')
      .update({ is_selected: nextSelected, status: nextStatus })
      .eq('id', item.id)
      .select()
      .single();

    if (!error && data) {
      const row = data as CandidateItem;
      const existing = readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS);
      writeLocal(
        LOCAL_CANDIDATES_KEY,
        existing.map((c) => (c.id === item.id ? row : c))
      );
      return { updated: row, persistedToSupabase: true };
    }
  } catch {
    // Fallback below
  }

  const existing = readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS);
  writeLocal(
    LOCAL_CANDIDATES_KEY,
    existing.map((c) => (c.id === item.id ? updated : c))
  );
  return { updated, persistedToSupabase: false };
}

export async function deleteCandidateItem(id: string): Promise<void> {
  try {
    await supabase.from('candidate_items').delete().eq('id', id);
  } catch {
    // Ignore
  }
  const existing = readLocal(LOCAL_CANDIDATES_KEY, SEED_CANDIDATE_ITEMS);
  writeLocal(
    LOCAL_CANDIDATES_KEY,
    existing.filter((c) => c.id !== id)
  );
}

export function fetchSavedCourses(): AlleyCourse[] {
  return readLocal(LOCAL_COURSES_KEY, [SEED_RECOMMENDED_COURSE, ...EXTRA_SAVED_COURSES]);
}

export function saveCourseLocally(course: AlleyCourse): AlleyCourse[] {
  const current = fetchSavedCourses();
  const exists = current.some((c) => c.id === course.id);
  const next = exists ? current : [course, ...current];
  writeLocal(LOCAL_COURSES_KEY, next);
  return next;
}

export function calculateOptimalWalkingRoute(selectedPlaces: Place[]): {
  orderedPlaces: Place[];
  legs: { from: Place; to: Place; distanceM: number; walkMin: number }[];
  totalDistanceM: number;
  totalWalkMinutes: number;
} {
  if (selectedPlaces.length === 0) {
    return { orderedPlaces: [], legs: [], totalDistanceM: 0, totalWalkMinutes: 0 };
  }
  if (selectedPlaces.length === 1) {
    return {
      orderedPlaces: selectedPlaces,
      legs: [],
      totalDistanceM: selectedPlaces[0].distance_m,
      totalWalkMinutes: selectedPlaces[0].walk_minutes,
    };
  }

  // Nearest-neighbor TSP from Inha Univ Back Gate (37.4510, 126.6570)
  const gateLat = 37.4510;
  const gateLng = 126.6570;

  const distMeters = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const dLat = (lat2 - lat1) * 111000;
    const dLng = (lng2 - lng1) * 88000;
    return Math.max(80, Math.round(Math.sqrt(dLat * dLat + dLng * dLng) / 10) * 10);
  };

  const remaining = [...selectedPlaces];
  const ordered: Place[] = [];

  // Pick closest to back gate first
  remaining.sort(
    (a, b) => distMeters(gateLat, gateLng, a.lat, a.lng) - distMeters(gateLat, gateLng, b.lat, b.lng)
  );
  ordered.push(remaining.shift()!);

  while (remaining.length > 0) {
    const last = ordered[ordered.length - 1];
    remaining.sort(
      (a, b) => distMeters(last.lat, last.lng, a.lat, a.lng) - distMeters(last.lat, last.lng, b.lat, b.lng)
    );
    ordered.push(remaining.shift()!);
  }

  const legs: { from: Place; to: Place; distanceM: number; walkMin: number }[] = [];
  let totalDistanceM = 0;

  for (let i = 0; i < ordered.length - 1; i++) {
    const from = ordered[i];
    const to = ordered[i + 1];
    const distanceM = distMeters(from.lat, from.lng, to.lat, to.lng);
    const walkMin = Math.max(1, Math.round(distanceM / 67));
    legs.push({ from, to, distanceM, walkMin });
    totalDistanceM += distanceM;
  }

  const totalWalkMinutes = Math.max(
    1,
    legs.reduce((acc, l) => acc + l.walkMin, 0)
  );

  return { orderedPlaces: ordered, legs, totalDistanceM, totalWalkMinutes };
}
