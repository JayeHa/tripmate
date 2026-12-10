import { ImageResponse } from "next/og";

import { createReadUrls } from "@/shared/api/storage/visit-photos";
import { dateRangeLabel } from "@/shared/lib/days";
import { ogCoverPhoto, type SharedTravelogueData } from "@/widgets/travelogue";

import { readShared } from "./read-shared";

export const alt = "TripMate 여행기";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * 미리보기 글꼴 — Pretendard ExtraBold(OFL). ImageResponse 는 woff2 를 읽지 못해 정적 OTF 를 받는다.
 * 서버가 살아 있는 동안 한 번만 받는다(실패하면 다음 요청에서 다시)
 * @see https://github.com/orioncactus/pretendard
 */
const FONT_URL =
  "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/public/static/Pretendard-ExtraBold.otf";
let font: Promise<ArrayBuffer> | null = null;

/** 글꼴 파일 — 한 번 받은 것을 다시 쓴다 */
function fontData(): Promise<ArrayBuffer> {
  font ??= fetch(FONT_URL).then((res) => {
    if (!res.ok) throw new Error(`font ${res.status}`);
    return res.arrayBuffer();
  });
  font.catch(() => {
    font = null;
  });
  return font;
}

/**
 * 대표 사진 파일 — 부른 사람(메신저 · 비로그인)의 세션으로 서명하므로 저장소 정책이 경계다(켜진 공유의 다녀온 곳 사진만).
 * 그림 자체를 넣어 보내 서명 주소(1시간)가 끝나도 메신저에 저장된 미리보기가 깨지지 않는다. JPEG · PNG 가 아니면 넣지 않는다
 */
async function coverData(key: string): Promise<ArrayBuffer | null> {
  const url = (await createReadUrls([key]))[key];
  if (!url) return null;
  const res = await fetch(url, { cache: "no-store" });
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !/image\/(jpeg|png)/.test(type)) return null;
  return res.arrayBuffer();
}

type ImageProps = { params: Promise<{ token: string }> };

/**
 * 공유 링크 미리보기 그림(1200 × 630) — 대표 사진을 꽉 채우고 아래에 어둡게 「TRIPMATE · 여행기」 · 여행 이름 · 기간 · 사진 수.
 * 사진이 없으면 파랑 바탕에 글만. 꺼졌거나 없는 링크는 여행을 드러내지 않는 기본 그림
 */
export default async function Image({ params }: ImageProps) {
  const data = await readShared((await params).token).catch(() => null);
  const cover = data && ogCoverPhoto(data.items, data.photos);
  const [fontBuf, photo] = await Promise.all([
    fontData(),
    cover ? coverData(cover.photo_key).catch(() => null) : null,
  ]);
  return new ImageResponse(<OgCard data={data} photo={photo} />, {
    ...size,
    fonts: [{ name: "Pretendard", data: fontBuf, weight: 800, style: "normal" }],
    emoji: "noto",
  });
}

type OgCardProps = { data: SharedTravelogueData | null; photo: ArrayBuffer | null };

/** 미리보기 그림 내용 — 사진이 있으면 흰 글자(아래 어둡게), 없으면 파랑 바탕에 검은 글자 */
function OgCard({ data, photo }: OgCardProps) {
  const meta = data
    ? [
        dateRangeLabel(data.trip.start_date, data.trip.end_date),
        data.photos.length > 0 && `사진 ${data.photos.length}`,
      ].filter(Boolean)
    : [];
  const ink = photo ? "#FFFFFF" : "#111111";
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        fontFamily: "Pretendard",
        background: "linear-gradient(180deg, #EAF3FF 0%, #FFFFFF 70%)",
      }}
    >
      {photo && (
        <img
          // Satori 는 ArrayBuffer 를 그림 주소로 받는다(타입은 문자열뿐이라 맞춘다)
          src={photo as unknown as string}
          width={1200}
          height={630}
          alt=""
          style={{ position: "absolute", top: 0, left: 0, objectFit: "cover" }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: "160px 64px 56px",
          // Satori 는 "none" 을 받지 않아 사진이 없으면 속성을 뺀다
          ...(photo && {
            backgroundImage:
              "linear-gradient(180deg, rgba(17,17,17,0) 0%, rgba(17,17,17,0.72) 100%)",
          }),
        }}
      >
        <div style={{ fontSize: 28, color: photo ? "#CFE2FF" : "#3A8BFF", letterSpacing: 2 }}>
          TRIPMATE · 여행기
        </div>
        <div style={{ fontSize: 76, color: ink, letterSpacing: -1.5, lineHeight: 1.1 }}>
          {data ? data.trip.title : "TripMate 여행기"}
        </div>
        {meta.length > 0 && (
          <div style={{ fontSize: 32, color: photo ? "rgba(255,255,255,0.85)" : "#6B7280" }}>
            {meta.join(" · ")}
          </div>
        )}
      </div>
    </div>
  );
}
