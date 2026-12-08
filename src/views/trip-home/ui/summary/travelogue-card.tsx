/* eslint-disable @next/next/no-img-element -- 서명 주소 썸네일이라 이미지 최적화를 거치지 않는다 */
"use client";

import { Share2 } from "lucide-react";
import Link from "next/link";

import { useVisitPhotoUrls, type VisitPhoto } from "@/entities/schedule-item";
import { useTravelogueShare } from "@/features/trip/share-travelogue";
import { NAV } from "@/shared/lib/nav-transition";
import { cn } from "@/shared/lib/utils";
import type { TravelogueHighlight } from "@/widgets/travelogue";

import { BoardCard } from "./board-card";

type TravelogueCardProps = {
  tripId: string;
  highlight: TravelogueHighlight;
  layout: "mobile" | "pc";
};

/**
 * 여행 후 상태판 「여행기」 — 머리 「사진 24 · 기록 8」 + 「전체 보기」, 콜라주(왼쪽 큰 칸 = 맨 앞, 오른쪽 아래 「+n」),
 * 대표 글 한 줄, 「베스트 ★4.5」 + 장소, 「📖 여행기 보기」(여행기 목록) + 「공유」(공유 시트, 여행기 전체)
 */
export function TravelogueCard({ tripId, highlight, layout }: TravelogueCardProps) {
  const share = useTravelogueShare();
  const href = `/trips/${tripId}/travelogue`;
  const count = [
    highlight.media > 0 && `사진 ${highlight.media}`,
    highlight.notes > 0 && `기록 ${highlight.notes}`,
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <BoardCard title="여행기" count={count} link={{ label: "전체 보기", href }} layout={layout}>
      <Collage tripId={tripId} href={href} photos={highlight.collage} more={highlight.more} />
      {(highlight.line || highlight.best) && (
        <div className="flex flex-col gap-1">
          {highlight.line && (
            <p className="truncate text-[13px] text-ink-700">“{highlight.line}”</p>
          )}
          {highlight.best && (
            <p className="flex min-w-0 items-center gap-1.5 text-xs text-ink-400">
              <span className="shrink-0 rounded-pill-sm bg-[#FFF7E0] px-1.5 py-0.5 text-[11px] font-extrabold text-my-star-text">
                베스트 ★{highlight.best.average}
              </span>
              <span className="truncate">{highlight.best.name}</span>
            </p>
          )}
        </div>
      )}
      <div className="flex gap-2">
        <Link
          href={href}
          transitionTypes={NAV.forward}
          className="flex h-11 flex-1 items-center justify-center rounded-button bg-ink-900 text-sm font-extrabold text-white"
        >
          📖 여행기 보기
        </Link>
        {share && (
          <button
            type="button"
            onClick={() => share(null)}
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-button border border-line-strong bg-white px-4 text-sm font-extrabold text-ink-900"
          >
            <Share2 className="size-4.25" />
            공유
          </button>
        )}
      </div>
    </BoardCard>
  );
}

type CollageProps = { tripId: string; href: string; photos: VisitPhoto[]; more: number };

/** 칸 수에 따른 격자 — 1장은 한 칸, 2장은 큰 칸 + 오른쪽 한 칸, 3장은 큰 칸 + 오른쪽 위 · 아래 */
const GRID = ["", "grid-cols-1", "grid-cols-[2fr_1fr]", "grid-cols-[2fr_1fr]"];

/** 큰 칸은 원본(썸네일 192 는 흐리다), 작은 칸은 썸네일 */
const keyOf = (p: VisitPhoto, i: number) => (i === 0 ? p.photo_key : p.thumb_key);

/** 콜라주 — 74 두 줄 · 3 간격 · r12. 사진이 없으면 그리지 않는다 */
function Collage({ tripId, href, photos, more }: CollageProps) {
  const { data: urls = {} } = useVisitPhotoUrls(tripId, photos.map(keyOf));
  if (photos.length === 0) return null;
  return (
    <Link
      href={href}
      transitionTypes={NAV.forward}
      aria-label="여행기 사진"
      className={cn(
        "grid grid-rows-[74px_74px] gap-0.75 overflow-hidden rounded-card",
        GRID[photos.length],
      )}
    >
      {photos.map((p, i) => (
        <span
          key={p.id}
          className={cn(
            "relative overflow-hidden bg-surface-muted",
            // 첫 칸 · 2장일 때 오른쪽 칸은 두 줄을 다 쓴다
            (i === 0 || photos.length === 2) && "row-span-2",
          )}
        >
          {urls[keyOf(p, i)] && (
            <img src={urls[keyOf(p, i)]} alt="" className="size-full object-cover" />
          )}
          {i === 2 && more > 0 && (
            <span className="absolute inset-0 flex items-center justify-center bg-[rgba(17,17,17,.45)] text-[15px] font-extrabold text-white">
              +{more}
            </span>
          )}
        </span>
      ))}
    </Link>
  );
}
