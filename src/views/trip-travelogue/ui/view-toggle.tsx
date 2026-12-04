import { Rows3, Square } from "lucide-react";

import { cn } from "@/shared/lib/utils";

import type { TravelogueMode } from "../model/use-travelogue-mode";

/** 두 칸 — 보기 · 이름 · 아이콘(일정 토글과 같은 말 · 같은 아이콘) */
const MODES = [
  { mode: "all", label: "이어서", Icon: Rows3 },
  { mode: "one", label: "하루씩", Icon: Square },
] as const;

type ViewToggleProps = { mode: TravelogueMode; onChange: (mode: TravelogueMode) => void };

/** 커버 아래 오른쪽 「이어서 | 하루씩」 — 회색 트랙(r10 · 안쪽 3) · 칸 30 · 고른 칸은 흰 바탕 + 그림자 */
export function ViewToggle({ mode, onChange }: ViewToggleProps) {
  return (
    <div
      role="group"
      aria-label="여행기 보기"
      className="mt-1.5 flex gap-0.5 self-end rounded-memo bg-surface-muted p-0.75"
    >
      {MODES.map(({ mode: m, label, Icon }) => (
        <button
          key={m}
          type="button"
          aria-pressed={m === mode}
          onClick={() => onChange(m)}
          className={cn(
            "flex h-7.5 items-center gap-1.25 rounded-button px-3 text-[13px] font-bold",
            m === mode
              ? "bg-white text-ink-900 shadow-[0_1px_3px_rgba(0,0,0,.08)]"
              : "text-ink-450",
          )}
        >
          <Icon className="size-3.5" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
