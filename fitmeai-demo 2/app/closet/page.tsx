"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button, LinkButton } from "@/components/Button";
import { ItemCard } from "@/components/ItemCard";
import { StepHeader } from "@/components/StepHeader";
import { CATEGORIES } from "@/lib/constants";
import { useStore } from "@/lib/store";
import type { Category } from "@/lib/types";

/** 사용자 실소유 아이템(기본 + 구매추가)을 확인/관리하는 “나의 옷장” 페이지. */
export default function ClosetPage() {
  const router = useRouter();
  const {
    profile,
    hydrated,
    myClosetItems,
    removeItemFromMyCloset,
    clearMyCloset,
  } = useStore();

  const [filter, setFilter] = useState<Category | "all">("all");

  useEffect(() => {
    if (hydrated && !profile) router.replace("/onboarding");
  }, [hydrated, profile, router]);

  const purchasedItems = useMemo(
    () => myClosetItems.filter((item) => item.source === "purchase"),
    [myClosetItems],
  );

  const filtered = useMemo(() => {
    if (filter === "all") return myClosetItems;
    return myClosetItems.filter((it) => it.category === filter);
  }, [myClosetItems, filter]);

  if (!hydrated || !profile) {
    return (
      <>
        <StepHeader current="recommendation" />
        <main className="mx-auto max-w-5xl px-4 pb-32">
          <p className="text-ink-500 text-sm">로드 중…</p>
        </main>
      </>
    );
  }

  return (
    <>
      <StepHeader current="recommendation" />
      <main className="mx-auto max-w-5xl px-4 pb-24">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">내 옷장</h1>
            <p className="text-ink-500 mt-1 text-sm">
              <span className="font-semibold text-ink-900">
                나의 옷장 {myClosetItems.length}벌
              </span>{" "}
              · 구매로 추가한 옷 {purchasedItems.length}벌
            </p>
          </div>
          <LinkButton href="/recommendation" variant="secondary">
            오늘 입을 옷 추천받기 →
          </LinkButton>
        </div>

        <section className="card p-4 mt-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-ink-900">내 옷장 관리</h2>
              <p className="text-xs text-ink-500 mt-0.5">
                기본 옷장과 구매 추천으로 추가한 아이템을 여기서 관리할 수 있어요.
              </p>
            </div>
            {myClosetItems.length > 0 && (
              <Button
                variant="ghost"
                className="px-3 py-2 text-xs"
                onClick={clearMyCloset}
              >
                모두 비우기
              </Button>
            )}
          </div>

          {myClosetItems.length === 0 ? (
            <p className="text-sm text-ink-500 mt-4">
              아직 내 옷장이 비어 있어요. 홈에서 프로필을 확인하거나 추천
              결과의 구매 추천으로 아이템을 추가해보세요.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {myClosetItems.map((item) => (
                <ItemCard
                  key={item.id}
                  item={item}
                  selected={item.source === "purchase"}
                  onClick={() => removeItemFromMyCloset(item.id)}
                />
              ))}
            </div>
          )}
        </section>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            onClick={() => setFilter("all")}
            className={`pill ${filter === "all" ? "pill-active" : "pill-idle"}`}
          >
            전체 ({myClosetItems.length})
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              onClick={() => setFilter(c.value)}
              className={`pill ${filter === c.value ? "pill-active" : "pill-idle"}`}
            >
              {c.emoji} {c.label} (
              {myClosetItems.filter((it) => it.category === c.value).length})
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} selected={item.source === "purchase"} />
          ))}
        </div>
      </main>
    </>
  );
}
