export type Gender = "male" | "female" | "neutral";
export type AgeGroup = "teen" | "20s" | "30s" | "40s" | "50plus";

/**
 * 성별과 무관하게 가능한 모든 체형 값.
 * UI 노출은 성별별로 다르게 (constants.ts BODY_SHAPES_BY_GENDER 참고).
 * 오해 소지가 있는 표현(글래머/하체 발달 등)은 의도적으로 제외.
 */
export type BodyShape =
  | "slim"
  | "regular"
  | "athletic"
  | "muscular"
  | "plus";
export type SkinTone = "cool" | "neutral" | "warm";
export type StylePreference =
  | "casual"
  | "formal"
  | "sporty"
  | "street"
  | "minimal"
  | "classic";

export type Category = "top" | "bottom" | "outerwear" | "shoes";

export type WeatherCondition =
  | "sunny"
  | "cloudy"
  | "rainy"
  | "snowy"
  | "windy";

export type TPO = "work" | "date" | "casual" | "workout" | "formal" | "travel";

export type ColorPalette = "cool" | "neutral" | "warm";

export interface UserProfile {
  name: string;
  gender: Gender;
  ageGroup: AgeGroup;
  bodyShape: BodyShape;
  skinTone: SkinTone;
  stylePreferences: StylePreference[];
  /** 인플루언서 룩 갤러리에서 사용자가 선택한 룩 id */
  selectedLookIds: string[];
}

export interface ClosetItem {
  id: string;
  name: string;
  emoji: string;
  /** 브랜드명 (예: Nike, Polo Ralph Lauren, Adidas) */
  brand?: string;
  /** /public 기준 경로 이미지. 없으면 스타일 기반 썸네일을 사용한다. */
  imageUrl?: string;
  category: Category;
  color: string;
  colorPalette: ColorPalette;
  styles: StylePreference[];
  /** 1: 아주 시원함 ~ 5: 아주 따뜻함 */
  warmthLevel: 1 | 2 | 3 | 4 | 5;
  occasions: TPO[];
  /** 어울리는 체형 (없으면 모든 체형) */
  flatteringFor?: BodyShape[];
  /** 권장 성별 (없으면 unisex) */
  targetGenders?: Gender[];
  /** 권장 나이대 (없으면 모든 연령) */
  targetAges?: AgeGroup[];
  /** 아이템 출처 */
  source?: "seed" | "purchase";
  /** 제휴상품에서 추가된 경우 원본 상품 id */
  sourceProductId?: string;
  /** 사용자가 옷장에 추가한 시각(ms). 최신 아이템 우선 추천에 활용 */
  addedAt?: number;
}

export interface ContextInput {
  /** 섭씨 */
  temperature: number;
  weather: WeatherCondition;
  tpo: TPO;
  notes?: string;
}

export interface ScoreBreakdown {
  weather_fit: number;
  tpo_fit: number;
  style_fit: number;
  body_tone_fit: number;
}

export interface OutfitRecommendation {
  id: string;
  items: ClosetItem[];
  totalScore: number;
  scoreBreakdown: ScoreBreakdown;
  reason: string;
}

/**
 * 제휴 브랜드 상품. 사용자의 프로필과 컨텍스트에 맞춰 큐레이션되어 노출된다.
 * 데모 단계에서는 mock 데이터(가짜 브랜드명) — 실제 사진을 첨부하려면
 * `/public/partners/<id>.jpg` 경로에 파일을 넣으면 된다.
 */
export interface PartnerProduct {
  id: string;
  brand: string;
  name: string;
  emoji: string;
  category: Category;
  color: string;
  colorPalette: ColorPalette;
  styles: StylePreference[];
  occasions: TPO[];
  warmthLevel: 1 | 2 | 3 | 4 | 5;
  /** 원화 가격 */
  price: number;
  targetGenders?: Gender[];
  targetAges?: AgeGroup[];
  imageUrl?: string;
  /** 외부 쇼핑몰 링크 placeholder. 데모에서는 동작하지 않을 수 있음. */
  productUrl?: string;
  /** 사진이 없을 때 fallback 그라데이션 */
  gradient: { from: string; to: string };
  /** 마케팅 한 줄 (옵션) */
  caption?: string;
}

export interface PartnerProductRecommendation {
  product: PartnerProduct;
  /** 0~100 의 매칭 점수(내부용). 사유 생성에 활용. */
  matchScore: number;
  reason: string;
}

/**
 * 인플루언서 룩 카드.
 * 실제 사진을 `imageUrl`로 첨부할 수 있고, 사진이 없거나 로드 실패 시
 * `gradient` + `emoji` 로 시각화된 카드를 fallback으로 보여준다.
 */
export interface InfluencerLook {
  id: string;
  name: string;
  /** /public 기준 경로. 예: "/influencers/look-01.jpg" */
  imageUrl?: string;
  /** fallback 시 카드 위에 크게 표시되는 이모지 */
  emoji: string;
  /** Tailwind 색상 클래스 두 개 (from → to) */
  gradient: { from: string; to: string };
  styles: StylePreference[];
  gender: Gender;
  ageGroups: AgeGroup[];
  /** 한 줄 캡션 */
  caption: string;
}
