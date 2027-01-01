import { NextResponse, type NextRequest } from "next/server";
import { calculators } from "@/data/calculators";
import { guides } from "@/data/guides";
import { helpTopics } from "@/data/help";
import { tools } from "@/data/tools";
import { enGuides } from "@/data/guidesEn";
import { isIndexableUrl } from "@/lib/indexPolicy";
import { REVIEWED, calcReviewedDate } from "@/lib/trust";
import { HIGHWAYS, SNAPSHOT_DATE } from "@/data/cctvHighways";
import { roadContentUpdated } from "@/data/cctvRoadNotes";
import {
  ROOT_URL,
  ROOT_HOST,
  QUIZ_URL,
  CALC_URL,
  TOOLS_URL,
  QUIZ_HOST,
  CALC_HOST,
  TOOLS_HOST,
  KNOWN_HOSTS,
  SPLIT_ACTIVE,
} from "@/lib/site";

// 호스트별 사이트맵 — 접속한 도메인의 URL만 내보냅니다 (feed.xml과 동일 원칙).
// 네이버 서치어드바이저는 사이트맵에 다른 호스트 URL이 섞이면 수집하지 않으므로
// 정적 단일 사이트맵(구 sitemap.ts)에서 동적 분리로 전환했습니다.
// 구글은 GSC 속성별로 자기 호스트 사이트맵을 제출하면 되므로 손해가 없습니다.

const OMOK_LAUNCH = "2026-09-15"; // 1:1 온라인 오목 공개일

// 2026-12-15 PR #11 — 셸(CalcShell·HelpShell·GuideShell·EnShell)과 노선 CCTV 20개
// 페이지의 본문·구조를 다시 쓴 날입니다. 화면에 보이는 "요율 기준·최종 확인" 날짜는
// 요율을 실제로 대조한 날이라 그대로 두고(REVIEWED·RATE_BASED), 사이트맵 lastmod만
// 올립니다 — lastmod는 "이 HTML이 언제 바뀌었나"라서 본문을 손댄 날이 맞습니다.
const CONTENT_CHANGED = "2026-12-15";

// 2026-12-19 PR — 기술 SEO 수정(og:url·hreflang·영문 메타·영문 lang)으로 HTML이 바뀐
// 페이지와, 이번에 본문을 보강한 페이지(신뢰 페이지·국립공원 CCTV·중부고속도로 CCTV)의
// lastmod 입니다. 예전에는 11-18·11-05·10-20 처럼 실제 수정일과 어긋난 값이 남아 있었습니다.
const SEO_UPDATED = "2026-12-19";
// 2026-12-19 하우투 SEO PR — 계산기 21·도움말 37·가이드 6편의 h1·meta title·description 을
// 검색어형("~ 계산 방법 / ~ 하는 법 / ~ 해결 방법")으로 바꾸고, 주요 페이지 본문을 3단
// 구조로 보강한 날입니다. 이 값 하나를 더해 바뀐 HTML 의 lastmod 를 모두 맞춥니다.
const HOWTO_UPDATED = "2026-12-19";
// 2026-12-21 애드센스 재심사 PR — 광고 스크립트를 404·법적 고지 화면에서 빼고 더미 슬롯
// 플레이스홀더를 없앤 날입니다(모든 색인 페이지의 HTML 이 바뀝니다). 같은 PR 에서 노선
// CCTV 3개(경부·영동·서해안)와 계산기·영문 허브 본문을 보강했습니다. 바뀐 HTML 의 lastmod 를 맞춥니다.
const ADSENSE_UPDATED = "2026-12-21";
// 12-12 PR #10 에서 도구 안내(tools.ts)와 ToolShell(쿠팡 배너 교체)이 바뀐 날 — /tools/cctv 허브
const TOOLS_HUB_CHANGED = "2026-12-12";
// 2026-12-27 「10초 정부지원금·절세 파인더」 추가 — calculators.ts·홈·계산기 허브 HTML 이 바뀐 날
const FINDER_ADDED = "2026-12-27";
// 2026-12-28 PR #23 — 실유입 /help 2편(locked-out·medical-cost)에 연관 대처법 카드·계산기·
// 티스토리 상세 가이드 섹션을 보강한 날입니다. crossLinks 로 이어진 페이지
// (rental-repair·emergency-numbers ↔ locked-out / medical-cost, benefit-finder·salary·
// year-end-tax-2026 ↔ medical-cost)의 관련 섹션도 함께 바뀌었습니다.
const HELP_LINKS_UPDATED = "2026-12-28";
const HELP_LINKS_HELP = new Set(["locked-out", "medical-cost", "rental-repair", "emergency-numbers"]);
const HELP_LINKS_CALC = new Set(["benefit-finder", "salary"]);
const HELP_LINKS_GUIDE = new Set(["year-end-tax-2026"]);
// 2026-12-28 에디토리얼 PR — 페이지별 오리지널 일러스트 15장 배치, 홈·/help 허브의
// 중복 문구 제거와 허브 보강, 얇은 도움말·가이드 9편 보강, 도로 CCTV 화면 광고 제거.
const EDITORIAL_UPDATED = "2026-12-28";
const EDITORIAL_HELP = new Set([
  "locked-out",
  "medical-cost",
  "hidden-money",
  "lost-phone",
  "privacy-leak",
  "outdoor-injury",
  "emergency-numbers",
  "telecom-cancel",
]);
const EDITORIAL_CALC = new Set(["benefit-finder", "hometown-tax"]);
const EDITORIAL_GUIDE = new Set(["year-end-tax-2026", "car-tax-annual-prepay"]);
const EDITORIAL_EN = new Set(["lost-phone"]);
// 2027-01-02 대개편 PR — 정체성을 "급할 때 바로 찾는 생활 대처 & 2027 수당·세금 계산기"로
// 좁히면서 바뀐 HTML 의 lastmod 입니다.
//  · 홈·계산기 허브·/about: 홈 구성을 바꾸고 영문 링크를 정리
//  · /en·/en/*: 색인에서 내려 사이트맵에서 자동으로 빠짐(isIndexableUrl 필터)
//  · hreflang(ko↔en)을 걷어낸 도움말 10편(enId 있는 글)과 본문에 수당 계산기를 연결한 /help/unpaid-wages
//  · 관련 계산기에 새 계산기를 연결한 minimum-wage·overtime-pay
//  · 새 계산기 /calculators/night-shift-pay (RATE_BASED 값이 2027-01-02)
const OVERHAUL_UPDATED = "2027-01-02";
const OVERHAUL_HELP = new Set(["unpaid-wages"]);
const OVERHAUL_CALC = new Set(["minimum-wage", "overtime-pay"]);

