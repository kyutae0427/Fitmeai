"use client";

import { useState } from "react";
import type { PartnerProduct, PartnerProductRecommendation } from "@/lib/types";
import { CATEGORIES } from "@/lib/constants";

const CATEGORY_LABEL = Object.fromEntries(
  CATEGORIES.map((c) => [c.value, c.label]),
) as Record<string, string>;

const KRW = new Intl.NumberFormat("ko-KR");

export function PartnerProductCard({
  rec,
  purchased = false,
  onBuy,
}: {
  rec: PartnerProductRecommendation;
  purchased?: boolean;
  onBuy?: (product: PartnerProduct) => void;
}) {
  const { product: p, reason } = rec;
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = p.imageUrl && !imgFailed;

  return (
    <article className="card overflow-hidden flex flex-col">
      <div className="relative aspect-[4/5] bg-ink-50">
        {showImage ? (
          // 사용자가 /public/partners/<id>.jpg 를 직접 넣을 수 있도록 일반 <img> 사용 (없으면 fallback).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.imageUrl}
            alt={p.name}
            className="absolute inset-0 h-full w-full object-cover"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: `linear-gradient(160deg, ${p.gradient.from} 0%, ${p.gradient.to} 100%)`,
            }}
            aria-hidden
          >
            <span className="text-6xl drop-shadow-sm">{p.emoji}</span>
          </div>
        )}
        <span className="absolute top-2 left-2 text-[10px] uppercase tracking-wider bg-white/90 text-ink-700 px-2 py-0.5 rounded-full font-semibold">
          {CATEGORY_LABEL[p.category] ?? p.category}
        </span>
      </div>

      <div className="p-3 flex-1 flex flex-col">
        <p className="text-[10px] uppercase tracking-wider text-brand-700 font-bold">
          {p.brand}
        </p>
        <h3 className="mt-0.5 font-semibold text-ink-900 text-sm leading-tight">
          {p.name}
        </h3>
        <p className="mt-1 text-xs text-ink-500">{reason}</p>
        <div className="mt-auto pt-3 flex items-center justify-between">
          <p className="text-sm font-bold text-ink-900">
            ₩{KRW.format(p.price)}
          </p>
          {purchased ? (
            <span className="text-xs text-emerald-700 font-semibold">
              내 옷장에 추가됨
            </span>
          ) : (
            <button
              type="button"
              onClick={() => {
                onBuy?.(p);
                if (p.productUrl) window.open(p.productUrl, "_blank");
              }}
              className="text-xs text-brand-600 hover:text-brand-700 font-semibold"
            >
              구매 + 옷장추가 →
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
