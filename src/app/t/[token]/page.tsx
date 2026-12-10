import type { Metadata } from "next";
import { Suspense } from "react";

import { PageTransition } from "@/shared/ui/page-transition";
import { SharedTravelogueView } from "@/views/trip-travelogue";

import { readShared } from "./read-shared";

/** 여행 이름의 여행기. 검색에는 올리지 않는다(링크를 받은 사람만) */
export async function generateMetadata({ params }: PageProps<"/t/[token]">): Promise<Metadata> {
  const data = await readShared((await params).token);
  return {
    title: data ? `${data.trip.title} 여행기` : "여행기",
    description: data ? "TripMate 로 쓴 여행 기록이에요" : undefined,
    robots: { index: false, follow: false },
    // 미리보기 그림은 옆의 opengraph-image 가 만든다 — 큰 그림 카드로
    twitter: { card: "summary_large_image" },
  };
}

/** 공유 링크로 보는 여행기 — 로그인 없이. 꺼졌거나 없는 링크면 안내만 */
export default async function Page({ params }: PageProps<"/t/[token]">) {
  const { token } = await params;
  const data = await readShared(token);
  return (
    <PageTransition>
      {data ? (
        // 그날 읽기는 검색값 ?day= 로 고른다
        <Suspense>
          <SharedTravelogueView token={token} data={data} />
        </Suspense>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-24 text-center">
          <p className="text-lg font-extrabold text-ink-900">열 수 없는 링크예요</p>
          <p className="text-sm text-route-card-meta">링크가 꺼졌거나 주소가 바뀌었어요</p>
        </main>
      )}
    </PageTransition>
  );
}
