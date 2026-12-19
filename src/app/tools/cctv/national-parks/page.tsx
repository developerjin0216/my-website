import type { Metadata } from "next";
import Link from "next/link";
import ParkViewer from "@/components/tools/ParkViewer";
import CoupangProducts from "@/components/CoupangProducts";
import { PARK_CAMS, PARK_SOURCE_URL } from "@/data/cctvParks";
import { HIGHWAYS } from "@/data/cctvHighwayList";
import { robotsFor } from "@/lib/indexPolicy";
import { CONTACT_EMAIL, ROOT_SITE_NAME, ROOT_URL } from "@/lib/site";

// 국립공원 실시간 CCTV — 단풍(10~11월)·눈꽃(12~2월)·새해 일출 때 산 정상과 해안 상황을 보는 페이지.
// [road] 와 같은 층에 있지만 정적 폴더라 동적 경로보다 먼저 잡힙니다. (hub) 그룹 밖이라
// ToolShell 을 물려받지 않습니다 — 이유는 [road]/page.tsx 주석 참고.

const PATH = "/tools/cctv/national-parks";
const parks = [...new Set(PARK_CAMS.map((c) => c.park))];

// 공원별로 카메라를 묶습니다 — 목록(ParkViewer)은 18대를 평면으로 늘어놓기 때문에
// "지리산 카메라가 몇 대인지, 어느 지점인지"는 표로 따로 보여줍니다(2026-12-19).
const CAM_GROUPS = parks.map((park) => {
  const cams = PARK_CAMS.filter((c) => c.park === park);
  return {
    park,
    region: cams[0].region,
    kind: cams[0].kind,
    spots: cams.map((c) => c.spot),
  };
});

// 계절·상황별로 먼저 볼 공원 — 데이터(PARK_CAMS)에 없는 공원 이름을 적으면 빌드가 멈춥니다.
const SEASONS: { title: string; parks: string[]; note: string }[] = [
  {
    title: "🍁 가을 단풍 (10~11월)",
    parks: ["내장산", "설악산", "치악산", "주왕산", "소백산", "계룡산", "덕유산", "무등산"],
    note: "내장산 108 단풍길처럼 이름에 단풍길이 들어간 카메라가 단풍을 보기 가장 직접적입니다. 같은 공원에서도 해발과 사면에 따라 물드는 시기가 다르니 정상 부근 영상으로 얼마나 들었는지 본 뒤, 입구·탐방로 상황은 국립공원공단 공원별 알림에서 확인하세요.",
  },
  {
    title: "❄️ 겨울 눈꽃·설경 (12~2월)",
    parks: ["설악산", "태백산", "오대산", "덕유산", "소백산", "지리산"],
    note: "눈꽃·설경은 정상 부근 카메라가 가장 확실합니다. 영상에 눈이 보이면 탐방로는 이미 얼어 있을 수 있으니 아이젠·장갑을 챙기고, 대설 특보와 통제 구간을 먼저 확인하세요. 해가 짧은 계절이라 하산 시간을 넉넉히 잡아야 합니다.",
  },
  {
    title: "🌅 일출·해돋이",
    parks: ["지리산", "태백산", "설악산", "주왕산", "계룡산"],
    note: "일출 명소로 알려진 정상·능선 카메라입니다. 해 뜨기 직전에 구름이 낮게 깔려 있으면 해는 보이지 않습니다. 전날 저녁과 출발 직전에 한 번 더 확인하고, 새벽 산행은 헤드랜턴과 보온 장비를 준비하세요.",
  },
  {
    title: "🌊 바다·해안",
    parks: ["태안해안", "변산반도", "한려해상", "다도해해상"],
    note: "산 정상 카메라와 달리 해변·갯벌·해안 탐방로를 비춥니다. 물때와 너울성 파랑은 영상만으로 판단하기 어렵습니다. 기상청 해상 특보를 함께 보고, 갯벌에 들어갈 때는 밀물 시각을 확인하세요.",
  },
];

