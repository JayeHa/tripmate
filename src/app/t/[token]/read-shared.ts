import { cache } from "react";

import { createClient } from "@/shared/api/supabase/server";
import type { SharedTravelogueData } from "@/widgets/travelogue";

/** 토큰의 여행기 재료 — 켜진 링크가 아니면 null. 메타데이터 · 화면 · 미리보기 그림이 한 요청에서 한 번만 읽게 묶는다 */
export const readShared = cache(async (token: string): Promise<SharedTravelogueData | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_shared_travelogue", { p_token: token });
  if (error) throw error;
  return data as SharedTravelogueData | null;
});
