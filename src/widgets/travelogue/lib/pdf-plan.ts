import type { CrewMember, VisitPhoto } from "@/entities/schedule-item";
import { nightsLabel } from "@/shared/lib/date-field";
import { dateRangeLabel, dayLabel } from "@/shared/lib/days";

import type { TravelogueTrip } from "./build";
import { type TravelogueDay, travelogueTotals } from "./travelogue";

/** PDF 의 하루(새 쪽) — 큰 번호 「03」 · 「DAY 3 · 11.2 (월)」 · 제목 · 줄들 */
export type PdfDay = Pick<TravelogueDay, "day" | "title" | "entries"> & {
  number: string;
  label: string;
};

/** PDF 한 권의 내용 — 표지 · 날들 · 받아야 할 사진 키 */
export type PdfPlan = {
  fileName: string;
  cover: {
    title: string;
    /** 「2026.10.31 - 11.4 · 4박 5일 · 정원 · 김동규」(혼자면 이름 없음) */
    meta: string;
    stats: { label: string; value: string }[];
    /** 표지 사진(그 범위의 첫 사진 · 영상 표지). 없으면 null */
    photo: VisitPhoto | null;
  };
  days: PdfDay[];
  /** 그릴 사진 · 영상 표지의 키(photo_key) — 중복 없이 */
  photoKeys: string[];
};

/**
 * 여행기 → PDF 한 권. 열린 날만(아직 안 간 날은 없다), day 가 있으면 그날만.
 * 표지 숫자는 그 범위로 다시 센다(「DAY 2만」 이면 그날의 다녀온 곳 · 사진 · 기록 · 별점)
 */
export function pdfPlan(
  trip: TravelogueTrip,
  allDays: readonly TravelogueDay[],
  members: readonly CrewMember[],
  day: number | null,
): PdfPlan {
  const days = allDays.filter((d) => d.open && (day === null || d.day === day));
  const totals = travelogueTotals(days);
  const media = days.flatMap((d) => d.entries.flatMap((e) => (e.type === "place" ? e.photos : [])));
  const meta = [
    dateRangeLabel(trip.start_date, trip.end_date),
    nightsLabel(trip.start_date, trip.end_date),
    members.length > 1 && members.map((m) => m.name).join(" · "),
  ].filter(Boolean);
  return {
    fileName: `${trip.title} 여행기${day === null ? "" : ` DAY ${day + 1}`}.pdf`,
    cover: {
      title: trip.title,
      meta: meta.join(" · "),
      stats: [
        { label: "다녀온 곳", value: String(totals.places) },
        { label: "사진", value: String(totals.media) },
        { label: "기록", value: String(totals.notes) },
        { label: "평균 별점", value: totals.average === null ? "–" : `★ ${totals.average}` },
      ],
      photo: media[0] ?? null,
    },
    days: days.map((d) => ({
      day: d.day,
      title: d.title,
      entries: d.entries,
      number: String(d.day + 1).padStart(2, "0"),
      label: `DAY ${d.day + 1} · ${dayLabel(trip.start_date, d.day)}`,
    })),
    photoKeys: [...new Set(media.map((p) => p.photo_key))],
  };
}

/** PDF 사진 칸 높이(pt) — 두 칸이 본문 폭(515)을 나눈다. 쪽 수 어림과 그리기가 함께 쓴다 */
export const PDF_CELL_HEIGHT = 168;
/** 하루 쪽의 본문 높이(pt) — A4 842 에서 위 40 · 아래 44 여백 */
const CONTENT_HEIGHT = 758;
/** 날짜 머리 + 아래 띄움(pt) */
const DAY_HEAD = 76;
/** 줄 사이(pt) */
const ENTRY_GAP = 14;
/** 글 한 줄에 들어가는 글자 수 · 줄 높이(11pt × 1.55) — 어림 */
const NOTE_CHARS = 55;
const NOTE_LINE = 17;

/** 줄 하나의 높이 어림 — 이동 · 패스는 한 줄, 다녀온 곳은 이름 + 글 + 사진 줄 */
function entryHeight(e: TravelogueDay["entries"][number]): number {
  if (e.type !== "place") return 12 + ENTRY_GAP;
  const rows = Math.ceil(e.photos.length / 2);
  const lines = e.note ? Math.ceil(e.note.length / NOTE_CHARS) : 0;
  return 18 + lines * NOTE_LINE + rows * (PDF_CELL_HEIGHT + 6) + ENTRY_GAP;
}

/** 쪽 수 어림 — 표지 + 날마다(새 쪽에서 시작, 사진 줄 · 글이 넘치면 쪽을 더한다) */
export function pdfPageEstimate(allDays: readonly TravelogueDay[], day: number | null): number {
  const days = allDays.filter((d) => d.open && (day === null || d.day === day));
  return days.reduce((n, d) => {
    const height = d.entries.reduce((h, e) => h + entryHeight(e), DAY_HEAD);
    return n + Math.max(1, Math.ceil(height / CONTENT_HEIGHT));
  }, 1);
}
