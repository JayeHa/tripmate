"use client";

import { Copy, LinkIcon } from "lucide-react";

import { useDisableTripShare, useTripShareToken } from "@/entities/trip";
import { copyText, sharedTravelogueUrl } from "@/features/trip/share-travelogue";
import { saveErrorText } from "@/shared/api/sync";
import { Button } from "@/shared/ui/button";

import { SettingsCard } from "./settings-card";

type ShareCardProps = {
  tripId: string;
  onToast: (text: string, detail?: string) => void;
};

/**
 * 여행기 공유 카드 — 켜진 링크가 있으면 주소 · 복사 · 「링크 끄기」, 없으면 「꺼져 있어요」.
 * 여기서는 끄기만 한다(다시 켜기 = 여행기의 「↗ 공유」 가 새 링크를 만든다). 읽기 전에는 그리지 않는다
 */
export function ShareCard({ tripId, onToast }: ShareCardProps) {
  const { data: token } = useTripShareToken(tripId);
  const disable = useDisableTripShare(tripId);
  if (token === undefined) return null;
  const url = token ? sharedTravelogueUrl(window.location.origin, token, null) : null;

  /** 주소 복사 — 클립보드가 막혀 있으면 실패를 알린다 */
  function copy(text: string) {
    copyText(Promise.resolve(text)).then(
      () => onToast("공유 링크를 복사했어요"),
      () => onToast("링크를 복사하지 못했어요"),
    );
  }

  /** 링크 끄기 — 그 링크는 바로 열리지 않는다 */
  function turnOff() {
    disable.mutate(undefined, {
      onSuccess: () => onToast("공유 링크를 껐어요", "다시 공유하면 새 링크가 만들어져요"),
      onError: (e) => onToast(saveErrorText(e, "링크를 끄지 못했어요. 다시 시도해 주세요")),
    });
  }

  return (
    <SettingsCard
      title="여행기 공유"
      description="링크를 받은 사람은 로그인 없이 여행기를 읽어요. 별점 · 글 · 사진 · 일행 이름까지 보여요."
    >
      {url ? (
        <>
          <p className="flex h-11 min-w-0 items-center gap-2 rounded-memo bg-surface-muted px-3.5 text-[13px] text-ink-700 lg:h-10.5 lg:px-3">
            <LinkIcon className="size-4 shrink-0 text-visited-text" />
            <span className="truncate">{url}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="chip"
              className="h-11 flex-1 gap-1.5 border-line text-[15px] font-bold text-ink-900 lg:h-10.5 lg:text-sm"
              onClick={() => copy(url)}
            >
              <Copy className="size-4.25 lg:size-4" />
              복사
            </Button>
            <Button
              variant="chip"
              disabled={disable.isPending}
              className="h-11 flex-1 border-line text-[15px] font-bold text-destructive lg:h-10.5 lg:text-sm"
              onClick={turnOff}
            >
              링크 끄기
            </Button>
          </div>
        </>
      ) : (
        <p className="text-[13px]/normal text-ink-450">
          공유 링크가 꺼져 있어요. 여행기에서 「↗ 공유」 를 누르면 새 링크가 만들어져요.
        </p>
      )}
    </SettingsCard>
  );
}
