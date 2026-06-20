"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, LinkButton } from "@/components/Button";
import { StepHeader } from "@/components/StepHeader";
import { TPO_OPTIONS, WEATHER_OPTIONS } from "@/lib/constants";
import { generateRecommendations } from "@/lib/recommendation";
import { useStore } from "@/lib/store";
import type { ContextInput, TPO, WeatherCondition } from "@/lib/types";

export default function RecommendationPage() {
  const router = useRouter();
  const { profile, hydrated, context, myClosetItems, setContext, setRecommendations } =
    useStore();

  const [temperature, setTemperature] = useState<number>(18);
  const [weather, setWeather] = useState<WeatherCondition>("sunny");
  const [tpo, setTpo] = useState<TPO>("casual");
  const [notes, setNotes] = useState("");

  // 프로필 미작성이면 onboarding으로 강제 이동
  useEffect(() => {
    if (hydrated && !profile) router.replace("/onboarding");
  }, [hydrated, profile, router]);

  useEffect(() => {
    if (context) {
      setTemperature(context.temperature);
      setWeather(context.weather);
      setTpo(context.tpo);
      setNotes(context.notes ?? "");
    }
  }, [context]);

  const canSubmit = !!profile;

  const handleRun = () => {
    if (!profile) return;
    const ctx: ContextInput = {
      temperature,
      weather,
      tpo,
      notes: notes.trim() || undefined,
    };
    setContext(ctx);
    // 실제 내 옷장 아이템 기준으로 추천 생성.
    const recs = generateRecommendations({
      profile,
      ctx,
      closet: myClosetItems,
      topN: 3,
    });
    setRecommendations(recs);
    router.push("/result");
  };

  return (
    <>
      <StepHeader current="recommendation" />
      <main className="mx-auto max-w-3xl px-4 pb-24">
        <h1 className="text-2xl sm:text-3xl font-bold">오늘 어떤 날인가요?</h1>
        <p className="text-ink-500 mt-1 text-sm">
          {profile?.name ? `${profile.name}님의 옷장에서 ` : ""}점수가 가장 높은
          코디 3세트를 골라드릴게요.
        </p>

        {!profile && hydrated && (
          <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            먼저{" "}
            <LinkButton
              href="/onboarding"
              variant="ghost"
              className="!p-0 !inline underline"
            >
              프로필 작성
            </LinkButton>
            을 완료해주세요.
          </div>
        )}

        <section className="card p-5 sm:p-6 mt-6 space-y-7">
          {/* 기온 */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="temp" className="text-sm font-semibold">
                기온
              </label>
              <span className="text-sm font-semibold text-brand-700">
                {temperature}°C
              </span>
            </div>
            <input
              id="temp"
              type="range"
              min={-10}
              max={35}
              step={1}
              value={temperature}
              onChange={(e) => setTemperature(Number(e.target.value))}
              className="mt-3 w-full accent-brand-600"
            />
            <div className="flex justify-between text-[11px] text-ink-400 mt-1">
              <span>-10°C</span>
              <span>0</span>
              <span>15</span>
              <span>25</span>
              <span>35</span>
            </div>
          </div>

          {/* 날씨 */}
          <div>
            <p className="text-sm font-semibold">날씨</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {WEATHER_OPTIONS.map((w) => {
                const active = w.value === weather;
                return (
                  <button
                    key={w.value}
                    type="button"
                    onClick={() => setWeather(w.value)}
                    className={`pill ${active ? "pill-active" : "pill-idle"}`}
                  >
                    <span className="mr-1">{w.emoji}</span>
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* TPO */}
          <div>
            <p className="text-sm font-semibold">오늘의 일정 (TPO)</p>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TPO_OPTIONS.map((t) => {
                const active = t.value === tpo;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTpo(t.value)}
                    className={[
                      "rounded-xl border px-3 py-3 text-left transition-colors",
                      active
                        ? "bg-brand-50 border-brand-400 ring-1 ring-brand-400"
                        : "bg-white border-ink-200 hover:border-brand-400",
                    ].join(" ")}
                  >
                    <div className="text-2xl">{t.emoji}</div>
                    <p className="font-medium text-sm mt-1">{t.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 메모 (옵션) */}
          <div>
            <label htmlFor="notes" className="text-sm font-semibold">
              메모 <span className="text-ink-400 font-normal">(선택)</span>
            </label>
            <input
              id="notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="예: 점심 미팅 있음"
              className="mt-2 w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>
        </section>

        <div className="mt-6 flex justify-between">
          <LinkButton href="/" variant="ghost">
            ← 홈
          </LinkButton>
          <Button onClick={handleRun} disabled={!canSubmit}>
            ✨ 추천 받기
          </Button>
        </div>
      </main>
    </>
  );
}
