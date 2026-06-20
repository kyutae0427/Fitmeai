"use client";

import { useState } from "react";
import type { InfluencerLook } from "@/lib/types";
import { STYLE_LABEL } from "@/lib/constants";

interface Props {
  look: InfluencerLook;
  selected?: boolean;
  onClick?: () => void;
}

export function InfluencerLookCard({ look, selected, onClick }: Props) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = look.imageUrl && !imgFailed;

  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "group relative aspect-[3/4] w-full overflow-hidden rounded-2xl border transition-all text-left",
        selected
          ? "border-brand-500 ring-2 ring-brand-500 shadow-md"
          : "border-ink-200 hover:border-brand-400",
      ].join(" ")}
      aria-pressed={selected}
    >
      {showImage ? (
        // 사용자가 /public/influencers/ 에 사진을 직접 넣을 수 있도록 일반 <img>를 사용 (없으면 onError로 fallback).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={look.imageUrl}
          alt={look.name}
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            background: `linear-gradient(160deg, ${look.gradient.from} 0%, ${look.gradient.to} 100%)`,
          }}
          aria-hidden
        >
          <span className="text-7xl drop-shadow-sm">{look.emoji}</span>
        </div>
      )}

      {/* 글래스 오버레이: 이름 + 캡션 */}
      <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/70 via-black/35 to-transparent text-white">
        <p className="text-sm font-semibold leading-tight drop-shadow">
          {look.name}
        </p>
        <p className="text-[11px] opacity-90 mt-0.5 drop-shadow">{look.caption}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {look.styles.slice(0, 2).map((s) => (
            <span
              key={s}
              className="text-[10px] uppercase tracking-wide bg-white/20 backdrop-blur rounded-full px-1.5 py-0.5"
            >
              {STYLE_LABEL[s]}
            </span>
          ))}
        </div>
      </div>

      {/* 선택 체크 마크 */}
      {selected && (
        <div className="absolute top-2 right-2 h-7 w-7 rounded-full bg-brand-600 text-white flex items-center justify-center text-sm font-bold shadow-md">
          ✓
        </div>
      )}
    </button>
  );
}