const unknownSeasonParks = SEASONS.flatMap((s) => s.parks).filter((p) => !parks.includes(p));
if (unknownSeasonParks.length > 0) {
  throw new Error(
    `국립공원 CCTV 계절 안내에 없는 공원 이름: ${[...new Set(unknownSeasonParks)].join(", ")}`
  );
}

const FAQ: { q: string; a: string }[] = [
  {
    q: "국립공원 CCTV 영상은 무료인가요?",
    a: "무료입니다. 국립공원공단이 누리집에 공개한 실시간 영상을 브라우저가 그대로 받아 보여줍니다. 회원가입이나 앱 설치가 필요 없고, 운영자를 거치지 않습니다.",
  },
  {
    q: "영상이 '잠시 멈춤'으로 나오는 이유는 무엇인가요?",
    a: "공단 안내대로 현장 기상과 통신 상황에 따라 송출이 잠시 멈출 수 있습니다. 공원에 안개가 끼거나 비·눈이 강할 때도 화면이 멈추거나 흐려질 수 있으니 잠시 후 다시 확인하세요.",
  },
  {
    q: "단풍·눈꽃은 어느 카메라로 보는 게 좋나요?",
    a: "가을에는 내장산 108 단풍길·설악산 울산바위·주왕산 기암·치악산 상원사, 겨울에는 설악산 울산바위·태백산 천제단·덕유산 설천봉·오대산 두로령·소백산 연화봉 같은 정상·능선 카메라가 참고가 됩니다. 같은 시기라도 해발에 따라 차이가 크니 위의 '공원별 카메라'에서 위치와 구분(산/바다)을 확인하세요.",
  },
  {
    q: "CCTV로 입산 통제 여부를 알 수 있나요?",
    a: "알 수 없습니다. 카메라 한 대는 한 지점만 비추므로 탐방로 전체가 열려 있는지는 영상으로 판단할 수 없습니다. 국립공원공단 누리집의 공원별 알림에서 통제 구간을 확인하세요.",
  },
  {
    q: "산행 중 다치거나 조난하면 어디로 연락하나요?",
    a: "긴급 구조는 119입니다. 등산로 이정표에 적힌 위치 번호나 간판을 알려주면 위치 전달이 빠릅니다. 산행 전 준비와 야외 상해 대처는 급할 때 생활안내의 야외 상해·응급 처치 안내를 참고하세요.",
  },
  {
    q: "바다를 비추는 카메라는 몇 곳인가요?",
    a: `${PARK_CAMS.filter((c) => c.kind === "바다").length}곳입니다. 태안해안 학암포, 변산반도 죽막탐방로, 한려해상 각산, 다도해해상 지리청송해변으로 모두 해안 탐방로·해변을 비춥니다. 나머지 ${PARK_CAMS.filter((c) => c.kind === "산").length}곳은 산 정상·능선입니다.`,
  },
];

const title = `국립공원 실시간 CCTV ${PARK_CAMS.length}곳 - 설악산·지리산·북한산·내장산 지금 날씨`;
const description = `설악산 울산바위, 지리산 천왕봉, 북한산 백운대, 내장산 단풍길, 태안 학암포 등 국립공원 ${parks.length}곳의 실시간 영상을 한 곳에 모았습니다. 단풍·눈꽃·일출 보러 가기 전에 지금 산 위 날씨를 확인하세요.`;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: `${ROOT_URL}${PATH}` },
  robots: robotsFor(PATH),
  openGraph: {
    title,
    description,
    url: `${ROOT_URL}${PATH}`,
    siteName: ROOT_SITE_NAME,
    locale: "ko_KR",
    type: "website",
  },
};

