import { SKIN_TONE_LABEL, STYLE_LABEL, TPO_LABEL } from "./constants";
import type {
  ClosetItem,
  ContextInput,
  InfluencerLook,
  OutfitRecommendation,
  PartnerProduct,
  PartnerProductRecommendation,
  ScoreBreakdown,
  StylePreference,
  UserProfile,
} from "./types";

/**
 * 사용자의 성별/나이대에 맞지 않는 옷을 옷장 풀에서 제외한다.
 * - targetGenders 미지정 = unisex
 * - targetAges 미지정 = 모든 연령
 * - 사용자가 gender="neutral"(선택 안 함)인 경우는 성별 필터 미적용
 */
export function filterClosetByProfile(
  closet: ClosetItem[],
  profile: Pick<UserProfile, "gender" | "ageGroup">,
): ClosetItem[] {
  return closet.filter((item) => {
    const genderOK =
      !item.targetGenders ||
      item.targetGenders.length === 0 ||
      profile.gender === "neutral" ||
      item.targetGenders.includes(profile.gender);
    const ageOK =
      !item.targetAges ||
      item.targetAges.length === 0 ||
      item.targetAges.includes(profile.ageGroup);
    return genderOK && ageOK;
  });
}

/**
 * 인플루언서 룩 갤러리에서 선택한 룩들의 styles 빈도수로
 * 사용자 stylePreferences를 도출한다.
 */
