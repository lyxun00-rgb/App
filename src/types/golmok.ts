export type PurposeId = 'solo' | 'friends' | 'quick' | 'latenight';

export type FilterTag = '전체' | '혼밥 가능' | '웨이팅 없음' | '가성비 갑';

export type MainTab = 'explore' | 'courses' | 'review' | 'lists';

export interface Place {
  id: string;
  name: string;
  badge_text: string;
  summary: string;
  address: string;
  short_address: string;
  walk_minutes: number;
  distance_m: number;
  category: string;
  purpose_tags: PurposeId[];
  filter_tags: Exclude<FilterTag, '전체'>[];
  taste_point: string;
  mood_point: string;
  waiting_point: string;
  value_point: string;
  quick_tags: string[];
  primary_cta_label: string;
  cta_variant: 'primary' | 'secondary';
  image_url: string;
  lat: number;
  lng: number;
  created_at?: string;
}

export interface ShortReview {
  id: string;
  place_id: string;
  place_name: string;
  taste_tags: string[];
  waiting_tag: string;
  purpose_tag: string;
  tip: string;
  created_at: string;
}

export interface CandidateItem {
  id: string;
  place_id: string;
  place_name: string;
  subtitle: string;
  list_type: 'dinner' | 'lunch' | 'course';
  status: 'selected' | 'pending';
  is_selected: boolean;
  sort_order: number;
  created_at: string;
}

export interface CourseStep {
  step: number;
  categoryLabel: string;
  durationLabel: string;
  placeId: string;
  shortName: string;
  placeName: string;
  note: string;
  walkToNextMinutes?: number;
  distanceToNextM?: number;
}

export interface AlleyCourse {
  id: string;
  title: string;
  summaryTitle: string;
  totalDistanceM: number;
  totalWalkMinutes: number;
  steps: CourseStep[];
  purpose: PurposeId;
}
