/* eslint-disable @next/next/no-img-element -- 서명 주소 썸네일이라 이미지 최적화를 거치지 않는다 */
import Link from "next/link";

import { NAV } from "@/shared/lib/nav-transition";
import { cn } from "@/shared/lib/utils";

import type { DayRecord } from "../../lib/day-record";

type TravelogueButtonProps = {
  href: string;
  done: number;
  photos: number;
};

/**
 * 기록 모드 day 머리의 「📖 여행기로 보기 · 지금까지 n곳 · 📷 n ›」 — 그날 읽기로 간다.
 * 「↗ 공유」 는 공유 시트를 만들 때 옆에 붙인다
 */
export function TravelogueButton({ href, done, photos }: TravelogueButtonProps) {
  const sub = [`지금까지 ${done}곳`, photos > 0 && `📷 ${photos}`].filter(Boolean).join(" · ");
  return (
    <Link
      href={href}
      transitionTypes={NAV.forward}
      className="flex h-10 items-center justify-center gap-1.5 rounded-memo bg-white px-3 text-sm font-extrabold text-ink-900 shadow-[inset_0_0_0_1px_var(--color-line)] lg:h-9"
    >
      📖 여행기로 보기
      <span className="truncate text-xs font-medium text-route-card-meta">· {sub}</span>
      <span aria-hidden="true" className="text-route-card-meta">
        ›
      </span>
    </Link>
  );
}

type DayEndCardProps = {
  day: number;
  /** 여행 중 오늘 — 「DAY 3 · 오늘의 기록」 */
  today: boolean;
  /** 그날 제목(하루 요약). 없으면 「day 3」 */
  title: string | null;
  rec: DayRecord;
  href: string;
  /** 썸네일 키 → 읽기 주소 */
  thumbUrls: Readonly<Record<string, string>>;
  className?: string;
};

/**
 * 하루 끝 카드 — 그날 기록(사진 · 글)이 있을 때 목록 맨 아래에, 그날을 다 체크했으면 day 머리에도.
 * 윗줄 색은 다 체크면 초록, 아니면 파랑. 사진은 4칸, 5장 이상이면 넷째 칸에 「+n」. 버튼은 「📖 여행기로 보기」 하나(공유는 나중)
 */
export function DayEndCard({
  day,
  today,
  title,
  rec,
  href,
  thumbUrls,
  className,
}: DayEndCardProps) {
  const name = title || `day ${day + 1}`;
  const counts = [
    `📷 ${rec.photos}`,
    `📝 ${rec.notes}`,
    `⭐ ${rec.rated}`,
    rec.passed > 0 && `패스 ${rec.passed}`,
  ].filter(Boolean);
  return (
    <section
      aria-label={`day ${day + 1} 기록`}
      className={cn(
        "flex flex-col gap-3 rounded-[16px] bg-white p-4 shadow-[0_0_0_1px_var(--color-divider),0_4px_14px_rgba(0,0,0,.06)]",
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <span
          className={cn(
            "text-xs font-extrabold",
            rec.allChecked ? "text-visited-text" : "text-brand",
          )}
        >
          {today ? `DAY ${day + 1} · 오늘의 기록` : `DAY ${day + 1}의 기록`}
        </span>
        <h3 className="text-lg font-extrabold text-ink-900">
          {rec.allChecked
            ? `${name} 끝! ${rec.done}곳 다녀왔어요`
            : `${name}, 여기까지 ${rec.done}곳`}
        </h3>
        <span className="text-xs text-route-card-meta">{counts.join(" · ")}</span>
      </div>
      <DayEndPhotos rec={rec} thumbUrls={thumbUrls} />
      <Link
        href={href}
        transitionTypes={NAV.forward}
        className="flex h-11 items-center justify-center rounded-memo bg-ink-900 text-sm font-extrabold text-white"
      >
        📖 여행기로 보기
      </Link>
    </section>
  );
}

type DayEndPhotosProps = Pick<DayEndCardProps, "rec" | "thumbUrls">;

/** 하루 끝 카드의 사진 4칸(64 · 4 간격 · 묶음 r10). 사진이 없으면 줄이 없다 */
function DayEndPhotos({ rec, thumbUrls }: DayEndPhotosProps) {
  const shown = rec.media.slice(0, 4);
  if (shown.length === 0) return null;
  const more = rec.media.length - shown.length;
  return (
    <div
      role="img"
      aria-label={`사진 ${rec.media.length}장`}
      className="grid h-16 grid-cols-4 gap-1 overflow-hidden rounded-memo"
    >
      {shown.map((p, i) => (
        <span key={p.id} className="relative overflow-hidden bg-surface-muted">
          {thumbUrls[p.thumb_key] && (
            <img src={thumbUrls[p.thumb_key]} alt="" className="size-full object-cover" />
          )}
          {i === 3 && more > 0 && (
            <span className="absolute inset-0 flex items-center justify-center bg-[rgba(17,17,17,.45)] text-[15px] font-extrabold text-white">
              +{more}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