export function deriveStylePreferences(
  selectedLookIds: string[],
  looks: InfluencerLook[],
): StylePreference[] {
  const counts = new Map<StylePreference, number>();
  for (const id of selectedLookIds) {
    const look = looks.find((l) => l.id === id);
    if (!look) continue;
    for (const s of look.styles) {
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([s]) => s);
}

/* ------------------------------------------------------------------
 * 점수 규칙 (총 100점)
 *  - weather_fit:  0~30  목표 보온도와의 거리 기반 (peak at center, 4pt/unit)
 *  - tpo_fit:      0~25  occasion 일치 + “전용도” 보너스
 *  - style_fit:    0~25  매치/안티스타일/약한고리 페널티 결합
 *  - body_tone_fit:0~20  피부톤 + 체형 + 컬러 응집도(palette cohesion)
 *
 * 결정론적: 모든 정렬은 score 후 id 기준 사전식으로 tie-break.
 * 점수 분산: 평균화 plateau를 없애고 각 차원에 비대칭 가중치를 두어
 *           서로 비슷해 보이는 outfit도 점수가 다르게 나오도록 설계.
 * ------------------------------------------------------------------ */

const MAX = {
  weather: 30,
  tpo: 25,
  style: 25,
  bodyTone: 20,
} as const;

/** 기온/날씨에 적합한 outfit 총 warmthLevel 의 이상 범위 */
function idealWarmthRange(ctx: ContextInput): { min: number; max: number } {
  const { temperature, weather } = ctx;
  let min: number;
  let max: number;
  if (temperature >= 28) [min, max] = [3, 6];
  else if (temperature >= 23) [min, max] = [5, 8];
  else if (temperature >= 17) [min, max] = [7, 10];
  else if (temperature >= 11) [min, max] = [9, 13];
  else if (temperature >= 3) [min, max] = [12, 16];
  else [min, max] = [14, 18];

  if (weather === "rainy" || weather === "snowy" || weather === "windy") {
    min += 1;
    max += 1;
  }
  return { min, max };
}

/**
 * 목표 보온도(midpoint)에서 정확히 떨어진 정도에 따라 5pt/unit 으로 감쇠.
 * 30점은 “정확히 한가운데” 일 때만 가능 → 살짝만 어긋나도 점수가 다르게 나옴.
 *
 * 5pt/unit 으로 정한 이유: 4pt/unit 이면 같은 range 안에서 outfit들이 너무
 * 자주 동률(예: warmth 7과 8 둘 다 30점)을 만들어 “점수가 다르다”는 가치가
 * 죽었다. 5pt/unit 은 분산을 충분히 만들면서도 끝값(0)에 너무 빨리 닿지 않음.
 */
export function weatherFitScore(items: ClosetItem[], ctx: ContextInput): number {
  if (items.length === 0) return 0;
  const totalWarmth = items.reduce((s, it) => s + it.warmthLevel, 0);
  const range = idealWarmthRange(ctx);
  const target = (range.min + range.max) / 2;
  const diff = Math.abs(totalWarmth - target);
  return Math.max(0, Math.round(MAX.weather - 5 * diff));
}

/**
 * - 직접 매치(item.occasions에 ctx.tpo 포함): 0.6 + 0.4 * (1/occasions.length)
 *   → 가짓수가 적은(전용도 높은) 아이템일수록 1.0 에 근접.
 * - 일상 호환(casual/travel 끼리 교차): 0.35
 * - 그 외: 0.0
 *
 * 평균 60% + 최저값 40% 가중 → 한 아이템이라도 TPO에 안 맞으면 점수가
 * 분명히 깎이게 한다 (예: 출근에 어그 부츠 끼워넣으면 TPO=8 정도로 떨어짐).
 */
export function tpoFitScore(items: ClosetItem[], ctx: ContextInput): number {
  if (items.length === 0) return 0;
  const compatibleAsDaily: ContextInput["tpo"][] = ["casual", "travel"];
  const ratios = items.map((item) => {
    if (item.occasions.includes(ctx.tpo)) {
      const focus = 1 / Math.max(1, item.occasions.length);
      return 0.6 + 0.4 * focus;
    }
    if (
      compatibleAsDaily.includes(ctx.tpo) &&
      item.occasions.some((o) => compatibleAsDaily.includes(o))
    ) {
      return 0.35;
    }
    return 0;
  });
  const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
  const min = Math.min(...ratios);
  return Math.round((avg * 0.6 + min * 0.4) * MAX.tpo);
}

/**
 * 매칭 - 0.5 × 안티스타일 / 아이템 스타일 수 → 안티스타일이 많으면 감점.
 * 그리고 평균(60%) + 최저값(40%) 가중 → 약한 고리(하나만 안 맞아도) 페널티.
 */
export function styleFitScore(
  items: ClosetItem[],
  profile: UserProfile,
): number {
  if (items.length === 0) return 0;
  if (profile.stylePreferences.length === 0) {
    return Math.round(MAX.style * 0.5);
  }
  const ratios = items.map((item) => {
    const matches = item.styles.filter((s) =>
      profile.stylePreferences.includes(s),
    ).length;
    const mismatches = item.styles.length - matches;
    if (matches === 0) return 0;
    return Math.max(0, (matches - 0.5 * mismatches) / item.styles.length);
  });
  const avg = ratios.reduce((a, b) => a + b, 0) / ratios.length;
  const min = Math.min(...ratios);
  return Math.round((avg * 0.6 + min * 0.4) * MAX.style);
}

/**
 * 톤(50%) + 체형(25%) + 컬러 응집도(25%).
 * 같은 팔레트 3아이템 → cohesion 1.0, 두 팔레트 섞임 → 0.7, 세 팔레트 → 0.4.
 */
export function bodyToneFitScore(
  items: ClosetItem[],
  profile: UserProfile,
): number {
  if (items.length === 0) return 0;

  const toneRatios = items.map((item) => {
    if (item.colorPalette === profile.skinTone) return 1;
    if (profile.skinTone === "neutral" || item.colorPalette === "neutral") {
      return 0.6;
    }
    return 0.2;
  });

  const bodyRatios = items.map((item) => {
    if (!item.flatteringFor || item.flatteringFor.length === 0) return 0.85;
    return item.flatteringFor.includes(profile.bodyShape) ? 1 : 0.5;
  });

  const palettes = new Set(items.map((it) => it.colorPalette));
  const cohesion = palettes.size === 1 ? 1.0 : palettes.size === 2 ? 0.7 : 0.4;

  const tone = toneRatios.reduce((a, b) => a + b, 0) / toneRatios.length;
  const body = bodyRatios.reduce((a, b) => a + b, 0) / bodyRatios.length;

  const raw = tone * 0.5 + body * 0.25 + cohesion * 0.25;
  return Math.round(raw * MAX.bodyTone);
}

export interface ScoredOutfit {
  items: ClosetItem[];
  totalScore: number;
  breakdown: ScoreBreakdown;
}

export function scoreOutfit(
  items: ClosetItem[],
  profile: UserProfile,
  ctx: ContextInput,
): ScoredOutfit {
  const breakdown: ScoreBreakdown = {
    weather_fit: weatherFitScore(items, ctx),
    tpo_fit: tpoFitScore(items, ctx),
    style_fit: styleFitScore(items, profile),
    body_tone_fit: bodyToneFitScore(items, profile),
  };
  const totalScore =
    breakdown.weather_fit +
    breakdown.tpo_fit +
    breakdown.style_fit +
    breakdown.body_tone_fit;
  return { items, totalScore, breakdown };
}

/** 추천 사유 한 줄 생성 */
export function generateReason(
  items: ClosetItem[],
  breakdown: ScoreBreakdown,
  profile: UserProfile,
  ctx: ContextInput,
): string {
  const parts: string[] = [];

  if (breakdown.weather_fit >= 25) {
    parts.push(`${ctx.temperature}°C에 딱 맞는 보온감`);
  } else if (breakdown.weather_fit >= 18) {
    parts.push(`${ctx.temperature}°C에 무난한 두께감`);
  }

  if (breakdown.tpo_fit >= 20) {
    parts.push(`${TPO_LABEL[ctx.tpo]} 자리에 어울리는`);
  } else if (breakdown.tpo_fit >= 14) {
    parts.push(`${TPO_LABEL[ctx.tpo]}에도 무리 없는`);
  }

  if (breakdown.style_fit >= 18 && profile.stylePreferences.length > 0) {
    const matched = items
      .flatMap((it) => it.styles)
      .filter((s) => profile.stylePreferences.includes(s));
    const top = Array.from(new Set(matched))[0];
    if (top) parts.push(`${STYLE_LABEL[top]} 무드`);
  }

  if (breakdown.body_tone_fit >= 16) {
    parts.push(`${SKIN_TONE_LABEL[profile.skinTone]}을 살리는 컬러 조합`);
  } else if (breakdown.body_tone_fit >= 12) {
    parts.push("부담 없이 잘 어울리는 톤");
  }

  if (parts.length === 0) {
    return "균형 잡힌 데일리 코디";
  }
  return parts.join(" · ") + " 코디";
}

export interface GenerateOptions {
  profile: UserProfile;
  ctx: ContextInput;
  /** 옷장에서 사용자가 고른 아이템 id 목록 (비어 있으면 전체) */
  selectedIds?: string[];
  closet: ClosetItem[];
  topN?: number;
}

/**
 * 결과를 “충분히 다른 outfit 끼리” 골라 표시한다.
 * 두 outfit이 maxOverlap 이하의 아이템만 공유하도록 강제 → 비슷한 변종 후보가
 * top-N을 도배하지 않게 하고, 자연스럽게 점수도 갈리게 한다.
 */
function pickDiverseTopN(
  candidates: ScoredOutfit[],
  topN: number,
  maxOverlap: number,
): ScoredOutfit[] {
  const picked: ScoredOutfit[] = [];
  for (const c of candidates) {
    const cIds = new Set(c.items.map((it) => it.id));
    const tooSimilar = picked.some((p) => {
      let shared = 0;
      for (const it of p.items) if (cIds.has(it.id)) shared++;
      return shared > maxOverlap;
    });
    if (tooSimilar) continue;
    picked.push(c);
    if (picked.length >= topN) break;
  }
  return picked;
}

export function generateRecommendations(
  options: GenerateOptions,
): OutfitRecommendation[] {
  const { profile, ctx, selectedIds, closet, topN = 3 } = options;

  const basePool =
    selectedIds && selectedIds.length > 0
      ? closet.filter((it) => selectedIds.includes(it.id))
      : filterClosetByProfile(closet, profile);

  const pool = basePool.slice().sort((a, b) => a.id.localeCompare(b.id));

  const tops = pool.filter((it) => it.category === "top");
  const bottoms = pool.filter((it) => it.category === "bottom");
  const shoes = pool.filter((it) => it.category === "shoes");
  const outerwears = pool.filter((it) => it.category === "outerwear");

  if (tops.length === 0 || bottoms.length === 0 || shoes.length === 0) {
    return [];
  }

  const range = idealWarmthRange(ctx);
  const includeOuterwear = range.min >= 9 && outerwears.length > 0;
  const allowNoOuterwear = !includeOuterwear || range.min <= 11;

  const candidates: ScoredOutfit[] = [];

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoe of shoes) {
        if (allowNoOuterwear) {
          candidates.push(scoreOutfit([top, bottom, shoe], profile, ctx));
        }
        if (includeOuterwear) {
          for (const outer of outerwears) {
            candidates.push(
              scoreOutfit([top, bottom, outer, shoe], profile, ctx),
            );
          }
        }
      }
    }
  }

  // TPO 하드 제약:
  //   사용자가 명시적으로 고른 TPO에 직접 매치되는 아이템이 절반 이상이어야 한다.
  //   (예: workout 을 골랐는데 후보가 전부 슈트면 TPO 점수가 1/25로 찍히는 문제 차단)
  //   조건을 만족하는 후보가 0개일 때만 안전장치로 전체 후보를 그대로 사용한다.
  const needed = Math.ceil(
    (allowNoOuterwear ? 3 : 4) / 2,
  );
  const compatible = candidates.filter((c) => {
    const directMatches = c.items.filter((it) =>
      it.occasions.includes(ctx.tpo),
    ).length;
    return directMatches >= Math.min(needed, c.items.length);
  });
  const usable = compatible.length > 0 ? compatible : candidates;

  const latestAddedAt = pool.reduce(
    (max, item) => Math.max(max, item.addedAt ?? 0),
    0,
  );
  const latestAddedIds = new Set(
    pool
      .filter((item) => latestAddedAt > 0 && item.addedAt === latestAddedAt)
      .map((item) => item.id),
  );

  const rankBoost = (items: ClosetItem[]) => {
    let boost = 0;
    if (items.some((item) => item.source === "purchase")) boost += 4;
    if (latestAddedIds.size > 0 && items.some((item) => latestAddedIds.has(item.id))) {
      boost += 8;
    }
    return boost;
  };

  const outfitKey = (c: ScoredOutfit) => c.items.map((it) => it.id).join("|");
  const compareOutfit = (a: ScoredOutfit, b: ScoredOutfit) => {
    const aRank = a.totalScore + rankBoost(a.items);
    const bRank = b.totalScore + rankBoost(b.items);
    if (bRank !== aRank) return bRank - aRank;
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return outfitKey(a).localeCompare(outfitKey(b));
  };

  // 1차 정렬: 기본 점수 + 신규/구매 가중치 desc → 동점이면 id 사전식 asc.
  usable.sort(compareOutfit);

  // 다양성 우선: 두 outfit 사이에 1개 이하만 공유하도록 → 최소 2아이템 이상 다른 후보가 top-N에 들어감.
  // 후보가 부족해서 못 채우면 maxOverlap=2(=1아이템 차이만)까지 완화.
  let diverse = pickDiverseTopN(usable, topN, 1);
  if (diverse.length < topN) {
    diverse = pickDiverseTopN(usable, topN, 2);
  }

  // 최신 추가 아이템이 있을 때는 다음 추천(top-N)에 최소 1세트는 반영되도록 보정한다.
  if (latestAddedIds.size > 0) {
    const hasLatestItem = diverse.some((c) =>
      c.items.some((item) => latestAddedIds.has(item.id)),
    );
    if (!hasLatestItem) {
      const latestCandidate = usable.find((c) =>
        c.items.some((item) => latestAddedIds.has(item.id)),
      );
      if (latestCandidate) {
        const existsAlready = diverse.some((c) => outfitKey(c) === outfitKey(latestCandidate));
        if (!existsAlready) {
          if (diverse.length >= topN && topN > 0) {
            diverse = [...diverse.slice(0, topN - 1), latestCandidate];
          } else {
            diverse = [...diverse, latestCandidate];
          }
          diverse = diverse.sort(compareOutfit).slice(0, topN);
        }
      }
    }
  }

  return diverse.map((c, i) => ({
    id: `rec-${i + 1}-${c.items.map((it) => it.id).join("_")}`,
    items: c.items,
    totalScore: c.totalScore,
    scoreBreakdown: c.breakdown,
    reason: generateReason(c.items, c.breakdown, profile, ctx),
  }));
}

