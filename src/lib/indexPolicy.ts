// 검색 색인 범위 — 사이트맵·RSS·robots 메타가 모두 이 파일 하나를 봅니다.
//
// 2026-10 서치콘솔: 사이트맵 243개 중 색인 1개, 28일 노출 2회. 직접 조치는 없었고
// 나머지는 "크롤링됨 - 현재 색인이 생성되지 않음"(가져가 읽어 보고 뺌)이었습니다.
// 홈은 "급할 때 생활 긴급 안내"라고 소개하는데 URL의 3/4이 퀴즈·MBTI·밈·프롬프트·
// 영어 슬랭이었습니다. 구글은 품질을 사이트 단위로도 보므로, 도메인 이름(8282 빨리빨리
// + 114 안내)이 약속하는 주제만 색인에 남깁니다.
//
// 빠진 페이지도 그대로 열리고 링크도 따라갑니다(follow). 되돌리려면 아래 목록에서
// 지우기만 하면 사이트맵·RSS·메타가 함께 돌아옵니다.

import { INDEXED_HIGHWAY_SLUGS } from "@/data/cctvHighwayList";

/** 이 경로와 그 아래 전부를 색인에서 뺍니다 */
const NOINDEX_SECTIONS = [
  "/omok",
  "/tools",
  "/moktak", // 사이버 목탁 — 별도 서비스, 주제 밖
  // 2027-01-02 대개편 — 정체성을 "급할 때 바로 찾는 생활 대처 & 2027 수당·세금 계산기"로
  // 좁힙니다. 영문 가이드(/en·/en/*)는 한국 생활안내 도메인에서 정체성을 흐리는 대표 요인이라
  // 색인에서 내립니다. 주소는 그대로 200으로 열리고 링크도 따라가게(follow) 두어 기존에
  // 공유된 링크는 깨지지 않습니다.
  "/en",
];

/** 2026-11-17 삭제한 섹션 — proxy.ts 가 이 경로와 그 아래 전부에 410 Gone 을 돌려줍니다.
 *
 * 10월에 색인에서 빼고도 한 달 뒤 구글 색인은 여전히 1개였고, 서치콘솔은 "가치가 낮아 색인하지
 * 않음"으로 판단했습니다. 색인 제외 페이지도 구글은 계속 읽고 사이트 성격을 볼 때 함께 보며,
 * 애드센스 심사는 사이트 전체를 봅니다. 그래서 사장님 결정으로 주제 밖 콘텐츠(퀴즈·퀴즈 은행·
 * MBTI·밈·프롬프트·영어 슬랭·퀴즈 배틀, 약 150페이지)를 내렸습니다. 웹 도구·오목·목탁은 남김.
 * 코드는 git 기록에 있습니다(되살리려면 해당 커밋을 되돌리고 이 목록에서 빼면 됩니다).
 * 404 가 아니라 410 인 이유: "잠시 없음"이 아니라 "영구 삭제"라고 알려야 목록에서 빨리 빠집니다. */
export const GONE_SECTIONS = [
  "/quiz",
  "/quiz-bank",
  "/quiz-home",
  "/mbti",
  "/meme",
  "/prompts",
  "/en/slang",
  "/battle",
  "/result",
];

export function isGonePath(pathname: string): boolean {
  return GONE_SECTIONS.some((p) => pathname === p || pathname.startsWith(p + "/"));
}

/** 위 섹션 안이지만 주제에 맞아 남기는 페이지 (폭설·폭우 때 도로 확인) */
const INDEX_EXCEPTIONS = ["/tools/cctv"];

// 2026-11-18: /tools/insta-follow-check 를 색인 예외에서 뺐습니다.
// 2026-10-28 에 "비밀번호를 받는 언팔 앱 대신"이라는 이유로 유일한 색인 도구로 남겼지만,
// 애드센스 심사는 사이트 전체를 보고 이 도구는 사이트 주제(급할 때 생활 안내)와
// SNS 계정 관리 사이에 걸쳐 있습니다. SNS·대화 분석 도구 4종(숨은기록·카톡 분석·
// DM 분석·맞팔 확인)을 함께 색인에서 빼고, 탐색(푸터·/about·/tools 목록)에서도 내렸습니다.
// URL 은 그대로 200 으로 열립니다 — 쓰던 사람이 주소로 들어오면 동작합니다.