export default function NationalParksCctvPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ROOT_SITE_NAME, item: ROOT_URL },
          { "@type": "ListItem", position: 2, name: "전국 도로 CCTV", item: `${ROOT_URL}/tools/cctv` },
          { "@type": "ListItem", position: 3, name: "국립공원 CCTV", item: `${ROOT_URL}${PATH}` },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="bg-header px-5 py-5">
        <Link href="/tools/cctv" className="text-sm text-[#a0a0b0] hover:text-accent">
          ← 전국 도로 CCTV
        </Link>
        <h1 className="text-2xl font-bold text-accent mt-2">국립공원 실시간 CCTV</h1>
        <p className="text-sm text-[#a0a0b0] mt-1 leading-relaxed break-keep">
          국립공원 {parks.length}곳, 카메라 {PARK_CAMS.length}대의 지금 영상입니다. 산 정상과
          탐방로, 해안을 비추는 카메라라 단풍이 얼마나 들었는지, 정상에 눈이 쌓였는지,
          안개가 꼈는지를 출발 전에 볼 수 있습니다.
        </p>
      </header>

      <main className="px-5 py-5 flex-1 space-y-4">
        <ParkViewer />

        {/* 뷰어 바로 아래, 페이지당 하나. 이 페이지는 단풍·눈꽃·일출 전에 산 위 날씨를
            보는 사람이 옵니다 — 겨울 산행에서 실제로 쓰는 물건으로 좁혔습니다. */}
        <CoupangProducts
          keywords={["등산 아이젠", "등산 장갑", "핫팩", "보온병"]}
          notes={[
            "영상에 눈꽃이 보이면 등산로는 이미 얼어 있습니다. 입구에서 못 사는 날이 많습니다.",
            "정상 부근은 영상보다 춥습니다. 바람을 막는 장갑이 필요한 이유입니다.",
            "산 위 기온은 아래와 다릅니다. 손·발용을 여유 있게 챙기는 용도입니다.",
            "겨울 산행에서 따뜻한 물을 가지고 다니는 용도입니다.",
          ]}
          title="🥾 겨울 산에 올라가기 전에"
          placement="cctv_parks"
        />

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">보기 전에 알아둘 것</h2>
          <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-2 break-keep">
            <li>
              · 영상은 <strong className="text-[#e8e8f0]">국립공원공단</strong>이 누리집에 공개하는
              실시간 CCTV입니다. 브라우저가 공단 서버에서 바로 받아 보여주며, 이 사이트를 거치거나
              저장되지 않습니다.
            </li>
            <li>
              · 공단 안내대로 현장 기상과 통신 상황에 따라 영상이 잠시 멈출 수 있습니다. 목록의
              &lsquo;잠시 멈춤&rsquo;이 그런 경우입니다.
            </li>
            <li>
              · 카메라 한 대는 한 지점만 비춥니다. 탐방로 전체 상황이나 입산 통제 여부는 국립공원공단
              안내를 따로 확인하세요.
            </li>
          </ul>
          <p className="text-xs text-[#8a90a0] mt-3">
            출처:{" "}
            <a
              href={PARK_SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-accent"
            >
              국립공원공단 홍보미디어센터 실시간영상 ↗
            </a>
          </p>
        </section>

        {/* 2026년 통제 공지(공단 11/1 발표)로 갱신 — 2026-11-09. 수치는 아래 출처 두 기사에서
            그대로 옮겼습니다. 과태료 문단만 2025년 설악산 안내(경향)를 그대로 둡니다 — 2026
            발표 기사에는 금액이 없습니다. 다음 해 10월 말에 다시 공지를 확인하세요. */}
        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">
            2026년 가을 산불조심기간 탐방로 통제 — 11월 15일부터
          </h2>
          <p className="text-sm text-[#c0c8d8] leading-relaxed break-keep">
            국립공원공단은 2026년 11월 1일부터 12월 15일까지 45일간을 가을철 산불조심 기간으로
            정하고, 산불 위험이 높은 전국 탐방로{" "}
            <strong className="text-[#e8e8f0]">148개 구간(668km)을 11월 15일부터 12월 15일까지
            31일간</strong>{" "}
            통제합니다(11월 1일 발표). 지리산 노고단고개~장터목 등 115개 구간(474km)은 전면
            통제, 33개 구간(194km)은 상황에 따라 부분 통제이고, 나머지 515개 구간(1,373km)은
            평소대로 다닐 수 있습니다.
          </p>
          <p className="text-sm text-[#c0c8d8] leading-relaxed mt-2 break-keep">
            어느 공원의 어느 구간이 막히는지는 국립공원공단 누리집의 공원별 알림에 지도와 함께
            올라옵니다. 카메라로 날씨를 확인했더라도 가려는 탐방로가 열려 있는지는 거기서 따로
            확인하세요. 출발점과 정상만 보지 말고 중간 갈림길과 하산 구간까지 계획한 경로와
            맞춰 보는 편이 안전합니다.
          </p>
          <p className="text-xs text-[#8a90a0] leading-relaxed mt-2 break-keep">
            통제 구간에 무단으로 들어가면 20만~50만 원, 국립공원 안에서 담배를 피우거나 인화물질을
            가지고 있다 적발되면 60만~200만 원의 과태료가 부과됩니다(2025년 설악산국립공원사무소 안내).
          </p>
          <p className="text-xs text-[#8a90a0] mt-2">
            출처:{" "}
            <a
              href="https://www.metroseoul.co.kr/article/20261101500193"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-accent"
            >
              메트로신문 2026.11.1 ↗
            </a>
            {" · "}
            <a
              href="https://www.ajunews.com/view/20261101110736361"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-accent"
            >
              아주경제 2026.11.1 ↗
            </a>
            {" · "}
            <a
              href="https://www.khan.co.kr/article/202511061252001"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-accent"
            >
              경향신문 2025.11.6(과태료) ↗
            </a>
          </p>
        </section>

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">공원별 카메라 — 어디를 보나요</h2>
          <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-1.5 break-keep">
            {CAM_GROUPS.map((g) => (
              <li key={g.park}>
                · <strong className="text-[#e8e8f0]">{g.park}</strong>{" "}
                <span className="text-xs text-[#8a90a0]">({g.region})</span> —{" "}
                {g.spots.join(", ")}{" "}
                <span className="text-xs text-[#8a90a0]">
                  · {g.kind === "바다" ? "해안" : "산 정상·능선"}
                </span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#8a90a0] leading-relaxed mt-3 break-keep">
            공원 {parks.length}곳, 카메라 {PARK_CAMS.length}대입니다. 같은 공원에 카메라가 여러 대면 목록에서
            공원 이름이 같은 항목을 이어서 보면 됩니다.
          </p>
        </section>

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">언제, 어느 카메라를 보나요</h2>
          <div className="space-y-4">
            {SEASONS.map((s) => (
              <div key={s.title}>
                <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1">{s.title}</h3>
                <p className="text-xs text-[#a0a0b0] mb-1.5 break-keep">
                  {s.parks.join(" · ")}
                </p>
                <p className="text-sm text-[#c0c8d8] leading-relaxed break-keep">{s.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">산행 전 확인 체크리스트</h2>
          <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-2 break-keep">
            <li>
              1. <strong className="text-[#e8e8f0]">기상 특보</strong> — 대설·한파·강풍·호우 특보가 내려졌는지
              기상청 날씨누리에서 확인합니다. 정상·능선은 도심보다 기온이 낮고 바람이 강합니다.
            </li>
            <li>
              2. <strong className="text-[#e8e8f0]">탐방로 통제</strong> — 국립공원공단 누리집의 공원별
              알림에서 가려는 구간이 통제 중인지 확인합니다. 카메라로 날씨를 봤더라도 통제 여부는
              따로 확인해야 합니다.
            </li>
            <li>
              3. <strong className="text-[#e8e8f0]">일몰 시각과 하산 시간</strong> — 겨울에는 해가 이르게
              집니다. 정상 체류 시간보다 하산에 걸리는 시간을 먼저 빼고 출발 시각을 정하세요.
            </li>
            <li>
              4. <strong className="text-[#e8e8f0]">장비</strong> — 영상에 눈이 보이면 아이젠·장갑·모자·여벌 옷을
              챙깁니다. 손전등(헤드랜턴), 보조배터리, 따뜻한 물도 도움이 됩니다.
            </li>
            <li>
              5. <strong className="text-[#e8e8f0]">위치 전달 준비</strong> — 산행 중 사고는 119에 연락하고,
              등산로 이정표의 위치 번호나 주변 지형을 알려줍니다. 통신이 약한 구간이 있으니 지도를
              미리 내려받아 두면 좋습니다.
            </li>
            <li>
              6. <strong className="text-[#e8e8f0]">공원 규칙</strong> — 국립공원 안에서는 흡연·취사·야영이
              제한되며, 위반 시 과태료가 부과됩니다(위 산불조심기간 안내 참고).
            </li>
          </ul>
        </section>

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">자주 묻는 질문</h2>
          <div className="space-y-4">
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1 break-keep">Q. {f.q}</h3>
                <p className="text-sm text-[#a0a0b0] leading-relaxed break-keep">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">산행 중 문제가 생겼다면</h2>
          <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-2 break-keep">
            <li>
              ·{" "}
              <Link href="/help/outdoor-injury" className="text-accent underline">
                야외 상해·응급 처치
              </Link>{" "}
              — 넘어지거나 다쳤을 때의 순서
            </li>
            <li>
              ·{" "}
              <Link href="/help/natural-disaster" className="text-accent underline">
                대설·호우 행동요령
              </Link>{" "}
              — 기상 특보가 떴을 때
            </li>
            <li>
              ·{" "}
              <Link href="/help/emergency-kit" className="text-accent underline">
                비상용품 챙기기
              </Link>{" "}
              — 차·집·산행에 두는 물품
            </li>
            <li>
              ·{" "}
              <Link href="/help/emergency-numbers" className="text-accent underline">
                긴급 전화번호
              </Link>{" "}
              — 119·112·1330
            </li>
          </ul>
        </section>

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">가는 길 고속도로 상황</h2>
          <div className="flex flex-wrap gap-1.5">
            {HIGHWAYS.map((h) => (
              <Link
                key={h.slug}
                href={`/tools/cctv/${h.slug}`}
                className="text-xs rounded-full px-3 py-1.5 border border-[#2a3a5a] bg-[#16213e] text-[#c0c8d8] hover:border-accent"
              >
                {h.name.replace(/고속도로$/, "")}
              </Link>
            ))}
          </div>
          <p className="text-xs text-[#8a90a0] mt-3">
            국도까지 지역별로 보려면{" "}
            <Link href="/tools/cctv" className="underline hover:text-accent">
              전국 도로 CCTV
            </Link>
            로 가세요.
          </p>
        </section>
      </main>

      <footer className="text-center text-xs text-[#606070] pb-8 space-y-2">
        <p>
          <Link href="/" className="hover:text-accent">8282114 생활안내</Link>
          {" · "}
          <Link href="/help" className="hover:text-accent">급할 때 대처법</Link>
          {" · "}
          <Link href="/calculators" className="hover:text-accent">생활 계산기</Link>
        </p>
        <p>
          <Link href="/about" className="hover:text-accent">소개</Link>
          {" · "}
          <Link href="/contact" className="hover:text-accent">문의</Link>
          {" · "}
          <Link href="/privacy" className="hover:text-accent">개인정보처리방침</Link>
        </p>
        <p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-accent">
            {CONTACT_EMAIL}
          </a>
        </p>
      </footer>
    </div>
  );
}
