"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button, LinkButton } from "@/components/Button";
import { InfluencerLookCard } from "@/components/InfluencerLookCard";
import { StepHeader } from "@/components/StepHeader";
import {
  AGE_GROUPS,
  BODY_SHAPES_BY_GENDER,
  GENDERS,
  SKIN_TONES,
  STYLE_PREFERENCES,
  normalizeBodyShape,
} from "@/lib/constants";
import {
  INFLUENCER_LOOKS,
  filterLooksForProfile,
} from "@/lib/influencerLooks";
import { deriveStylePreferences } from "@/lib/recommendation";
import { useStore } from "@/lib/store";
import type {
  AgeGroup,
  BodyShape,
  Gender,
  SkinTone,
  StylePreference,
  UserProfile,
} from "@/lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, setProfile } = useStore();

  // 이 페이지에 들어올 때 이미 프로필이 있었는지 (수정 모드 판별)
  const [wasEditMode, setWasEditMode] = useState<boolean | null>(null);

  const [name, setName] = useState("");
  const [gender, setGender] = useState<Gender>("neutral");
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("20s");
  const [bodyShape, setBodyShape] = useState<BodyShape>("regular");
  const [skinTone, setSkinTone] = useState<SkinTone>("neutral");
  const [styles, setStyles] = useState<StylePreference[]>([]);
  const [selectedLookIds, setSelectedLookIds] = useState<string[]>([]);
  // 사용자가 칩을 직접 건드렸는지: 룩 선택으로 자동 채우기를 덮어쓰지 않게.
  const [stylesManuallyEdited, setStylesManuallyEdited] = useState(false);

  // 진입 시 1회만 모드 결정 + 기존 값 채우기
  useEffect(() => {
    if (wasEditMode !== null) return;
    if (profile) {
      setName(profile.name);
      setGender(profile.gender);
      setAgeGroup(profile.ageGroup);
      // 과거 “curvy” 등 더 이상 유효하지 않은 값 정정
      setBodyShape(normalizeBodyShape(profile.bodyShape, profile.gender));
      setSkinTone(profile.skinTone);
      setStyles(profile.stylePreferences);
      setSelectedLookIds(profile.selectedLookIds);
      setWasEditMode(true);
    } else {
      setWasEditMode(false);
    }
  }, [profile, wasEditMode]);

  // 성별 변경 시 현재 체형이 새 옵션에 없으면 자동 정정
  useEffect(() => {
    setBodyShape((prev) => normalizeBodyShape(prev, gender));
  }, [gender]);

  const visibleBodyShapes = useMemo(
    () => BODY_SHAPES_BY_GENDER[gender],
    [gender],
  );

  // 룩 선택이 바뀌면 (사용자가 칩을 직접 건드리지 않았을 때만) 자동으로 stylePreferences 갱신
  useEffect(() => {
    if (stylesManuallyEdited) return;
    if (selectedLookIds.length === 0) return;
    const derived = deriveStylePreferences(selectedLookIds, INFLUENCER_LOOKS);
    setStyles(derived);
  }, [selectedLookIds, stylesManuallyEdited]);

  const visibleLooks = useMemo(
    () => filterLooksForProfile(INFLUENCER_LOOKS, gender, ageGroup),
    [gender, ageGroup],
  );

  const toggleLook = (id: string) =>
    setSelectedLookIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );

  const toggleStyle = (s: StylePreference) => {
    setStylesManuallyEdited(true);
    setStyles((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s],
    );
  };

  const canSubmit = name.trim().length > 0;

  const handleSubmit = () => {
    const next: UserProfile = {
      name: name.trim(),
      gender,
      ageGroup,
      bodyShape,
      skinTone,
      stylePreferences: styles,
      selectedLookIds,
    };
    setProfile(next);
    if (wasEditMode) {
      router.back();
    } else {
      router.push("/recommendation");
    }
  };

  return (
    <>
      <StepHeader current="onboarding" />
      <main className="mx-auto max-w-3xl px-4 pb-24">
        <h1 className="text-2xl sm:text-3xl font-bold">
          {wasEditMode ? "프로필 수정" : "처음 한 번만 알려주세요"}
        </h1>
        <p className="text-ink-500 mt-1 text-sm">
          {wasEditMode
            ? "값은 언제든 다시 바꿀 수 있어요. 추천에 바로 반영됩니다."
            : "이 정보는 처음 한 번만 받고 저장됩니다. 매번 추천할 때마다 다시 묻지 않아요."}
        </p>

        <section className="card p-5 sm:p-6 mt-6 space-y-7">
          {/* 이름 */}
          <div>
            <label htmlFor="name" className="text-sm font-semibold text-ink-900">
              이름 또는 닉네임
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 지윤"
              className="mt-2 w-full rounded-xl border border-ink-200 px-3 py-2.5 text-sm focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* 성별 */}
          <div>
            <p className="text-sm font-semibold">성별</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {GENDERS.map((g) => {
                const active = g.value === gender;
                return (
                  <button
                    key={g.value}
                    type="button"
                    onClick={() => setGender(g.value)}
                    className={[
                      "rounded-xl border px-3 py-3 text-center transition-colors",
                      active
                        ? "bg-brand-50 border-brand-400 ring-1 ring-brand-400"
                        : "bg-white border-ink-200 hover:border-brand-400",
                    ].join(" ")}
                  >
                    <div className="text-2xl">{g.emoji}</div>
                    <p className="font-medium text-sm mt-1">{g.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 나이대 */}
          <div>
            <p className="text-sm font-semibold">나이대</p>
            <div className="mt-2 grid grid-cols-5 gap-2">
              {AGE_GROUPS.map((a) => {
                const active = a.value === ageGroup;
                return (
                  <button
                    key={a.value}
                    type="button"
                    onClick={() => setAgeGroup(a.value)}
                    className={[
                      "rounded-xl border px-2 py-2.5 text-center transition-colors text-sm",
                      active
                        ? "bg-brand-50 border-brand-400 ring-1 ring-brand-400 font-semibold"
                        : "bg-white border-ink-200 hover:border-brand-400",
                    ].join(" ")}
                  >
                    {a.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 체형 (성별별 다른 옵션) */}
          <div>
            <p className="text-sm font-semibold">
              체형{" "}
              <span className="text-ink-400 font-normal">
                ({gender === "male" ? "남성" : gender === "female" ? "여성" : "공용"} 기준)
              </span>
            </p>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-5 gap-2">
              {visibleBodyShapes.map((b) => {
                const active = b.value === bodyShape;
                return (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => setBodyShape(b.value)}
                    className={[
                      "rounded-xl border px-3 py-3 text-left transition-colors",
                      active
                        ? "bg-brand-50 border-brand-400 ring-1 ring-brand-400"
                        : "bg-white border-ink-200 hover:border-brand-400",
                    ].join(" ")}
                  >
                    <p className="font-medium text-sm">{b.label}</p>
                    <p className="text-[11px] text-ink-500 mt-0.5">{b.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 피부톤 */}
          <div>
            <p className="text-sm font-semibold">피부톤</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {SKIN_TONES.map((t) => {
                const active = t.value === skinTone;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setSkinTone(t.value)}
                    className={[
                      "rounded-xl border px-3 py-3 text-left transition-colors",
                      active
                        ? "bg-brand-50 border-brand-400 ring-1 ring-brand-400"
                        : "bg-white border-ink-200 hover:border-brand-400",
                    ].join(" ")}
                  >
                    <p className="font-medium text-sm">{t.label}</p>
                    <p className="text-[11px] text-ink-500 mt-0.5">{t.hint}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 인플루언서 룩 갤러리 */}
        <section className="card p-5 sm:p-6 mt-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">
                마음에 드는 룩을 골라주세요
              </h2>
              <p className="text-xs text-ink-500 mt-0.5">
                {gender === "neutral"
                  ? "전체 룩"
                  : gender === "female"
                    ? "여성"
                    : "남성"}{" "}
                · {AGE_GROUPS.find((a) => a.value === ageGroup)?.label} 기준 ·
                3장 정도 추천
              </p>
            </div>
            <p className="text-xs text-ink-500">
              <span className="font-semibold text-ink-900">
                {selectedLookIds.length}
              </span>
              개 선택됨
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {visibleLooks.map((look) => (
              <InfluencerLookCard
                key={look.id}
                look={look}
                selected={selectedLookIds.includes(look.id)}
                onClick={() => toggleLook(look.id)}
              />
            ))}
          </div>

          {/* 도출된 스타일 칩 (보정 가능) */}
          <div className="mt-6">
            <p className="text-sm font-semibold">
              스타일 선호{" "}
              <span className="text-ink-400 font-normal">
                {styles.length > 0 && !stylesManuallyEdited
                  ? "(룩 선택에서 자동 도출됨, 직접 보정 가능)"
                  : "(직접 선택)"}
              </span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {STYLE_PREFERENCES.map((s) => {
                const active = styles.includes(s.value);
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => toggleStyle(s.value)}
                    className={`pill ${active ? "pill-active" : "pill-idle"}`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <div className="mt-6 flex items-center justify-between gap-3">
          {wasEditMode ? (
            <Button variant="ghost" onClick={() => router.back()}>
              ← 취소
            </Button>
          ) : (
            <LinkButton href="/" variant="ghost">
              ← 처음으로
            </LinkButton>
          )}
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            {wasEditMode ? "변경사항 저장" : "다음: 추천 받기 →"}
          </Button>
        </div>
      </main>
    </>
  );
}
