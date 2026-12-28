import type { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import AdFitBanner from "@/components/AdFitBanner";
import CoupangGoldbox from "@/components/CoupangGoldbox";
import SiteNav from "@/components/SiteNav";
import { helpTopics, orderedHelpTopics, type HelpInfo } from "@/data/help";
import { guides } from "@/data/guides";

// 하루에 한 번 다시 만듭니다. 계절 글을 철에 맞춰 내리려면 '지금이 몇 월인지'를
// 알아야 하는데, 정적 생성으로 굳히면 배포한 달에 값이 멈춥니다.
export const revalidate = 86400;
import { CALC_COUNT, calculators } from "@/data/calculators";
import { ROOT_URL, INFO_SITE_NAME } from "@/lib/site";

// 루트(8282114.xyz) 홈 — 급할때 생활안내 허브
// 도메인 자체가 브랜드: 8282(빨리빨리) + 114(안내)

export const metadata: Metadata = {
  title: { absolute: "8282114 - 급할 때 바로 찾는 생활 긴급 안내" },
  description: `카드 분실, 보이스피싱, 야간 병원·약국, 병원비·임금체불까지 — 급할 때 필요한 전화번호와 대처법 ${helpTopics.length}편, 실업급여·퇴직금 등 생활 계산기 ${CALC_COUNT}종을 한 곳에 모았습니다.`,
  alternates: {
    canonical: "/",
    // /en 허브가 ko → 루트, en → /en, x-default → /en 을 내보내고 있어 홈(ko) 쪽에도
    // 같은 3개를 대칭으로 둡니다(2026-12-19 hreflang 정리). /help ↔ /en 쌍과 같은
    // 관례(x-default = 영문판)를 따릅니다.
    languages: {
      ko: `${ROOT_URL}/`,
      en: `${ROOT_URL}/en`,
      "x-default": `${ROOT_URL}/en`,
    },
  },
  openGraph: {
    title: "8282114 - 급할 때 바로 찾는 생활 긴급 안내",
    description:
      "긴급 전화번호, 분실·사기 대처법, 야간 병원 찾기 — 급할 때 필요한 정보 총정리",
    url: "/",
    siteName: INFO_SITE_NAME,
    locale: "ko_KR",
    type: "website",
  },
};

// 이번 달에 앞세울 생활 가이드 — 편집 선택입니다(조회수 데이터가 아닙니다).
// 철마다 사람들이 실제로 찾는 주제가 달라서(연초 최저임금·4대보험, 여름 전기요금)
// 달마다 세 편을 골라 맨 위에 둡니다. 없는 id를 적으면 빌드가 깨집니다.
const MONTHLY_GUIDES: Record<number, string[]> = {
  1: ["year-end-tax-2026", "car-tax-annual-prepay", "minimum-wage-2027"],
  2: ["car-tax-annual-prepay", "year-end-tax-2026", "insurance-rates"],
  3: ["insurance-rates", "severance", "unemployment-benefits"],
  4: ["insurance-rates", "severance", "unemployment-benefits"],
  5: ["severance", "unemployment-benefits", "insurance-rates"],
  6: ["electricity-progressive", "severance", "unemployment-benefits"],
  7: ["electricity-progressive", "severance", "unemployment-benefits"],
  8: ["electricity-progressive", "severance", "pension-reform"],
  9: ["electricity-progressive", "severance", "pension-reform"],
  10: ["severance", "unemployment-benefits", "pension-reform"],
  11: ["severance", "unemployment-benefits", "pension-reform"],
  12: ["year-end-tax-2026", "car-tax-annual-prepay", "minimum-wage-2027"],
};

const missingGuideIds = [...new Set(Object.values(MONTHLY_GUIDES).flat())].filter(
  (id) => !guides.some((g) => g.id === id)
);
if (missingGuideIds.length) {
  throw new Error(`홈 이번 달 가이드에 없는 id: ${missingGuideIds.join(", ")}`);
}

function monthlyGuides(month: number) {
  return (MONTHLY_GUIDES[month] ?? MONTHLY_GUIDES[1])
    .map((id) => guides.find((g) => g.id === id))
    .filter((g): g is (typeof guides)[number] => Boolean(g));
}

// 이번 달에 함께 보여줄 계산기 — MONTHLY_GUIDES 와 같은 편집 선택입니다.
// 12월에는 고향사랑기부제 계산기를 넣었습니다(2026-12-21). 2026년 귀속 세액공제가
// 12월 31일 밤 11시 30분 결제 완료분까지라, 10만·20만원 환급액과 답례품을 비교해
// 이번 달 안에 결정해야 하는 시기이기 때문입니다. 11월까지는 카드 소득공제 계산기를
// 두었고, 9~10월·1~2월 등 연말정산 준비 구간에서 다시 카드 공제로 돌아갑니다.
// 없는 id 를 적으면 가이드와 같은 방식으로 빌드가 깨집니다.
const MONTHLY_CALC: Record<number, string> = {
  1: "card-deduction",
  2: "card-deduction",
  3: "salary",
  4: "salary",
  5: "freelancer-tax",
  6: "electricity",
  7: "electricity",
  8: "electricity",
  9: "card-deduction",
  10: "card-deduction",
  11: "card-deduction",
  12: "hometown-tax",
};

const missingCalcIds = [...new Set(Object.values(MONTHLY_CALC))].filter(
  (id) => !calculators.some((c) => c.id === id)
);
if (missingCalcIds.length) {
  throw new Error(`홈 이번 달 계산기에 없는 id: ${missingCalcIds.join(", ")}`);
}

function monthlyCalc(month: number) {
  const id = MONTHLY_CALC[month];
  return id ? calculators.find((c) => c.id === id) : undefined;
}

/** 상황 카드 하나 — 대표 목록과 접힌 목록이 같은 모양을 씁니다 */
function TopicCard({ topic }: { topic: HelpInfo }) {
  return (
    <Link
      href={`/help/${topic.id}`}
      className="block bg-card rounded-2xl p-4 border border-transparent transition-transform active:scale-[0.98] hover:border-[#2a3a5a] hover:brightness-110"
    >
      <p className="font-semibold text-sm">
        <span aria-hidden="true">{topic.icon}</span> {topic.title}
      </p>
      <p className="text-xs text-[#a0a0b0] mt-1 leading-relaxed">
        {topic.description}
      </p>
    </Link>
  );
}

// 첫 화면 진입로 — 이 사이트가 하는 일 세 가지를 먼저 보여 줍니다.
// 아래 섹션으로 내려가기 전에 "내가 지금 어느 축에 있는지"를 정하는 자리입니다.
const ENTRIES = [
  {
    href: "/help",
    label: "지금 뭔가 터졌다면",
    title: "급할 때 대처법",
    desc: "카드 분실·사기·정전·병원비 — 할 일과 번호부터",
    icon: "🚨",
    color: "#E74C3C",
  },
  {
    href: "/calculators",
    label: "얼마인지 알고 싶다면",
    title: `생활 계산기 ${CALC_COUNT}종`,
    desc: "실수령액·퇴직금·대출·전월세 — 숫자로 바로",
    icon: "🧮",
    color: "#27AE60",
  },
  {
    href: "/guides",
    label: "왜 그런지 궁금하다면",
    title: "제도 가이드",
    desc: "4대보험·전기요금·퇴직금이 정해지는 원리",
    icon: "📘",
    color: "#5B86E5",
  },
];

// 첫 화면 긴급번호 퀵 그리드
const QUICK_NUMBERS = [
  { num: "112", label: "경찰·범죄 신고", color: "#5B86E5" },
  { num: "119", label: "화재·구급", color: "#E74C3C" },
  { num: "110", label: "정부 민원", color: "#27AE60" },
  { num: "1332", label: "보이스피싱·금융", color: "#F39C12" },
  { num: "123", label: "한전 (정전)", color: "#FFD700" },
  { num: "129", label: "보건복지 상담", color: "#8E44AD" },
];

export default function InfoHome() {
  const month = new Date().getMonth() + 1;
  const ordered = orderedHelpTopics(month);
  // 대표 6개만 펼쳐 두고, 나머지는 <details> 안에 둡니다. 조건부 렌더링이 아니라
  // details 라서 접힌 상태에도 DOM 에 남습니다 — 크롤러는 링크를 그대로 봅니다.
  const featured = ordered.slice(0, 6);
  const rest = ordered.slice(6);
  const monthly = monthlyGuides(month);
  const calcOfMonth = monthlyCalc(month);
  // 최근에 손본 글 — date 는 각 글이 마지막으로 바뀐 날입니다(지어낸 날짜 아님).
  // 철이 지난 계절 글은 뺍니다. 11월에 설 선물 글이 "최근 업데이트" 첫 줄에 오면
  // 날짜는 맞아도 관리가 멈춘 사이트처럼 보입니다(orderedHelpTopics 와 같은 이유).
  const recent = [...helpTopics]
    .filter((t) => !t.season || t.season.includes(month))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: INFO_SITE_NAME,
    url: ROOT_URL,
    inLanguage: "ko",
  };

  return (
    <div className="flex flex-col min-h-screen page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <SiteNav />

      {/* Header — 무엇을 하는 사이트인지 한 줄로 */}
      <header className="bg-header px-5 pt-6 pb-5 text-center">
        <h1 className="text-3xl font-bold text-accent tracking-tight">8282114</h1>
        <p className="text-sm text-[#a0a0b0] mt-1.5 leading-relaxed">
          빨리빨리(8282) 찾는 생활 안내(114)
        </p>
        <p className="text-xs text-[#707080] mt-1">
          급할 때 필요한 번호와 순서, 돈 계산을 한 화면에
        </p>
      </header>

      {/* 진입로 3개 — 급한 일 / 계산 / 제도 */}
      <div className="px-5 pb-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {ENTRIES.map((e) => (
            <Link
              key={e.href}
              href={e.href}
              className="group flex items-center gap-3 rounded-2xl bg-card border border-[#2a3a5a] px-4 py-3.5 transition-colors hover:border-accent"
            >
              <span
                aria-hidden="true"
                className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                style={{ backgroundColor: `${e.color}20` }}
              >
                {e.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] text-[#707080]">{e.label}</span>
                <span className="block text-sm font-bold mt-0.5">{e.title}</span>
                <span className="block text-[11px] text-[#a0a0b0] mt-0.5 leading-relaxed">
                  {e.desc}
                </span>
              </span>
              <span aria-hidden="true" className="ml-auto text-accent text-sm shrink-0">
                →
              </span>
            </Link>
          ))}
        </div>
        {/* 10초 정부지원금·절세 파인더 — 나이·소득·주거 5번 클릭으로 내 조건에 맞는
            연말정산·지원금 항목을 추리고 티스토리 상세 가이드로 이어지는 진입 카드. */}
        <Link
          href="/calculators/benefit-finder"
          className="mt-2.5 flex items-center gap-3 rounded-2xl bg-card border border-accent/40 px-4 py-3.5 transition-colors hover:border-accent"
        >
          <span
            aria-hidden="true"
            className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ backgroundColor: "#8B5CF620" }}
          >
            🧭
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] text-[#707080]">
              10초면 내 조건 정리
            </span>
            <span className="block text-sm font-bold mt-0.5">
              정부지원금·절세 10초 파인더
            </span>
            <span className="block text-[11px] text-[#a0a0b0] mt-0.5 leading-relaxed">
              나이·지역·소득·주거·관심 분야 5번 클릭 → 내 해당 항목과 상세 가이드로
            </span>
          </span>
          <span aria-hidden="true" className="ml-auto text-accent text-sm shrink-0">
            →
          </span>
        </Link>
        {/* 실시간 도로 CCTV — 유입이 있는 도구라 홈 첫 화면에서 바로 들어가게 둡니다.
            노선을 ★ 저장해 두면 /tools/cctv 맨 위 '내 즐겨찾기 노선'으로 다시 옵니다. */}
        <Link
          href="/tools/cctv"
          className="mt-2.5 flex items-center gap-3 rounded-2xl bg-card border border-[#2a3a5a] px-4 py-3.5 transition-colors hover:border-accent"
        >
          <span
            aria-hidden="true"
            className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{ backgroundColor: "#0891B220" }}
          >
            📹
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] text-[#707080]">
              출발하기 전에 본다면
            </span>
            <span className="block text-sm font-bold mt-0.5">
              실시간 고속도로 CCTV · 내 즐겨찾기 노선
            </span>
            <span className="block text-[11px] text-[#a0a0b0] mt-0.5 leading-relaxed">
              지금 그곳 날씨·노면을 영상으로 — 노선을 ★ 저장해 두면 다음에 한 번에
            </span>
          </span>
          <span aria-hidden="true" className="ml-auto text-accent text-sm shrink-0">
            →
          </span>
        </Link>
      </div>

      {/* 긴급번호 퀵 그리드 — 서버 렌더링 */}
      <div className="px-5 pt-4 pb-5">
        <div className="flex items-baseline justify-between mb-2.5">
          <h2 className="text-base font-bold">바로 거는 번호</h2>
          <span className="text-[11px] text-[#606070]">
            휴대폰에서 누르면 연결됩니다
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {QUICK_NUMBERS.map((q) => (
            <a
              key={q.num}
              href={`tel:${q.num}`}
              className="bg-card rounded-xl p-3 text-center border border-[#2a3a5a] active:scale-[0.97] transition-transform"
            >
              <p className="text-xl font-bold" style={{ color: q.color }}>
                {q.num}
              </p>
              <p className="text-[10px] text-[#a0a0b0] mt-0.5">{q.label}</p>
            </a>
          ))}
        </div>
      </div>

      {/* 편집 섹션 — 안내 글 27장을 그대로 늘어놓는 대신, 지금 볼 만한 세 편과
          최근에 손본 글을 먼저 보여 줍니다. 첫 화면이 "링크 목록"이 아니라
          편집된 표지가 되게 하는 것이 목적입니다(2026-11 애드센스 개선). */}
      <section className="px-5 pb-6">
        <div className="flex items-baseline justify-between mb-1">
          <h2 className="text-lg font-bold">{month}월에 확인할 것</h2>
          <Link href="/guides" className="text-xs text-[#a0a0b0] hover:text-accent shrink-0">
            가이드 전체 →
          </Link>
        </div>
        <p className="text-xs text-[#606070] mb-3">
          요율·제도가 바뀌는 시기라 지금 다시 볼 만한 글입니다
        </p>
        <div className="card-grid">
          {monthly.map((g) => (
            <Link
              key={g.id}
              href={`/guides/${g.id}`}
              className="block bg-card rounded-2xl p-4 border border-[#2a3a5a] hover:border-accent transition-colors"
            >
              <p className="text-[11px] text-[#707080]">최근 수정 {g.updated}</p>
              <p className="font-semibold text-sm mt-1">
                <span aria-hidden="true">{g.icon}</span> {g.title}
              </p>
              <p className="text-xs text-[#a0a0b0] mt-1 leading-relaxed">
                {g.description}
              </p>
            </Link>
          ))}
        </div>
        {/* 이번 달 계산기 — 가이드 세 편 아래 한 장. 글이 설명하는 제도를 숫자로
            확인하는 자리라 링크를 한 번 더 둘 이유가 있고, 계산기 쪽으로 들어오는
            홈 링크가 허브(/calculators) 하나뿐이던 상태도 여기서 풀립니다. */}
        {calcOfMonth && (
          <Link
            href={`/calculators/${calcOfMonth.id}`}
            className="mt-2.5 flex items-center justify-between gap-3 bg-card rounded-2xl p-4 border border-accent/40 hover:border-accent transition-colors"
          >
            <span>
              <span className="block text-[11px] text-[#707080]">
                이번 달 계산기
              </span>
              <span className="block font-semibold text-sm mt-0.5">
                <span aria-hidden="true">{calcOfMonth.icon}</span>{" "}
                {calcOfMonth.name}
              </span>
              <span className="block text-xs text-[#a0a0b0] mt-1 leading-relaxed">
                {calcOfMonth.card}
              </span>
            </span>
            <span className="text-accent text-sm shrink-0">→</span>
          </Link>
        )}
      </section>

      {/* 상황별 안내 카드 — 대표 6개 + 접기. 접힌 카드도 DOM 에 남습니다. */}
      <div className="px-5 pb-5 flex-1">
        <div className="flex items-baseline justify-between mb-1">
          <h2 className="text-lg font-bold">상황별 대처 안내</h2>
          <Link href="/help" className="text-xs text-[#a0a0b0] hover:text-accent shrink-0">
            {helpTopics.length}편 전체 →
          </Link>
        </div>
        <p className="text-xs text-[#606070] mb-3">
          지금 겪고 있는 일을 고르면, 할 일과 번호가 순서대로 나옵니다
        </p>
        <div className="card-grid">
          {featured.map((topic) => (
            <TopicCard key={topic.id} topic={topic} />
          ))}
        </div>

        {rest.length > 0 && (
          <details className="mt-3 group">
            <summary className="cursor-pointer list-none rounded-xl px-4 py-3 text-sm text-[#a0a0b0] hover:text-accent border border-[#2a3a5a] bg-[#16213e]">
              나머지 {rest.length}가지 상황 펼쳐 보기
            </summary>
            <div className="card-grid mt-2.5">
              {rest.map((topic) => (
                <TopicCard key={topic.id} topic={topic} />
              ))}
            </div>
          </details>
        )}
      </div>

      {/* 최근 업데이트 — 목록은 카드 사이가 아니라 한 덩어리로 */}
      <section className="px-5 pb-5">
        <h2 className="text-lg font-bold mb-3">최근 업데이트</h2>
        <ul className="bg-card rounded-2xl divide-y divide-[#2a3a5a] overflow-hidden">
          {recent.map((t) => (
            <li key={t.id}>
              <Link
                href={`/help/${t.id}`}
                className="flex items-baseline justify-between gap-3 px-4 py-3 hover:bg-[#16213e] transition-colors"
              >
                <span className="text-sm text-[#c0c8d8] break-keep">
                  <span aria-hidden="true">{t.icon}</span> {t.title}
                </span>
                <time dateTime={t.date} className="text-[11px] text-[#606070] shrink-0">
                  {t.date}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* SEO 콘텐츠 — 크롤러용 정적 텍스트 */}
      <section className="px-5 pb-6">
        <div className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold mb-3 text-accent">
            8282114는 어떤 사이트인가요?
          </h2>
          <p className="text-sm text-[#a0a0b0] leading-relaxed mb-4">
            급한 일이 생겼을 때 어디에 전화해야 할지, 무엇부터 해야 할지
            헤매지 않도록 — 긴급 전화번호와 상황별 대처법을 검증된 공공기관
            정보 기준으로 정리한 생활 안내 서비스입니다. 카드 분실, 보이스피싱,
            야간 병원 찾기, 정전·가스 신고까지 상황별 페이지를 북마크해두세요.
          </p>
          <ul className="text-xs text-[#a0a0b0] leading-relaxed space-y-1.5">
            <li>• 긴급 전화번호 총정리 — 신고·상담·민원 번호 한 페이지에</li>
            <li>• 상황별 대처 안내 {helpTopics.length}편 — 분실·사기·응급·체불·병원비</li>
            <li>• 생활 계산기 {CALC_COUNT}종 — 실업급여·퇴직금부터 전기요금까지</li>
            <li>• <Link href="/calculators/benefit-finder" className="text-accent underline underline-offset-2">10초 정부지원금·절세 파인더</Link> — 나이·소득·주거 5번 클릭으로 내 지원금·절세 항목 찾기</li>
            <li>• 전국 도로 CCTV — 고속도로·국도 실시간 영상, 노선 ★ 즐겨찾기</li>
            <li>• English guides — 한국에 사는 외국인을 위한 같은 안내의 영문판</li>
          </ul>
          <p className="text-xs text-[#a0a0b0] mt-4 leading-relaxed">
            그 밖에{" "}
            <Link href="/tools/cctv" className="text-accent underline underline-offset-2">
              전국 도로 CCTV
            </Link>
            와{" "}
            <Link href="/en" className="text-accent underline underline-offset-2">
              English guides
            </Link>
            도 같은 방식으로 운영합니다.
          </p>
        </div>
      </section>

      {/* Ad - bottom (제휴 배너는 콘텐츠 이후 최하단)
          캐러셀 iframe(CoupangBanner)은 Access Denied 노출·클릭 미추적 때문에
          골드박스 링크 카드로 교체했습니다. */}
      <div className="px-5 pb-6">
        <AdBanner format="horizontal" />
        {/* 카카오 애드핏 — 매체 심사를 위해 실제 광고 요청이 필요합니다(components/AdFitBanner.tsx). */}
        <AdFitBanner className="mt-3" />
        <CoupangGoldbox className="mt-4" placement="home" />
      </div>

      {/* Footer */}
      <footer className="px-5 py-4 text-center border-t border-[#2a3a5a]">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-2">
          <Link href="/about" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            소개
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/contact" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            문의
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/privacy" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            개인정보처리방침
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/terms" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            이용약관
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link href="/en" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            🌐 English
          </Link>
        </div>
        {/* 2026-11: 퀴즈·오목·방탈출·MBTI·밈·프롬프트 링크를 여기서 뺐습니다.
            페이지는 그대로 열리고 /sitemap 에서 찾아갈 수 있습니다.

            이유: 홈이 구글에게 "나는 긴급안내이자 퀴즈이자 MBTI이자 밈 사이트"라고
            말하고 있었습니다. 2026-10 에 본문 카드를 내린 이유가 정확히 그건데
            푸터가 남아 같은 신호를 계속 보냈습니다. 색인 265개 중 170개가 noindex
            인데 그 입구가 사실상 이 줄 하나였습니다. 애드센스 심사도 사이트 전체를
            봅니다 — 저품질로 한 번 거절당한 그 콘텐츠로 가는 길이 홈에 있었습니다.

            /tools 는 남깁니다. /tools/cctv 와 /tools/insta-follow-check 가 색인
            대상이고 그 허브입니다. 나머지로 가는 길은 /about 에 한 줄로 옮겼습니다. */}
        <p className="text-[11px] text-[#606070] mb-2">
          <Link href="/tools" className="hover:text-[#a0a0b0]">
            생활 도구
          </Link>
        </p>
        <p className="text-xs text-[#606070]">
          © 2026 8282114 — 기관 번호·제도는 변경될 수 있으니 참고용으로
          활용하세요.
        </p>
      </footer>
    </div>
  );
}
