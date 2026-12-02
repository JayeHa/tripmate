import Link from "next/link";

import { NAV } from "@/shared/lib/nav-transition";

type TraveloguePillProps = {
  tripId: string;
};

/**
 * 지난 여행 행의 「📖 여행기」 — 「⋯」 왼쪽. 행(여행 홈 링크)과 나란한 따로의 링크라 누르면 바로 여행기로 간다.
 * 32 높이 · 둥근 16 · 회색 테두리
 */
export function TraveloguePill({ tripId }: TraveloguePillProps) {
  return (
    <Link
      href={`/trips/${tripId}/travelogue`}
      transitionTypes={NAV.forward}
      className="flex h-8 shrink-0 items-center gap-1 rounded-[16px] border border-line px-2.75 text-[13px] font-extrabold whitespace-nowrap text-ink-900 hover:bg-surface-sunken lg:px-3"
    >
      📖 여행기
    </Link>
  );
}