/** 데이터의 검증일과 실제 수정일 중 나중 값 — lastmod가 검증일보다 과거로 가지 않게 */
function latest(...dates: string[]): string {
  return dates.reduce((a, b) => (a > b ? a : b));
}

/** 가이드 허브의 lastmod — 가장 최근에 손본 글의 수정일 */
function latestGuideDate(): string {
  return guides.map((g) => g.updated).sort().at(-1) ?? REVIEWED.calculators;
}

/** 영문 가이드 허브의 lastmod — 개별 글 date 의 최대값 */
function latestEnDate(): string {
  return enGuides.map((g) => g.date).sort().at(-1) ?? REVIEWED.help;
}

// 섹션 홈. 서브도메인 시절에는 그 호스트의 루트가 곧 섹션 홈이었지만,
// 단일 도메인으로 합친 뒤에는 경로가 따로 생겼습니다(proxy.ts의 LEGACY_HOME과 같은 쌍).
// 이걸 갱신하지 않아 /tools와 /quiz-home 두 허브가 사이트맵에서 빠져 있었습니다 —
// 둘 다 200으로 살아 있는데 사이트맵에는 ROOT_URL이 중복으로 들어가 있었습니다.
const TOOLS_HOME = SPLIT_ACTIVE ? TOOLS_URL : `${ROOT_URL}/tools`;

interface Entry {
  url: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: number;
}

