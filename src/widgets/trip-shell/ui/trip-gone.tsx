import { MapPinOff } from "lucide-react";
import Link from "next/link";

import { NAV } from "@/shared/lib/nav-transition";
import { Button } from "@/shared/ui/button";
import { EmptyState } from "@/shared/ui/empty-state";

/** 볼 수 없는 여행의 화면 — 뼈대에 머무는 대신 안내와 「내 여행」 링크 */
export function TripGone() {
  return (
    <EmptyState
      icon={MapPinOff}
      title="볼 수 없는 여행이에요"
      description="여행이 지워졌거나, 이 여행의 일행이 아니에요."
      action={
        <Button
          variant="outline"
          size="form"
          nativeButton={false}
          render={<Link href="/trips" transitionTypes={NAV.back} />}
        >
          내 여행으로
        </Button>
      }
      className="flex-1 justify-center py-20"
    />
  );
}
