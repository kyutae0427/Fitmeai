"use client";

import { useState } from "react";
import type { ClosetItem } from "@/lib/types";
import { getBrandForItem, getItemVisual } from "@/lib/itemVisuals";

interface Props {
  item: ClosetItem;
  selected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}

export function ItemCard({ item, selected, onClick, compact }: Props) {
  const interactive = typeof onClick === "function";
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(item.imageUrl) && !imgFailed;
  const visual = getItemVisual(item);
  const brand = getBrandForItem(item);

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!interactive}
      className={[
        "card text-left w-full transition-all",
        compact ? "p-3" : "p-4",
        interactive
          ? "hover:-translate-y-0.5 hover:border-brand-400 cursor-pointer"
          : "cursor-default",
        selected
          ? "ring-2 ring-brand-500 border-brand-400 bg-brand-50/60"
          : "",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <div
          className={[
            "relative overflow-hidden flex items-center justify-center rounded-xl border border-ink-200/60",
            compact ? "h-12 w-12 text-2xl" : "h-16 w-16 text-3xl",
          ].join(" ")}
          style={
            showImage
              ? undefined
              : {
                  background: `linear-gradient(155deg, ${visual.gradientFrom} 0%, ${visual.gradientTo} 100%)`,
                }
          }
          aria-hidden
        >
          {showImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt={item.name}
              className="absolute inset-0 h-full w-full object-cover"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <span>{visual.icon}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] uppercase tracking-wider text-brand-700 font-bold truncate">
            {brand}
          </p>
          <p className="font-semibold text-ink-900 truncate">{item.name}</p>
          <p className="text-xs text-ink-500 mt-0.5">{item.color}</p>
        </div>
      </div>
    </button>
  );
}