/* ============================================================
 * 제휴 브랜드 상품 추천 (단일 상품 단위)
 *
 *   tpo:    0~30
 *   style:  0~30
 *   tone:   0~20
 *   weather:0~20
 *   합계 0~100. outfit 점수와 별도 차원으로 사용한다.
 * ============================================================ */

function scorePartnerTpo(p: PartnerProduct, ctx: ContextInput): number {
  const compatibleAsDaily: ContextInput["tpo"][] = ["casual", "travel"];
  if (p.occasions.includes(ctx.tpo)) {
    const focus = 1 / Math.max(1, p.occasions.length);
    return 18 + 12 * focus; // 18~30
  }
  if (
    compatibleAsDaily.includes(ctx.tpo) &&
    p.occasions.some((o) => compatibleAsDaily.includes(o))
  ) {
    return 12;
  }
  return 3;
}

function scorePartnerStyle(p: PartnerProduct, profile: UserProfile): number {
  if (profile.stylePreferences.length === 0) return 15;
  const matches = p.styles.filter((s) =>
    profile.stylePreferences.includes(s),
  ).length;
  const mismatches = p.styles.length - matches;
  if (matches === 0) return 0;
  const ratio = Math.max(0, (matches - 0.5 * mismatches) / p.styles.length);
  return Math.round(ratio * 30);
}

