/* eslint-disable jsx-a11y/alt-text -- react-pdf 의 Image 는 PDF 안의 그림이라 alt 속성이 없다 */
import {
  Defs,
  Image,
  LinearGradient,
  Page,
  Rect,
  Stop,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";

import type { PdfDay, PdfPlan } from "../../lib/pdf-plan";
import { PdfEntry } from "./pdf-entry";
import { PDF_COLOR, pdfStyles } from "./styles";

/** 표지 배경(흐려지는 파랑) 높이(pt) — A4(842)의 위 절반쯤 */
const BG_HEIGHT = 400;
/** 표지 여백(pt) */
const COVER_PAD = { top: 56, side: 48 };

/** 쪽 번호 「4 / 6」(오른쪽 아래, 쪽마다) */
function PageNumber() {
  return (
    <Text
      fixed
      style={pdfStyles.pageNumber}
      render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`}
    />
  );
}

type PdfCoverProps = { cover: PdfPlan["cover"]; photoSrc: string | undefined };

/** 표지 — 위에서 흐려지는 파랑 바탕, 「TRIPMATE · 여행기」 · 여행 이름 · 기간 · 일행, 대표 사진, 숫자 줄 */
export function PdfCover({ cover, photoSrc }: PdfCoverProps) {
  return (
    <Page
      size="A4"
      style={[
        pdfStyles.page,
        {
          paddingTop: COVER_PAD.top,
          paddingHorizontal: COVER_PAD.side,
          justifyContent: "space-between",
        },
      ]}
    >
      {/* 위에서 아래로 흐려지는 파랑(아래 끝은 흰색이라 경계가 없다). 절대 위치는 쪽 가장자리가 기준이다.
          쪽 위 400pt 만 — 아래 여백까지 닿으면 react-pdf 가 넘친 것으로 보고 그림만 첫 쪽에 두고 내용을 다음 쪽으로 민다 */}
      <Svg width={595} height={BG_HEIGHT} style={{ position: "absolute", top: 0, left: 0 }}>
        <Defs>
          <LinearGradient id="cover" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#EAF3FF" />
            <Stop offset="1" stopColor="#FFFFFF" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={595} height={BG_HEIGHT} fill="url(#cover)" />
      </Svg>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 11, fontWeight: 800, color: PDF_COLOR.brand, letterSpacing: 0.9 }}>
          TRIPMATE · 여행기
        </Text>
        <Text style={{ fontSize: 34, fontWeight: 800, letterSpacing: -0.7 }}>{cover.title}</Text>
        <Text style={{ fontSize: 13, color: PDF_COLOR.meta }}>{cover.meta}</Text>
      </View>
      <View
        style={{
          height: 360,
          borderRadius: 10,
          overflow: "hidden",
          backgroundColor: PDF_COLOR.muted,
        }}
      >
        {photoSrc && (
          <Image src={photoSrc} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </View>
      <View style={{ flexDirection: "row", gap: 26 }}>
        {cover.stats.map((s) => (
          <View key={s.label} style={{ gap: 2 }}>
            <Text style={{ fontSize: 18, fontWeight: 800 }}>{s.value}</Text>
            <Text style={{ fontSize: 10, color: PDF_COLOR.faint }}>{s.label}</Text>
          </View>
        ))}
      </View>
      <PageNumber />
    </Page>
  );
}

type PdfDayPageProps = {
  day: PdfDay;
  photos: Readonly<Record<string, string>>;
  dayLink: string | null;
};

/** 하루 — 새 쪽에서 시작. 날짜 머리(큰 번호 · DAY · 날짜 · 제목, 아래 2pt 선) → 줄들. 넘치면 다음 쪽으로 */
export function PdfDayPage({ day, photos, dayLink }: PdfDayPageProps) {
  return (
    <Page size="A4" style={pdfStyles.page}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingBottom: 10,
          borderBottomWidth: 2,
          borderBottomColor: PDF_COLOR.ink,
        }}
      >
        <Text style={{ fontSize: 34, fontWeight: 800, color: PDF_COLOR.brand, lineHeight: 1 }}>
          {day.number}
        </Text>
        <View style={{ gap: 2 }}>
          <Text
            style={{ fontSize: 10, fontWeight: 800, color: PDF_COLOR.brand, letterSpacing: 0.6 }}
          >
            {day.label}
          </Text>
          {day.title && <Text style={{ fontSize: 18, fontWeight: 800 }}>{day.title}</Text>}
        </View>
      </View>
      <View style={{ gap: 14, marginTop: 16 }}>
        {day.entries.length === 0 && (
          <Text style={{ fontSize: 11, color: PDF_COLOR.faint }}>아직 다녀온 곳이 없어요</Text>
        )}
        {day.entries.map((e) => (
          <PdfEntry key={e.id} entry={e} photos={photos} dayLink={dayLink} />
        ))}
      </View>
      <PageNumber />
    </Page>
  );
}
