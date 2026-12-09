/* eslint-disable jsx-a11y/alt-text -- react-pdf 의 Image 는 PDF 안의 그림이라 alt 속성이 없다 */
import { Image, Text, View } from "@react-pdf/renderer";

import { videoClock, type VisitPhoto, visitVideoOf } from "@/entities/schedule-item";

import { PDF_CELL_HEIGHT } from "../../lib/pdf-plan";
import type { Entry } from "../../lib/travelogue";
import { PdfQr } from "./pdf-qr";
import { PDF_COLOR } from "./styles";

type PdfEntryProps = {
  entry: Entry;
  /** 사진 키 → 기기 안 주소. 못 받은 사진은 회색 칸 */
  photos: Readonly<Record<string, string>>;
  /** 영상 QR 에 넣을 그날의 공유 링크. 켜진 링크가 없으면 null — 「▶ 영상」 만 */
  dayLink: string | null;
};

/** 여행기 줄 하나 — 이동은 가운데 한 줄, 패스는 회색 한 줄, 다녀온 곳은 이름 · ★ · 글 · 사진 2열 */
export function PdfEntry({ entry, photos, dayLink }: PdfEntryProps) {
  if (entry.type === "move") {
    return (
      <Text style={{ fontSize: 9, color: PDF_COLOR.line, textAlign: "center" }}>
        ─ {entry.label} ─
      </Text>
    );
  }
  if (entry.type === "pass") {
    return (
      <View style={{ flexDirection: "row", gap: 6, alignItems: "baseline" }} wrap={false}>
        {entry.time && <Time text={entry.time} />}
        <Text style={{ fontSize: 11, color: PDF_COLOR.faint }}>
          패스 · {[entry.emoji, entry.name].filter(Boolean).join(" ")}
        </Text>
      </View>
    );
  }
  const captions = entry.photos.flatMap((p) => (p.caption ? [p.caption] : []));
  const [first, ...rest] = pairsOf(entry.photos);
  return (
    <View style={{ gap: 6 }}>
      {/* 이름 줄 · 글 · 첫 사진 줄은 한 덩어리 — 이름 줄이 쪽 끝에 홀로 남지 않게(minPresenceAhead 는 듣지 않았다) */}
      <View style={{ gap: 6 }} wrap={false}>
        <View style={{ flexDirection: "row", gap: 6, alignItems: "baseline" }}>
          {entry.time && <Time text={entry.time} />}
          <Text style={{ flex: 1, fontSize: 13, fontWeight: 800 }}>
            {[entry.emoji, entry.name].filter(Boolean).join(" ")}
          </Text>
          {entry.rating && (
            <Text style={{ fontSize: 10, fontWeight: 800, color: PDF_COLOR.star }}>
              ★ {entry.rating.average}
            </Text>
          )}
        </View>
        {entry.note && (
          <Text style={{ fontSize: 11, lineHeight: 1.55, color: PDF_COLOR.body }}>
            {entry.note}
          </Text>
        )}
        {first && <PhotoRow pair={first} photos={photos} dayLink={dayLink} />}
      </View>
      {rest.map((pair) => (
        <PhotoRow key={pair[0].id} pair={pair} photos={photos} dayLink={dayLink} />
      ))}
      {captions.length > 0 && (
        <Text style={{ fontSize: 9, color: PDF_COLOR.sub }}>{captions.join(" · ")}</Text>
      )}
    </View>
  );
}

type PhotoRowProps = Omit<PdfEntryProps, "entry"> & { pair: readonly VisitPhoto[] };

/** 사진 두 칸 한 줄(쪽 사이에서 자르지 않는다). 한 장이면 오른쪽은 비운다 */
function PhotoRow({ pair, photos, dayLink }: PhotoRowProps) {
  return (
    <View style={{ flexDirection: "row", gap: 4 }} wrap={false}>
      {pair.map((p) => (
        <PhotoCell key={p.id} photo={p} src={photos[p.photo_key]} dayLink={dayLink} />
      ))}
      {pair.length === 1 && <View style={{ flex: 1 }} />}
    </View>
  );
}

type TimeProps = { text: string };

/** 시각 「10:50」(9 · 회색) */
function Time({ text }: TimeProps) {
  return <Text style={{ fontSize: 9, fontWeight: 800, color: PDF_COLOR.faint }}>{text}</Text>;
}

type PhotoCellProps = { photo: VisitPhoto; src: string | undefined; dayLink: string | null };

/** 사진 칸 하나. 영상이면 표지 + 「▶ 영상 0:12」, 켜진 링크가 있으면 오른쪽 아래 QR */
function PhotoCell({ photo, src, dayLink }: PhotoCellProps) {
  const video = visitVideoOf(photo);
  return (
    <View
      style={{
        flex: 1,
        height: PDF_CELL_HEIGHT,
        borderRadius: 4,
        overflow: "hidden",
        backgroundColor: PDF_COLOR.muted,
      }}
    >
      {src && <Image src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
      {video && (
        <Text
          style={{
            position: "absolute",
            left: 6,
            bottom: 6,
            paddingVertical: 3,
            paddingHorizontal: 6,
            borderRadius: 4,
            backgroundColor: "rgba(17,17,17,0.7)",
            color: "#FFFFFF",
            fontSize: 9,
            fontWeight: 800,
          }}
        >
          ▶ 영상 {videoClock(video.duration)}
        </Text>
      )}
      {video && dayLink && (
        <View
          style={{
            position: "absolute",
            right: 6,
            bottom: 6,
            padding: 3,
            borderRadius: 3,
            backgroundColor: "#FFFFFF",
          }}
        >
          <PdfQr url={dayLink} size={44} />
        </View>
      )}
    </View>
  );
}

/** 사진을 두 장씩 묶는다(마지막이 한 장이면 한 장) */
function pairsOf<T>(list: readonly T[]): T[][] {
  return Array.from({ length: Math.ceil(list.length / 2) }, (_, i) => list.slice(i * 2, i * 2 + 2));
}