function rootEntries(): Entry[] {
  return [
    // 홈·허브도 lastmod 를 갖습니다 — "이 사이트가 언제 바뀌었나"를 구글이
    // 사이트맵만 보고 알 수 있게. 값은 그 섹션 데이터의 마지막 갱신일입니다.
    { url: ROOT_URL, lastmod: latest(REVIEWED.help, SEO_UPDATED, HOWTO_UPDATED, ADSENSE_UPDATED, FINDER_ADDED, EDITORIAL_UPDATED, OVERHAUL_UPDATED), changefreq: "weekly", priority: 1 },
    // /help 허브는 PR #11(12-15, help.ts·HelpShell 변경)에 바뀌었고 이번에는 그대로입니다.
    { url: `${ROOT_URL}/help`, lastmod: latest(REVIEWED.help, CONTENT_CHANGED, HOWTO_UPDATED, ADSENSE_UPDATED, EDITORIAL_UPDATED, OVERHAUL_UPDATED), changefreq: "weekly", priority: 0.9 },
    ...helpTopics.map((t) => ({
      url: `${ROOT_URL}/help/${t.id}`,
      lastmod: latest(t.date, CONTENT_CHANGED, HOWTO_UPDATED, ADSENSE_UPDATED, HELP_LINKS_HELP.has(t.id) ? HELP_LINKS_UPDATED : "", EDITORIAL_HELP.has(t.id) ? EDITORIAL_UPDATED : "", t.enId ? OVERHAUL_UPDATED : "", OVERHAUL_HELP.has(t.id) ? OVERHAUL_UPDATED : ""),
      changefreq: "monthly" as const,
      priority: 0.8,
    })),
    // 외국인용 영문 가이드 — 12-19 메타 단축·언어 표시 수정으로 전 페이지 HTML 변경
    { url: `${ROOT_URL}/en`, lastmod: latest(latestEnDate(), SEO_UPDATED, ADSENSE_UPDATED, EDITORIAL_UPDATED), changefreq: "weekly", priority: 0.8 },
    ...enGuides.map((g) => ({
      url: `${ROOT_URL}/en/${g.id}`,
      lastmod: latest(g.date, CONTENT_CHANGED, SEO_UPDATED, ADSENSE_UPDATED, EDITORIAL_EN.has(g.id) ? EDITORIAL_UPDATED : ""),
      changefreq: "monthly" as const,
      priority: 0.7,
    })),
    { url: `${ROOT_URL}/about`, lastmod: latest(REVIEWED.trustPages, SEO_UPDATED, ADSENSE_UPDATED, EDITORIAL_UPDATED, OVERHAUL_UPDATED), changefreq: "yearly", priority: 0.4 },
    { url: `${ROOT_URL}/contact`, lastmod: latest(REVIEWED.trustPages, SEO_UPDATED, ADSENSE_UPDATED), changefreq: "yearly", priority: 0.4 },
    { url: `${ROOT_URL}/privacy`, lastmod: latest(REVIEWED.trustPages, SEO_UPDATED, ADSENSE_UPDATED), changefreq: "yearly", priority: 0.3 },
    { url: `${ROOT_URL}/terms`, lastmod: latest(REVIEWED.trustPages, SEO_UPDATED, ADSENSE_UPDATED), changefreq: "yearly", priority: 0.3 },
  ];
}

// 퀴즈·MBTI·밈 등은 2026-11-17 삭제(lib/indexPolicy.ts GONE_SECTIONS). 남은 것은 오목뿐이고
// 색인 제외라 아래 필터에서 빠지지만, 정책을 되돌리면 바로 실리도록 항목은 둡니다.
function quizEntries(): Entry[] {
  return [
    { url: `${QUIZ_URL}/omok`, lastmod: OMOK_LAUNCH, changefreq: "monthly", priority: 0.8 },
  ];
}

