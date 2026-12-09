"use client";

import { useState } from "react";

import { isAnonymousRejection, useCreateTripShare, useTrip } from "@/entities/trip";
import { saveErrorText } from "@/shared/api/sync";
import { useHeldWhileClosing, useOpenCount } from "@/shared/lib/use-dialog-state";
import { cn } from "@/shared/lib/utils";
import { Segmented } from "@/shared/ui/segmented";
import { SheetDialog } from "@/shared/ui/sheet-dialog";

import { canShare, copyText, sharedTravelogueUrl, shareLink } from "../lib/share-link";
import { PdfRow } from "./pdf-row";

type Scope = "all" | "day";

type TravelogueShareSheetProps = {
  tripId: string;
  open: boolean;
  /** 그날에서 열었으면 그 날(0부터) — 범위 「여행기 전체 | DAY 2만」 이 생기고 기본은 그날. 아니면 null */
  day: number | null;
  onClose: () => void;
  onToast: (text: string) => void;
};

/**
 * 「여행기 공유」 시트(모바일 바텀시트 · PC 가운데 창) — 범위 · 🔗 링크로 보내기 · 📄 PDF로 내보내기 · 안내.
 * 열 때마다 새로 그린다(범위 · 「✓ 복사됨」 이 지난 것으로 남지 않게)
 */
export function TravelogueShareSheet({ open, day, onClose, ...rest }: TravelogueShareSheetProps) {
  const count = useOpenCount(open);
  const heldDay = useHeldWhileClosing(open, day);
  return (
    <SheetDialog open={open} onClose={onClose} title="여행기 공유">
      <ShareBody key={count} day={heldDay} {...rest} />
    </SheetDialog>
  );
}

type ShareBodyProps = Omit<TravelogueShareSheetProps, "open" | "onClose">;

/** 시트 내용 — 범위(그날에서 열었을 때만) · 링크 줄 · PDF 줄 · 안내 */
function ShareBody({ tripId, day, onToast }: ShareBodyProps) {
  const [scope, setScope] = useState<Scope>(day === null ? "all" : "day");
  const shownDay = scope === "day" ? day : null;
  return (
    <div className="flex flex-col gap-4">
      {day !== null && (
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-bold text-ink-700">범위</span>
          <Segmented
            aria-label="공유 범위"
            fill
            value={scope}
            onChange={setScope}
            options={[
              { value: "all", label: "여행기 전체" },
              { value: "day", label: `DAY ${day + 1}만` },
            ]}
          />
        </div>
      )}
      <div className="flex flex-col gap-2">
        <LinkRow key={scope} tripId={tripId} day={shownDay} onToast={onToast} />
        <PdfRow key={`pdf-${scope}`} tripId={tripId} day={shownDay} onToast={onToast} />
      </div>
      <p className="text-xs/normal text-route-card-meta">
        링크는 별점 · 글 · 사진 · 일행 이름까지 그대로 보여요. 여행 설정 → 공유에서 언제든 링크를 끌
        수 있어요.
      </p>
    </div>
  );
}

/**
 * 🔗 링크로 보내기 — 누르면 링크를 복사하고 OS 공유창을 연다(없는 브라우저는 복사만). 켜진 링크가 없으면 이때 만든다.
 * 토큰은 누를 때마다 `create_trip_share` 로 받는다 — 일행이 다른 기기에서 끈 링크를 캐시에서 꺼내 보내지 않게(켜진 링크가 있으면 같은 토큰).
 * 복사되면 줄이 초록 「✓ 복사됨」. 범위를 바꾸면 새로 그린다(다른 주소라 다시 복사해야 한다)
 */
function LinkRow({ tripId, day, onToast }: ShareBodyProps) {
  // 공유창 제목 「○○ 여행기」 — 여는 화면들이 이미 읽은 여행
  const { data: trip } = useTrip(tripId);
  const create = useCreateTripShare(tripId);
  const [copied, setCopied] = useState(false);

  /** 지금 켜진 토큰(없으면 만든다) → 주소 */
  function urlPromise(): Promise<string> {
    return create.mutateAsync().then((t) => sharedTravelogueUrl(window.location.origin, t, day));
  }

  /** 복사 → 「✓ 복사됨」 · 토스트 → 공유창. 만들지 못했으면 까닭을 알린다 */
  async function send() {
    const url = urlPromise();
    try {
      await copyText(url);
    } catch {
      onToast(await failText(url));
      return;
    }
    setCopied(true);
    onToast(canShare() ? "링크를 복사했어요 · 보낼 앱을 골라요" : "링크를 복사했어요");
    shareLink(`${trip?.title ?? ""} 여행기`.trim(), await url);
  }

  const sub = `${day === null ? "여행기 전체를" : `DAY ${day + 1}만`} 보는 읽기 전용 링크 · 앱 없이 열려요`;
  return (
    <button
      type="button"
      disabled={create.isPending}
      onClick={() => void send()}
      className={cn(
        "flex items-center gap-3 rounded-[14px] border border-line p-3.5 text-left",
        copied && "border-visited-line bg-[#F6FCF9]",
      )}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-card bg-route-transit-soft text-lg">
        🔗
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-extrabold text-ink-900">링크로 보내기</span>
        <span className="text-xs/snug text-route-sub">{sub}</span>
      </span>
      <span
        className={cn(
          "shrink-0 text-[13px] font-extrabold",
          copied ? "text-visited-text" : "text-brand",
        )}
      >
        {ctaOf(copied, create.isPending)}
      </span>
    </button>
  );
}

/** 링크 줄 오른쪽 글 — 만드는 중 · 복사됨 · 복사 */
function ctaOf(copied: boolean, pending: boolean) {
  if (pending) return "만드는 중";
  return copied ? "✓ 복사됨" : "복사";
}

/** 복사 실패의 까닭 — 주소를 못 만들었으면(둘러보기 · 오프라인 · 서버) 그 까닭, 주소는 있는데 복사가 막혔으면 복사 실패 */
async function failText(url: Promise<string>): Promise<string> {
  try {
    await url;
    return "링크를 복사하지 못했어요";
  } catch (e) {
    if (isAnonymousRejection(e)) return "둘러보기에서는 공유 링크를 만들 수 없어요";
    return saveErrorText(e, "링크를 만들지 못했어요. 다시 시도해 주세요");
  }
}
