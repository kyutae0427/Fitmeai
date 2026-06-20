import type {
  AgeGroup,
  BodyShape,
  Category,
  Gender,
  SkinTone,
  StylePreference,
  TPO,
  WeatherCondition,
} from "./types";

export const GENDERS: { value: Gender; label: string; emoji: string }[] = [
  { value: "female", label: "여성", emoji: "🚺" },
  { value: "male", label: "남성", emoji: "🚹" },
  { value: "neutral", label: "선택 안 함", emoji: "✦" },
];

export const AGE_GROUPS: { value: AgeGroup; label: string }[] = [
  { value: "teen", label: "10대" },
  { value: "20s", label: "20대" },
  { value: "30s", label: "30대" },
  { value: "40s", label: "40대" },
  { value: "50plus", label: "50대+" },
];

type BodyShapeOption = { value: BodyShape; label: string; hint: string };

/**
 * 성별별 체형 옵션. UI에서는 사용자의 gender에 따라 다른 보기를 보여준다.
 * - “글래머/하체 발달” 같이 오해 소지가 있는 표현은 의도적으로 제외했다.
 * - 남/여 둘 다 같은 5종(슬림/표준/애슬레틱/다부진/플러스)을 노출.
 *   힌트 문구만 톤을 살짝 다르게 가져간다.
 */
export const BODY_SHAPES_BY_GENDER: Record<Gender, BodyShapeOption[]> = {
  female: [
    { value: "slim", label: "슬림", hint: "가는 골격" },
    { value: "regular", label: "표준", hint: "일반 체형" },
    { value: "athletic", label: "애슬레틱", hint: "탄탄한 라인" },
    { value: "muscular", label: "다부진", hint: "탄탄·균형 잡힌 체격" },
    { value: "plus", label: "플러스", hint: "넉넉한 체형" },
  ],
  male: [
    { value: "slim", label: "슬림", hint: "마른 체형" },
    { value: "regular", label: "표준", hint: "일반 체형" },
    { value: "athletic", label: "애슬레틱", hint: "운동형" },
    { value: "muscular", label: "다부진", hint: "근육질 체격" },
    { value: "plus", label: "플러스", hint: "넉넉한 체형" },
  ],
  neutral: [
    { value: "slim", label: "슬림", hint: "가는 골격" },
    { value: "regular", label: "표준", hint: "일반 체형" },
    { value: "athletic", label: "애슬레틱", hint: "운동형" },
    { value: "plus", label: "플러스", hint: "넉넉한 체형" },
  ],
};

/** 호환용: 모든 옵션 합집합 (라벨 매핑/사유 생성에서 사용) */
export const BODY_SHAPES: BodyShapeOption[] = [
  { value: "slim", label: "슬림", hint: "가는 골격" },
  { value: "regular", label: "표준", hint: "일반 체형" },
  { value: "athletic", label: "애슬레틱", hint: "탄탄한 라인" },
  { value: "muscular", label: "다부진", hint: "탄탄·균형 잡힌 체격" },
  { value: "plus", label: "플러스", hint: "넉넉한 체형" },
];

/** 사용자가 고른 gender에서 유효한 체형 값인지 검사 (잘못된 값이면 'regular' 폴백) */
export function normalizeBodyShape(
  value: BodyShape,
  gender: Gender,
): BodyShape {
  const allowed = BODY_SHAPES_BY_GENDER[gender].map((b) => b.value);
  return allowed.includes(value) ? value : "regular";
}

export const SKIN_TONES: { value: SkinTone; label: string; hint: string }[] = [
  { value: "cool", label: "쿨톤", hint: "푸른 베이스" },
  { value: "neutral", label: "뉴트럴", hint: "중간" },
  { value: "warm", label: "웜톤", hint: "노란 베이스" },
];

export const STYLE_PREFERENCES: { value: StylePreference; label: string }[] = [
  { value: "casual", label: "캐주얼" },
  { value: "formal", label: "포멀" },
  { value: "sporty", label: "스포티" },
  { value: "street", label: "스트릿" },
  { value: "minimal", label: "미니멀" },
  { value: "classic", label: "클래식" },
];

export const CATEGORIES: { value: Category; label: string; emoji: string }[] = [
  { value: "top", label: "상의", emoji: "👕" },
  { value: "bottom", label: "하의", emoji: "👖" },
  { value: "outerwear", label: "아우터", emoji: "🧥" },
  { value: "shoes", label: "신발", emoji: "👟" },
];

export const TPO_OPTIONS: { value: TPO; label: string; emoji: string }[] = [
  { value: "work", label: "출근/회사", emoji: "💼" },
  { value: "date", label: "데이트", emoji: "💗" },
  { value: "casual", label: "일상", emoji: "🍵" },
  { value: "workout", label: "운동", emoji: "🏃" },
  { value: "formal", label: "격식", emoji: "🎩" },
  { value: "travel", label: "여행", emoji: "✈️" },
];

export const WEATHER_OPTIONS: { value: WeatherCondition; label: string; emoji: string }[] = [
  { value: "sunny", label: "맑음", emoji: "☀️" },
  { value: "cloudy", label: "흐림", emoji: "☁️" },
  { value: "rainy", label: "비", emoji: "🌧️" },
  { value: "snowy", label: "눈", emoji: "❄️" },
  { value: "windy", label: "바람", emoji: "💨" },
];

export const TPO_LABEL: Record<TPO, string> = {
  work: "출근",
  date: "데이트",
  casual: "일상",
  workout: "운동",
  formal: "격식 자리",
  travel: "여행",
};

export const STYLE_LABEL: Record<StylePreference, string> = {
  casual: "캐주얼",
  formal: "포멀",
  sporty: "스포티",
  street: "스트릿",
  minimal: "미니멀",
  classic: "클래식",
};

export const SKIN_TONE_LABEL: Record<SkinTone, string> = {
  cool: "쿨톤",
  neutral: "뉴트럴",
  warm: "웜톤",
};

export const GENDER_LABEL: Record<Gender, string> = {
  male: "남성",
  female: "여성",
  neutral: "선택 안 함",
};

export const AGE_GROUP_LABEL: Record<AgeGroup, string> = {
  teen: "10대",
  "20s": "20대",
  "30s": "30대",
  "40s": "40대",
  "50plus": "50대 이상",
};