function calcEntries(): Entry[] {
  return [
    { url: `${CALC_URL}/calculators`, lastmod: latest(REVIEWED.calculators, CONTENT_CHANGED, ADSENSE_UPDATED, FINDER_ADDED, EDITORIAL_UPDATED, OVERHAUL_UPDATED), changefreq: "weekly", priority: 1 },
    ...calculators.map((c) => ({
      url: `${CALC_URL}/calculators/${c.id}`,
      // 2026-11-20 까지 계산기 URL 에는 lastmod 가 아예 없었습니다. 사이트맵에서
      // 날짜가 빠지면 구글은 크롤 주기를 추측으로 정합니다. 값은 그 계산기의
      // 요율·내용을 마지막으로 대조한 날입니다(rate 기반이면 그 요율 파일의 날짜).
      lastmod: latest(calcReviewedDate(c.id), CONTENT_CHANGED, HOWTO_UPDATED, ADSENSE_UPDATED, HELP_LINKS_CALC.has(c.id) ? HELP_LINKS_UPDATED : "", EDITORIAL_CALC.has(c.id) ? EDITORIAL_UPDATED : "", OVERHAUL_CALC.has(c.id) ? OVERHAUL_UPDATED : ""),
      changefreq: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${CALC_URL}/guides`, lastmod: latest(latestGuideDate(), CONTENT_CHANGED, SEO_UPDATED, HOWTO_UPDATED, ADSENSE_UPDATED, EDITORIAL_UPDATED), changefreq: "monthly", priority: 0.6 },
    ...guides.map((g) => ({
      url: `${CALC_URL}/guides/${g.id}`,
      lastmod: latest(g.updated, CONTENT_CHANGED, HOWTO_UPDATED, ADSENSE_UPDATED, HELP_LINKS_GUIDE.has(g.id) ? HELP_LINKS_UPDATED : "", EDITORIAL_GUIDE.has(g.id) ? EDITORIAL_UPDATED : ""),
      changefreq: "monthly" as const,
      priority: 0.7,
    })),
  ];
}

function toolsEntries(): Entry[] {
  return [
    { url: TOOLS_HOME, changefreq: "weekly", priority: 1 },
    ...tools.map((t) => ({
      url: `${TOOLS_URL}/tools/${t.id}`,
      // 색인되는 것은 /tools/cctv 뿐이라 나머지는 필터에서 빠집니다(그래도 값을 답니다).
      // CCTV 허브는 지점 스냅샷을 다시 받은 날이 곧 내용이 바뀠 날입니다.
      lastmod: t.id === "cctv" ? latest(SNAPSHOT_DATE, REVIEWED.tools, TOOLS_HUB_CHANGED, ADSENSE_UPDATED, EDITORIAL_UPDATED) : latest(REVIEWED.tools, ADSENSE_UPDATED),
      changefreq: "monthly" as const,
      priority: 0.9,
    })),
    // 국립공원 CCTV — 목록은 data/cctvParks.ts (2026-10-20 공단 페이지 기준).
    // 12-19 본문 보강(공원별 목록·계절 안내·FAQ)으로 HTML이 바뀌었습니다.
    {
      url: `${TOOLS_URL}/tools/cctv/national-parks`,
      lastmod: latest(SEO_UPDATED, ADSENSE_UPDATED, EDITORIAL_UPDATED),
      changefreq: "monthly" as const,
      priority: 0.8,
    },
    // 고속도로 노선별 CCTV — lastmod 는 지점 스냅샷을 받은 날(12-15 셸 개편 포함).
    // 12-19 구간 안내·FAQ 를 보강한 노선은 roadContentUpdated 값을 더해 그 날짜로 둡니다.
    ...HIGHWAYS.map((h) => ({
      url: `${TOOLS_URL}/tools/cctv/${h.slug}`,
      lastmod: latest(SNAPSHOT_DATE, CONTENT_CHANGED, roadContentUpdated(h.slug) ?? SNAPSHOT_DATE, ADSENSE_UPDATED, EDITORIAL_UPDATED),
      changefreq: "monthly" as const,
      priority: 0.8,
    })),
  ];
}

function render(entries: Entry[]): string {
  const items = entries
    .map((e) => {
      const parts = [`<loc>${e.url}</loc>`];
      if (e.lastmod) parts.push(`<lastmod>${e.lastmod}</lastmod>`);
      if (e.changefreq) parts.push(`<changefreq>${e.changefreq}</changefreq>`);
      if (e.priority !== undefined) parts.push(`<priority>${e.priority}</priority>`);
      return `  <url>\n    ${parts.join("\n    ")}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

export async function GET(request: NextRequest) {
  const host = request.headers.get("host");

  // 단일 도메인 통합 후: 정식 호스트는 루트 하나뿐이므로 옛 서브도메인으로 온
  // 사이트맵 요청은 루트로 넘긴다. (분리 시절엔 호스트별로 다른 사이트맵을
  // 내보냈다 — 다시 나누면 SPLIT_ACTIVE 분기가 그 동작을 되살린다)
  if (!SPLIT_ACTIVE && host && host !== ROOT_HOST && !host.startsWith("localhost")) {
    return NextResponse.redirect(new URL("/sitemap.xml", ROOT_URL), 308);
  }
  if (SPLIT_ACTIVE && host && !KNOWN_HOSTS.has(host)) {
    return NextResponse.redirect(new URL("/sitemap.xml", ROOT_URL), 308);
  }

  let entries: Entry[];
  if (!SPLIT_ACTIVE) {
    // 통합 상태 — 모든 섹션을 한 사이트맵에. 호스트가 전부 같아져서
    // 아래 호스트 분기를 그대로 두면 첫 조건에 걸려 퀴즈 URL만 나간다.
    const seen = new Set<string>();
    entries = [
      ...rootEntries(),
      ...quizEntries(),
      ...calcEntries(),
      ...toolsEntries(),
    ].filter((e) => (seen.has(e.url) ? false : (seen.add(e.url), true)));
  } else if (host === QUIZ_HOST) entries = quizEntries();
  else if (host === CALC_HOST) entries = calcEntries();
  else if (host === TOOLS_HOST) entries = toolsEntries();
  else entries = rootEntries();

  // noindex 페이지를 사이트맵에 남기면 "제출됐는데 noindex" 경고가 쌓입니다.
  // 아래 생성 함수는 그대로 두고 여기서만 걸러서, 정책을 되돌리면 바로 복구됩니다.
  entries = entries.filter((e) => isIndexableUrl(e.url));

  return new Response(render(entries), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
