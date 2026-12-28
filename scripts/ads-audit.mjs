// 광고 노출 위치 감사 — 빌드 산출물(.next/server/app)의 HTML을 읽습니다.
//
//   1. noindex 화면(404·/omok·/tools/*·/moktak…)에 광고가 실렸는지
//   2. 법적 고지·소개(/about·/contact·/privacy·/terms)에 광고가 실렸는지
//   3. 본문이 적은 외부 임베드 뷰어(/tools/cctv, /tools/cctv/<노선>)에 광고가 실렸는지
//   4. 본문 글자가 임계값(2000자) 미만인 색인 화면에 광고가 실렸는지
//   5. 정적 HTML에 adsbygoogle.js 가 그대로 박혀 나가는지
//
// 애드센스 스크립트·광고 단위는 components/AdSenseScript·AdBanner 가 브라우저에서
// isAdPage(path) 와 문서의 robots 메타를 함께 확인해 붙입니다(SSR에는 안 나옴).
// 애드핏 배너(AdFitBanner)는 서버 렌더 HTML 에 카카오 ins 태그가 나가므로 직접 보입니다.
//
//   npm run build && node scripts/ads-audit.mjs
//
// 종료 코드: 위반이 있으면 1.

import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = ".next/server/app";
const MIN_CHARS = 2000;
const AD_FREE_EXACT = new Set(["/about", "/contact", "/privacy", "/terms"]);
const AD_FREE_PREFIX = ["/tools/cctv"];

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

const visible = (h) =>
  h
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style\s*>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;|&#\d+;/gi, "")
    .replace(/\s+/g, " ")
    .trim();

const pages = [];
for (const f of walk(ROOT)) {
  const rel = "/" + relative(ROOT, f).replace(/\\/g, "/").replace(/\.html$/, "");
  if (rel.startsWith("/_")) continue;
  const html = readFileSync(f, "utf8");
  pages.push({
    rel: rel === "/index" ? "/" : rel,
    noindex: /name="robots" content="noindex/.test(html),
    adfit: /kakao_ad_area|ba\.min\.js/.test(html),
    adsenseStatic: /adsbygoogle\.js/.test(html),
    adSlot: /data-ad-slot="[^"]+"/.test(html),
    chars: visible(html).length,
  });
}

const indexable = pages.filter((p) => !p.noindex);
const adPages = pages.filter((p) => p.adfit || p.adSlot);

let failed = 0;
const fail = (msg) => {
  failed = 1;
  console.log("  ✗ " + msg);
};

console.log(`전체 HTML ${pages.length}개 / 색인 대상 ${indexable.length}개`);
console.log(`광고(애드핏 슬롯 또는 애드센스 광고 단위)가 있는 화면 ${adPages.length}개\n`);

console.log("== 1. noindex 화면에 광고 없음 ==");
const noindexAds = pages.filter((p) => p.noindex && (p.adfit || p.adSlot));
if (noindexAds.length) noindexAds.forEach((p) => fail(`noindex 광고: ${p.rel}`));
else console.log("  ✓ 없음");

console.log("\n== 2. 법적 고지·소개 화면에 광고 없음 ==");
const legalAds = adPages.filter((p) => AD_FREE_EXACT.has(p.rel));
if (legalAds.length) legalAds.forEach((p) => fail(`광고 금지 화면: ${p.rel}`));
else console.log("  ✓ 없음");

console.log("\n== 3. 외부 임베드 뷰어(/tools/cctv*)에 광고 없음 ==");
const cctvAds = adPages.filter((p) =>
  AD_FREE_PREFIX.some((pre) => p.rel === pre || p.rel.startsWith(pre + "/"))
);
if (cctvAds.length) cctvAds.forEach((p) => fail(`CCTV 화면 광고: ${p.rel}`));
else console.log("  ✓ 없음");
console.log(
  `  참고: 색인 대상 CCTV 화면 ${indexable.filter((p) => p.rel.startsWith("/tools/cctv")).length}개 — 광고 0개`
);

console.log(`\n== 4. 본문 ${MIN_CHARS}자 미만 색인 화면에 광고 없음 ==`);
const thinAds = adPages.filter((p) => !AD_FREE_EXACT.has(p.rel) && p.chars < MIN_CHARS);
if (thinAds.length) thinAds.forEach((p) => fail(`얇은 화면 광고: ${p.rel} (${p.chars}자)`));
else console.log("  ✓ 없음");
const thin = indexable
  .filter((p) => p.chars < MIN_CHARS)
  .sort((a, b) => a.chars - b.chars);
if (thin.length) {
  console.log(`  본문 ${MIN_CHARS}자 미만 색인 화면 ${thin.length}개(광고 없음 확인 필요):`);
  thin.forEach((p) => console.log(`    ${String(p.chars).padStart(4)}자  ${p.rel}`));
}

console.log("\n== 5. 정적 HTML 에 adsbygoogle.js 없음 (브라우저에서 경로·robots 확인 후 로드) ==");
const staticAdsense = pages.filter((p) => p.adsenseStatic);
if (staticAdsense.length) staticAdsense.forEach((p) => fail(`정적 adsbygoogle.js: ${p.rel}`));
else console.log("  ✓ 없음");

console.log("\n== 6. 광고 있는 색인 화면 목록 ==");
adPages
  .filter((p) => !p.noindex)
  .forEach((p) => console.log(`  ${String(p.chars).padStart(5)}자  ${p.rel}`));

process.exit(failed);
