import Link from "next/link";

type Step = "onboarding" | "recommendation" | "result";

const STEPS: { key: Step; label: string; idx: number }[] = [
  { key: "onboarding", label: "프로필", idx: 1 },
  { key: "recommendation", label: "오늘", idx: 2 },
  { key: "result", label: "추천", idx: 3 },
];

export function StepHeader({ current }: { current: Step }) {
  const currentIdx = STEPS.find((s) => s.key === current)?.idx ?? 0;
  const showSettings = current !== "onboarding";

  return (
    <header className="mx-auto max-w-3xl px-4 pt-6 pb-4">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="font-bold tracking-tight text-ink-900 text-lg flex items-center gap-1.5 shrink-0"
        >
          <span className="inline-block w-2 h-2 rounded-full bg-brand-500" />
          FitmeAI
        </Link>
        <ol className="flex items-center gap-2 text-xs text-ink-500">
          {STEPS.map((s) => {
            const active = s.idx <= currentIdx;
            return (
              <li key={s.key} className="flex items-center gap-2">
                <span
                  className={[
                    "h-6 w-6 rounded-full flex items-center justify-center font-semibold text-[11px] border",
                    active
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white text-ink-400 border-ink-200",
                  ].join(" ")}
                >
                  {s.idx}
                </span>
                <span
                  className={
                    s.key === current
                      ? "text-ink-900 font-semibold"
                      : "hidden sm:inline"
                  }
                >
                  {s.label}
                </span>
              </li>
            );
          })}
        </ol>
        {showSettings ? (
          <div className="shrink-0 flex items-center gap-1">
            <Link
              href="/closet"
              className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-brand-600 px-2 py-1 rounded-lg hover:bg-white/60"
              title="내 옷장 보기"
            >
              <span aria-hidden>👔</span>
              <span className="hidden sm:inline">옷장</span>
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-brand-600 px-2 py-1 rounded-lg hover:bg-white/60"
              title="프로필 수정"
            >
              <span aria-hidden>⚙️</span>
              <span className="hidden sm:inline">설정</span>
            </Link>
          </div>
        ) : (
          <span className="w-6" aria-hidden />
        )}
      </div>
    </header>
  );
}