function scorePartnerTone(p: PartnerProduct, profile: UserProfile): number {
  if (p.colorPalette === profile.skinTone) return 20;
  if (profile.skinTone === "neutral" || p.colorPalette === "neutral") return 12;
  return 4;
}

function scorePartnerWeather(p: PartnerProduct, ctx: ContextInput): number {
  // 단일 상품 → outfit 평균 보온도(=range mid / 3) 기준 거리.
  const range = idealWarmthRange(ctx);
  const targetPerItem = (range.min + range.max) / 2 / 3;
  const diff = Math.abs(p.warmthLevel - targetPerItem);
  return Math.max(0, Math.round(20 - 4 * diff));
}

function generatePartnerReason(
  p: PartnerProduct,
  profile: UserProfile,
  ctx: ContextInput,
): string {
  const tpoScore = scorePartnerTpo(p, ctx);
  const styleScore = scorePartnerStyle(p, profile);
  const toneScore = scorePartnerTone(p, profile);

  const reasons: { score: number; text: string }[] = [];
  if (tpoScore >= 22) {
    reasons.push({
      score: tpoScore,
      text: `${TPO_LABEL[ctx.tpo]} 자리에 잘 맞는`,
    });
  }
  if (styleScore >= 20) {
    const top = p.styles.find((s) => profile.stylePreferences.includes(s));
    if (top) reasons.push({ score: styleScore, text: `${STYLE_LABEL[top]} 무드` });
  }
  if (toneScore >= 16) {
    reasons.push({
      score: toneScore,
      text: `${SKIN_TONE_LABEL[profile.skinTone]}을 살리는 컬러`,
    });
  }
  if (reasons.length === 0) return "지금 시기에 추천하는 신상";
  reasons.sort((a, b) => b.score - a.score);
  return reasons[0].text;
}

