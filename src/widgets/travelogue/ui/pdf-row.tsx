"use client";

import { saveErrorText } from "@/shared/api/sync";
import { cn } from "@/shared/lib/utils";

import { type PdfState, useTraveloguePdf } from "../model/use-travelogue-pdf";

type PdfRowProps = {
  tripId: string;
  /** 그날만이면 그 날(0부터), 여행기 전체면 null */
  day: number | null;
  onToast: (text: string) => void;
};

/**
 * 「📄 PDF로 내보내기」 — 표지 + 하루마다 새 쪽. 누르면 아래 진행 막대(6) · 「만드는 중 n%」 → 「✓ 저장됨」 + 토스트 「○○.pdf 를 저장했어요」.
 * 범위를 바꾸면 새로 그린다(부모의 key)
 */
export function PdfRow({ tripId, day, onToast }: PdfRowProps) {
  const pdf = useTraveloguePdf(tripId, day);
  const busy = pdf.state.kind === "busy";
  const sub = `${day === null ? "표지 + 하루마다 새 쪽" : `DAY ${day + 1}`} · A4 약 ${pdf.pages}쪽 · 영상은 표지 + QR`;

  /** 만들어 저장 — 실패하면 까닭을 알린다 */
  async function run() {
    try {
      const name = await pdf.exportPdf();
      onToast(`${name} 를 저장했어요`);
    } catch (e) {
      onToast(saveErrorText(e, "PDF를 만들지 못했어요. 다시 시도해 주세요"));
    }
  }

  return (
    <button
      type="button"
      disabled={busy || !pdf.ready}
      onClick={() => void run()}
      className={cn(
        "flex flex-col gap-2.5 rounded-[14px] border border-line p-3.5 text-left disabled:cursor-default",
        pdf.state.kind === "done" && "border-visited-line bg-[#F6FCF9]",
      )}
    >
      <span className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-status-wait-bg text-lg">
          📄
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-extrabold text-ink-900">PDF로 내보내기</span>
          <span className="text-xs/snug text-route-sub">{sub}</span>
        </span>
        <span className={cn("shrink-0 text-[13px] font-extrabold", CTA_TONE[pdf.state.kind])}>
          {ctaOf(pdf.state)}
        </span>
      </span>
      {pdf.state.kind === "busy" && (
        <span className="block h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <span
            className="block h-full bg-brand transition-[width] duration-250 ease-linear"
            style={{ width: `${pdf.state.pct}%` }}
          />
        </span>
      )}
    </button>
  );
}

/** 오른쪽 글 색 — 쉼은 파랑, 만드는 중은 회색, 저장됨은 초록 */
const CTA_TONE: Record<PdfState["kind"], string> = {
  idle: "text-brand",
  busy: "text-[#6B7280]",
  done: "text-visited-text",
};

/** 오른쪽 글 — 내보내기 · 만드는 중 n% · ✓ 저장됨 */
function ctaOf(state: PdfState) {
  if (state.kind === "busy") return `만드는 중 ${state.pct}%`;
  return state.kind === "done" ? "✓ 저장됨" : "내보내기";
}
