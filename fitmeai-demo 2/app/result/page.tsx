"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Button, LinkButton } from "@/components/Button";
import { ItemCard } from "@/components/ItemCard";
import { PartnerProductCard } from "@/components/PartnerProductCard";
import { StepHeader } from "@/components/StepHeader";
import { TPO_LABEL } from "@/lib/constants";
import { PARTNER_PRODUCTS } from "@/lib/partnerProducts";
import { recommendPartnerProducts } from "@/lib/recommendation";
import { useStore } from "@/lib/store";
import type { OutfitRecommendation, ScoreBreakdown } from "@/lib/types";

const COMPONENT_META: {
  key: keyof ScoreBreakdown;
  label: string;
  max: number;
}[] = [
  { key: "weather_fit", label: "날씨", max: 30 },
  { key: "tpo_fit", label: "TPO", max: 25 },
  { key: "style_fit", label: "스타일", max: 25 },
  { key: "body_tone_fit", label: "체형/톤", max: 20 },
];

function ScoreBar({
  value,
  max,
  label,
}: {
  value: number;
  max: number;
  label: string;
}) {
  const ratio = Math.max(0, Math.min(1, value / max));
  return (
    <div>
      <div className="flex items-center justify-between text-[11px] text-ink-500">
        <span>{label}</span>
        <span className="font-semibold text-ink-700">
          {value}
          <span className="text-ink-400 font-normal">/{max}</span>
        </span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-ink-100 overflow-hidden">
        <div
          className="h-full bg-brand-500"
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  );
}

function OutfitResult({
  rec,
  rank,
}: {
  rec: OutfitRecommendation;
  rank: number;
}) {
  return (
    <article className="card p-5 sm:p-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-brand-700">추천 #{rank}</p>
          <h3 className="mt-1 text-lg font-bold text-ink-900">{rec.reason}</h3>
        </div>
        <div className="text-right shrink-0">
          <p className="text-3xl font-bold text-brand-600 leading-none">
            {rec.totalScore}
          </p>
          <p className="text-[11px] text-ink-500 mt-1">/ 100점</p>
        </div>
      </header>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {rec.items.map((item) => (
          <ItemCard key={item.id} item={item} compact />
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {COMPONENT_META.map((m) => (
          <ScoreBar
            key={m.key}
            label={m.label}
            value={rec.scoreBreakdown[m.key]}
            max={m.max}
          />
        ))}
      </div>
    </article>
  );
}

export default function ResultPage() {
  const router = useRouter();
  const {
    profile,
    context,
    recommendations,
    myClosetItems,
    addPurchasedProductToMyCloset,
    reset,
  } = useStore();

  const empty = recommendations.length === 0;
  const ownedPartnerIds = useMemo(
    () =>
      new Set(
        myClosetItems
          .map((item) => item.sourceProductId)
          .filter((id): id is string => Boolean(id)),
      ),
    [myClosetItems],
  );

  // 제휴 상품 큐레이션 (프로필 + 컨텍스트가 있을 때만)
  const partnerRecs = useMemo(() => {
    if (!profile || !context) return [];
    const available = PARTNER_PRODUCTS.filter((p) => !ownedPartnerIds.has(p.id));
    return recommendPartnerProducts(profile, context, available, 4);
  }, [profile, context, ownedPartnerIds]);

  return (
    <>
      <StepHeader current="result" />
      <main className="mx-auto max-w-3xl px-4 pb-24">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">오늘의 추천 코디</h1>
            {context && (
              <p className="text-ink-500 mt-1 text-sm">
                {context.temperature}°C · {TPO_LABEL[context.tpo]}
                {context.notes ? ` · ${context.notes}` : ""}
              </p>
            )}
          </div>
          <LinkButton href="/recommendation" variant="ghost">
            조건 수정 →
          </LinkButton>
        </div>

        {empty ? (
          <section className="card p-10 mt-6 text-center">
            <p className="text-4xl">🤔</p>
            <h3 className="mt-3 font-semibold text-ink-900">
              아직 추천 결과가 없어요
            </h3>
            <p className="text-sm text-ink-500 mt-1">
              프로필 → 오늘 단계를 거쳐 추천을 받아보세요.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <LinkButton href="/onboarding" variant="secondary">
                프로필부터
              </LinkButton>
              <LinkButton href="/recommendation">조건 입력</LinkButton>
            </div>
          </section>
        ) : (
          <>
            {/* 내 옷으로 만든 추천 3세트 */}
            <section className="mt-6 space-y-4">
              {recommendations.map((rec, i) => (
                <OutfitResult key={rec.id} rec={rec} rank={i + 1} />
              ))}
            </section>

            {/* 제휴 브랜드 큐레이션 */}
            {partnerRecs.length > 0 && (
              <section className="mt-12">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-brand-700 uppercase tracking-wider">
                      💎 sponsored
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-ink-900">
                      이 상황에 어울리는 신상
                    </h2>
                    <p className="text-ink-500 mt-0.5 text-sm">
                      제휴 브랜드에서 {profile?.name ?? "회원"}님의 오늘 컨텍스트
                      기준으로 큐레이션했어요.
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {partnerRecs.map((rec) => (
                    <PartnerProductCard
                      key={rec.product.id}
                      rec={rec}
                      purchased={ownedPartnerIds.has(rec.product.id)}
                      onBuy={(product) => addPurchasedProductToMyCloset(product)}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        <footer className="mt-12 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="text-xs text-ink-400">
            동일한 입력에 대해서는 항상 같은 추천이 나와요 (랜덤 없음).
          </p>
          <div className="flex gap-2">
            <LinkButton href="/closet" variant="ghost">
              나의 옷장 보기
            </LinkButton>
            <LinkButton href="/recommendation" variant="secondary">
              다시 추천
            </LinkButton>
            <Button
              variant="ghost"
              onClick={() => {
                reset();
                router.push("/");
              }}
            >
              처음부터 다시
            </Button>
          </div>
        </footer>
      </main>
    </>
  );
}
