import type { Metadata } from "next";
import { cache, Suspense } from "react";

import { createClient } from "@/shared/api/supabase/server";
import { PageTransition } from "@/shared/ui/page-transition";
import { SharedTravelogueView } from "@/views/trip-travelogue";
import type { SharedTravelogueData } from "@/widgets/travelogue";

/** 토큰의 여행기 재료 — 켜진 링크가 아니면 null. 메타데이터와 화면이 한 번만 읽게 묶는다 */
const readShared = cache(async (token: string): Promise<SharedTravelogueData | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_shared_travelogue", { p_token: token });
  if (error) throw error;
  return data as SharedTravelogueData | null;
});

/** 여행 이름의 여행기. 검색에는 올리지 않는다(링크를 받은 사람만) */
export async function generateMetadata({ params }: PageProps<"/t/[token]">): Promise<Metadata> {
  const data = await readShared((await params).token);
  return {
    title: data ? `${data.trip.title} 여행기` : "여행기",
    description: data ? "TripMate 로 쓴 여행 기록이에요" : undefined,
    robots: { index: false, follow: false },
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
