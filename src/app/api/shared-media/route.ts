import { type NextRequest, NextResponse } from "next/server";

import { routeError } from "@/shared/api/route-error";
import { createReadUrls as photoUrls } from "@/shared/api/storage/visit-photos";
import { createReadUrls as videoUrls } from "@/shared/api/storage/visit-videos";

/** 한 번에 서명하는 키 수 상한 — 여행기 하루치 사진(장소마다 10장)을 넉넉히 넘는다 */
const MAX_KEYS = 300;

type Body = { kind: "photo" | "video"; keys: string[] };

/**
 * 공유 링크(여행기)의 사진 · 영상 읽기 주소 — 로그인하지 않아도 부른다.
 * 서명은 부른 사람의 세션(비로그인이면 anon)으로 하므로 저장소 정책이 경계다: 켜진 공유 링크가 있는 여행의
 * 다녀온 곳 기록 사진 · 영상만 서명된다(`is_shared_media`, 0094). 그 밖의 키는 조용히 빠진다
 */
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Body | null;
  const keys = body?.keys;
  if (
    !body ||
    (body.kind !== "photo" && body.kind !== "video") ||
    !Array.isArray(keys) ||
    keys.length > MAX_KEYS ||
    !keys.every((k) => typeof k === "string")
  ) {
    return NextResponse.json({ error: "키를 확인해 주세요" }, { status: 400 });
  }
  try {
    const urls = await (body.kind === "photo" ? photoUrls(keys) : videoUrls(keys));
    return NextResponse.json({ urls });
  } catch (e) {
    return routeError(e, "사진을 불러오지 못했어요");
  }
}
