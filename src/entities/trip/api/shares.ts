import { createClient } from "@/shared/api/supabase/client";

/** 여행기 공유 링크의 켜진 토큰. 꺼져 있거나 만든 적이 없으면 null(멤버만 읽는다) */
export async function fetchTripShareToken(tripId: string): Promise<string | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("trip_shares")
    .select("token")
    .eq("trip_id", tripId)
    .eq("enabled", true)
    .maybeSingle();
  if (error) throw error;
  return data?.token ?? null;
}

/** 켜진 공유 링크의 토큰 — 없으면 새로 만든다. 둘러보기(익명)는 DB 가 거부한다 */
export async function createTripShare(tripId: string): Promise<string> {
  const supabase = createClient();
  const { data, error } = await supabase.rpc("create_trip_share", { p_trip_id: tripId });
  if (error) throw error;
  return data;
}

/** 공유 링크를 끈다 — 그 토큰은 다시 열리지 않고, 다시 공유하면 새 토큰이 생긴다 */
export async function disableTripShare(tripId: string): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.rpc("disable_trip_share", { p_trip_id: tripId });
  if (error) throw error;
}

/** 둘러보기(익명) 계정이라 거부됐는지 — assert_not_anonymous 의 오류 */
export function isAnonymousRejection(error: unknown): boolean {
  const message = (error as { message?: unknown } | null)?.message;
  return typeof message === "string" && message.includes("anonymous account");
}