/**
 * 사용자/컨텍스트에 어울리는 제휴 상품 top-N 큐레이션.
 *
 * - demographic 으로 1차 필터
 * - 4개 차원 합산 점수로 정렬
 * - 카테고리 다양성 강제: 한 카테고리당 최대 2개까지만 추천
 */
export function recommendPartnerProducts(
  profile: UserProfile,
  ctx: ContextInput,
  products: PartnerProduct[],
  topN = 4,
): PartnerProductRecommendation[] {
  const eligible = products.filter((p) => {
    const genderOK =
      !p.targetGenders ||
      p.targetGenders.length === 0 ||
      profile.gender === "neutral" ||
      p.targetGenders.includes(profile.gender);
    const ageOK =
      !p.targetAges ||
      p.targetAges.length === 0 ||
      p.targetAges.includes(profile.ageGroup);
    return genderOK && ageOK;
  });

  const scored = eligible.map((p) => ({
    product: p,
    matchScore: Math.round(
      scorePartnerTpo(p, ctx) +
        scorePartnerStyle(p, profile) +
        scorePartnerTone(p, profile) +
        scorePartnerWeather(p, ctx),
    ),
  }));

  scored.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return a.product.id.localeCompare(b.product.id);
  });

  // 카테고리 다양성: 한 카테고리당 최대 2개
  const counts: Record<string, number> = {};
  const picked: typeof scored = [];
  for (const s of scored) {
    const cat = s.product.category;
    if ((counts[cat] ?? 0) >= 2) continue;
    picked.push(s);
    counts[cat] = (counts[cat] ?? 0) + 1;
    if (picked.length >= topN) break;
  }

  return picked.map((s) => ({
    product: s.product,
    matchScore: s.matchScore,
    reason: generatePartnerReason(s.product, profile, ctx),
  }));
}
