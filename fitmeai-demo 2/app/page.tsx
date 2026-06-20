"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";

export default function HomePage() {
  const { profile, hydrated, myClosetItems } = useStore();
  const hasProfile = hydrated && !!profile;

  // 프로필이 있으면 옷장으로 바로 진입, 없으면 온보딩으로
  const ctaHref = hasProfile ? "/recommendation" : "/onboarding";
  const ctaLabel = hasProfile
    ? `${profile?.name}님, 오늘 뭐 입지? →`
    : "오늘 뭐 입지? →";

  return (
    <main className="mx-auto max-w-4xl px-6 py-16 sm:py-24">
      <div className="flex items-center gap-2 text-sm text-brand-700 font-medium">
        <span className="inline-block h-2 w-2 rounded-full bg-brand-500" />
        FitmeAI · Demo
      </div>

      <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
        오늘 뭐 입지?
        <br />
        <span className="text-brand-600">옷장이 대답해 드릴게요.</span>
      </h1>

      <p className="mt-6 text-ink-500 text-base sm:text-lg max-w-xl">
        성별·나이·체형·피부톤과 좋아하는 인플루언서 룩으로 한 번만 셋업하면,
        오늘의 날씨·일정에 맞춰 가지고 있는 옷에서 베스트 3 코디를 골라드려요.
      </p>

      <div className="mt-10 flex flex-col sm:flex-row gap-3">
        <Link
          href={ctaHref}
          className="inline-flex items-center justify-center font-medium rounded-xl px-7 py-4 text-base bg-brand-600 text-white hover:bg-brand-700 shadow-sm"
        >
          {ctaLabel}
        </Link>
        {hasProfile ? (
          <>
            <Link
              href="/closet"
              className="inline-flex items-center justify-center font-medium rounded-xl px-7 py-4 text-base bg-white text-ink-900 border border-ink-200 hover:border-brand-400"
            >
              👚 내 옷장 보기
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex items-center justify-center font-medium rounded-xl px-7 py-4 text-base bg-white text-ink-900 border border-ink-200 hover:border-brand-400"
            >
              ⚙️ 프로필 수정
            </Link>
          </>
        ) : (
          <Link
            href="/onboarding"
            className="inline-flex items-center justify-center font-medium rounded-xl px-7 py-4 text-base bg-white text-ink-900 border border-ink-200 hover:border-brand-400"
          >
            처음부터 셋업
          </Link>
        )}
      </div>

      {hasProfile && (
        <section className="mt-8 card p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-brand-700 uppercase tracking-wider">
                my closet
              </p>
              <h2 className="mt-1 text-lg font-bold text-ink-900">
                {profile?.name}님의 내 옷장
              </h2>
              <p className="text-sm text-ink-500 mt-1">
                총 {myClosetItems.length}벌 보유 · 자기 전/아침에 바로 확인하세요.
              </p>
            </div>
            <Link
              href="/closet"
              className="text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              전체 보기 →
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {myClosetItems.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-ink-200 bg-ink-50 px-3 py-2 text-sm"
              >
                <span className="mr-1">{item.emoji}</span>
                <span className="text-ink-700">{item.name}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            title: "1. 처음 한 번",
            body: "성별·나이·체형·피부톤 + 인플루언서 룩으로 스타일 셋업",
            emoji: "🧍",
          },
          {
            title: "2. 오늘",
            body: "날씨와 일정(TPO)만 입력 — 옷장은 이미 안에 있어요",
            emoji: "✨",
          },
          {
            title: "3. 추천 + 신상",
            body: "내 옷으로 만든 베스트 3 코디 + 제휴 브랜드 큐레이션",
            emoji: "💎",
          },
        ].map((card) => (
          <div key={card.title} className="card p-5">
            <div className="text-3xl">{card.emoji}</div>
            <h3 className="mt-3 font-semibold text-ink-900">{card.title}</h3>
            <p className="mt-1 text-sm text-ink-500">{card.body}</p>
          </div>
        ))}
      </section>
    </main>
  );
}