/** /tools/cctv 아래에서 색인에 남기는 노선 — 나머지 노선은 200 이지만 색인 제외 */
const CCTV_INDEXED_ROADS = new Set(INDEXED_HIGHWAY_SLUGS);

/** 남기는 섹션 안이지만 주제 밖인 개별 페이지 (건강 계산기) */
const NOINDEX_PAGES = ["/calculators/bmi", "/calculators/calorie"];

const under = (path: string, base: string) =>
  path === base || path.startsWith(base + "/");

/** 경로(쿼리·해시 없이, 예: "/help/medical-cost")가 검색 색인 대상인지 */
export function isIndexable(path: string): boolean {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  // 고속도로 노선 페이지는 대표 5개만 색인합니다(국립공원은 아래 예외로 남습니다).
  const road = p.match(/^\/tools\/cctv\/([^/]+)$/);
  if (road && road[1] !== "national-parks") {
    return CCTV_INDEXED_ROADS.has(road[1]);
  }
  if (INDEX_EXCEPTIONS.some((e) => under(p, e))) return true;
  if (NOINDEX_PAGES.includes(p)) return false;
  return !NOINDEX_SECTIONS.some((s) => under(p, s));
}

/** 절대 URL에서 경로만 떼어 판정합니다 (사이트맵·RSS용) */
export function isIndexableUrl(url: string): boolean {
  return isIndexable(new URL(url).pathname);
}

/** Metadata.robots 값. 섹션 layout과 메타데이터 빌더에서 씁니다 */
export function robotsFor(path: string) {
  return isIndexable(path)
    ? { index: true, follow: true }
    : { index: false, follow: true };
}

// ── 광고 노출 범위 (2026-12-21) ───────────────────────────────────────────────
//
// 광고(애드센스 스크립트·애드센스 광고 단위·애드핏 배너)는 "색인 대상이고 실제 내용이
// 있는 화면"에만 겁니다. `isIndexable` 만으로는 두 가지가 빠졌습니다:
//   1) 없는 주소(404) — isIndexable 은 목록에 없는 경로를 색인 대상으로 봅니다.
//      Next 의 not-found 화면은 robots noindex 지만, usePathname 은 그 주소를 그대로
//      돌려주므로 404 화면에 adsbygoogle.js 가 실렸습니다(2026-12-21 감사).
//   2) 개인정보처리방침·이용약관·문의·소개 — 색인은 되지만 내용 없이 절차·고지만
//      있는 화면이라 광고를 걸지 않습니다(AdSense "내용 없는 화면 광고" 정책).

/** 내용 없이 절차·법적 고지만 있는 화면 — 광고 금지 */
const AD_FREE_PAGES = new Set(["/about", "/contact", "/privacy", "/terms"]);

/** 본문보다 외부 영상 임베드(ITS·HLS)가 화면 대부분을 차지하는 뷰어 — 광고 금지.
 *  2026-12-28 감사: 도로 CCTV 허브·노선 페이지는 색인은 유지하되, "텍스트가 적은
 *  단순 유틸리티·외부 임베드 화면에 광고"라는 애드센스 지적을 피하도록 광고를
 *  걸지 않습니다(애드센스 스크립트·광고 단위·애드핏 모두 isAdPage 기준). */
const AD_FREE_PREFIXES = ["/tools/cctv"];

/** 광고를 걸 수 있는 실제 콘텐츠 경로 모양 — 목록에 있는 한 단계 경로까지만 */
const AD_CONTENT_ROUTE = /^\/(?:calculators|help|guides|en)(?:\/[a-z0-9-]+)?$/;

/** 이 경로에 광고(스크립트·광고 단위·애드핏)를 걸어도 되는지 */
export function isAdPage(path: string): boolean {
  const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
  if (!isIndexable(p)) return false;
  if (AD_FREE_PAGES.has(p)) return false;
  if (AD_FREE_PREFIXES.some((pre) => under(p, pre))) return false;
  return p === "/" || AD_CONTENT_ROUTE.test(p);
}
