import type { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import AdFitBanner from "@/components/AdFitBanner";
import CoupangGoldbox from "@/components/CoupangGoldbox";
import SiteNav from "@/components/SiteNav";
import EditorialImage from "@/components/EditorialImage";
import { editorialOgImage } from "@/data/editorial";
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
  // 2027-01-02 대개편 — 사이트 정체성을 한 문장으로 좁혔습니다.
  // "급할 때 바로 찾는 생활 대처" + "2027 수당·세금 계산기" 두 축만 앞세우고,
  // 영문 가이드(/en)는 색인에서 내렸습니다(indexPolicy.ts).
  title: {
    absolute: "8282114 — 급할 때 바로 찾는 생활 대처 & 2027 수당·세금 계산기",
  },
  description: `2027년 최저임금 10,700원 기준 야간·연장·휴일수당 계산기와 2027년 1월 연말정산·자동차세 연납, 정부지원금 10초 파인더 — 그리고 카드 분실·보이스피싱·병원비·임금체불 때 바로 보는 대처법 ${helpTopics.length}편을 한 곳에 모았습니다.`,
  alternates: {
    canonical: "/",
    // 2027-01-02 — /en 은 색인에서 내렸습니다(noindex, follow). hreflang 짝도 걷어냈습니다.
  },
  openGraph: {
    title: "8282114 — 급할 때 바로 찾는 생활 대처 & 2027 수당·세금 계산기",
    description:
      "야간·연장·휴일수당 계산기(2027 최저시급 10,700원), 연말정산·자동차세 연납, 그리고 급할 때 대처법과 번호",
    url: "/",
    siteName: INFO_SITE_NAME,
    locale: "ko_KR",
    type: "website",
    images: editorialOgImage("/") ? [editorialOgImage("/")!] : undefined,
  },
};

// 2027년 1월 첫 화면에 전면 배치하는 핵심 도구 4종 (2027-01-02 대개편).
// 1월에 사람들이 실제로 찾는 것 — 2027 최저임금 수당, 연말정산 간소화, 자동차세 연납,
// 내 조건의 지원금·절세 — 으로 바로 들어가는 입구입니다. 없는 id·경로를 적으면
// 아래 KNOWN_CALC_IDS·KNOWN_GUIDE_IDS 검사에서 빌드가 깨집니다.
const KILLER_TOOLS = [
  {
    href: "/calculators/night-shift-pay",
    badge: "2027 최저시급 10,700원",
    title: "야간·연장·휴일수당 계산기",
    desc: "야간 1.5배 16,050원 → 연장 겹치면 2배 21,400원, 주휴수당·실수령까지",
    icon: "🌙",
    color: "#F59E0B",
  },
  {
    href: "/calculators/benefit-finder",
    badge: "5번 클릭이면 끝",
    title: "정부지원금·절세 10초 파인더",
    desc: "나이·소득·주거만 고르면 내 연말정산·지원금 항목만 추려 드립니다",
    icon: "🧭",
    color: "#8B5CF6",
  },
  {
    href: "/guides/year-end-tax-2026",
    badge: "1월 15일 간소화 개통",
    title: "2026년 귀속 연말정산 체크리스트",
    desc: "1월 19일 일괄제공 동의 전에 챙길 날짜와 공제 — 지금 확인하세요",
    icon: "🧾",
    color: "#27AE60",
  },
  {
    href: "/guides/car-tax-annual-prepay",
    badge: "1월 16일~2월 1일",
    title: "2027 자동차세 연납 4.58%",
    desc: "연납 기간과 위택스 신청 순서, 차를 팔 때 환급까지",
    icon: "🚗",
    color: "#5B86E5",
  },
];

const KNOWN_CALC_IDS = new Set(calculators.map((c) => c.id));
const KNOWN_GUIDE_IDS = new Set(guides.map((g) => g.id));
for (const t of KILLER_TOOLS) {
  const [section, id] = t.href.split("/").filter(Boolean);
  const known = section === "calculators" ? KNOWN_CALC_IDS.has(id) : KNOWN_GUIDE_IDS.has(id);
  if (!known) throw new Error(`홈 핵심 도구에 없는 경로: ${t.href}`);
}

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
  1: "night-shift-pay",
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

/** 상황 카드 하나 — 대표 목록과 접힌 목록이 같은 모양을 씁니다.
 *  홈 카드 문구는 상세 페이지 설명(topic.description)을 그대로 옮기지 않고
 *  홈에서만 쓰는 짧은 안내(HOME_TEASERS)를 씁니다 — 같은 문장이 홈·허브·상세
 *  화면에 세 번 반복되던 중복을 줄이기 위해서입니다(2026-12-28).
 *  접힌 나머지 목록은 제목만 보여 카드가 길어지지 않게 합니다. */
function TopicCard({ topic, teaser }: { topic: HelpInfo; teaser?: string }) {
  return (
    <Link
      href={`/help/${topic.id}`}
      className="block bg-card rounded-2xl p-4 border border-transparent transition-transform active:scale-[0.98] hover:border-[#2a3a5a] hover:brightness-110"
    >
      <p className="font-semibold text-sm">
        <span aria-hidden="true">{topic.icon}</span> {topic.title}
      </p>
      {teaser && (
        <p className="text-xs text-[#a0a0b0] mt-1 leading-relaxed">{teaser}</p>
      )}
    </Link>
  );
}

// 홈 전용 한 줄 안내 — 도움말 37편 각각에 대해 "언제 눌러야 하는지"만 적었습니다.
// 상세 페이지의 description 과 다른 문장이라, 홈과 /help·상세가 같은 문장을
// 나눠 갖지 않습니다.
const HOME_TEASERS: Record<string, string> = {
  "chuseok-gift": "설 선물 예산·법정 한도·배송 마감을 한 번에 비교",
  "emergency-numbers": "112·119·1332 등 상황별로 누를 번호만 모음",
  "lost-card": "카드사 일괄 분실신고, 한 통화로 끝내는 순서",
  "lost-phone": "원격 잠금 → 회선 정지 → 명의도용 차단 3단계",
  "night-hospital": "지금 문 연 병원·당번 약국을 찾는 공식 방법",
  "medical-cost": "돈이 없어도 진료받는 대지급·지원 제도",
  "voice-phishing": "이체 직후 1분 — 지급정지부터 환급까지",
  "utility-outage": "정전·단수·가스 냄새, 신고 전화와 첫 확인",
  "frozen-pipes": "계량기 유리부터 보고 녹이는 순서",
  "locked-out": "업체 부르기 전 3분 — 9V 건전지와 비상해제",
  "secondhand-scam": "증거 확보부터 ECRM 신고·피해금 회수까지",
  "car-accident": "사고 직후 1분 — 비상등·사진·보험 접수",
  "unpaid-wages": "진정 접수, 증거, 대지급금까지 순서대로",
  "noise-complaint": "당장 시끄러울 때 할 수 있는 일과 1661-2642",
  "outdoor-injury": "벌침·뱀·개 물림, 응급처치와 배상 청구",
  "urgent-passport": "출국 임박 — 인천공항 긴급여권 당일 발급",
  "privacy-leak": "유출된 정보별 5가지 무료 차단 서비스",
  "rental-repair": "누수·보일러·곰팡이, 집주인과 세입자 부담",
  "moving-checklist": "2주 전 예약부터 전입신고·확정일자까지",
  "missing-person": "182 즉시 신고와 골든타임 준비",
  "jeonse-check": "등기부등본 3가지와 안전 특약 문구",
  "natural-disaster": "홍수·산사태·지진해일 대피와 재난지원금",
  "supplement-guide": "영양제별 복용 시간과 피해야 할 조합",
  "hidden-money": "5분이면 끝나는 휴면예금·숨은 보험금 조회",
  "gym-refund": "위약금 10% 법정 상한과 환불 계산법",
  "online-refund": "단순변심도 7일 — 반품비·거절 대응",
  "telecom-cancel": "약정 위약금 계산과 분쟁조정 신청",
  "flight-delay": "지연 2시간부터 보상 기준과 청구 방법",
  "fire": "소화기 하나 vs 대피, 연기 속 이동법",
  "car-wont-start": "배터리인지 구분하는 소리와 점프 순서",
  "boiler-breakdown": "에러 코드별 확인과 가스 냄새 대처",
  "parcel-lost": "배송완료인데 없을 때 확인 순서와 배상",
  "transit-lost": "택시·지하철·버스별 유실물 찾는 곳",
  "phone-water": "전원 끄고 유심 빼고 세워 말리기",
  "parking-blocked": "연락처→관리사무소→112, 공공도로 신고",
  "emergency-kit": "정전·한파 때 먼저 품절되는 것들",
  "report-rewards": "2026년 포상금 한도와 신고처 정리",
};

// 홈의 이번 달 가이드·계산기 카드에만 쓰는 한 줄 — guides·calculators 데이터의
// 설명을 그대로 쓰지 않아 같은 문장이 홈과 목록 페이지에 겹치지 않습니다.
const HOME_GUIDE_LINES: Record<string, string> = {
  "year-end-tax-2026": "1월 15일 간소화 개통 전에 챙길 날짜와 공제",
  "car-tax-annual-prepay": "1월 16일~2월 1일, 연세액 4.58% 할인",
  "minimum-wage-2027": "2027년 최저임금과 월 환산액 계산",
  "insurance-rates": "2027년 4대보험 요율과 내 부담액",
  "severance": "마지막 3개월 평균임금으로 계산하는 법",
  "unemployment-benefits": "수급 조건과 2026년 상한 68,100원",
  "electricity-progressive": "누진제 구간별 단가와 절약 포인트",
  "pension-reform": "보험료율 인상 일정과 소득대체율 43%",
};

const HOME_CALC_LINES: Record<string, string> = {
  "night-shift-pay": "2027 최저시급 10,700원 기준 — 야간 1.5배·연장 겹치면 2배",
  "card-deduction": "총급여 25% 초과분부터 — 내 공제액 바로 계산",
  salary: "4대보험·소득세 떼고 통장에 들어오는 월급",
  "freelancer-tax": "3.3% 떼는 금액과 환급 가능성 확인",
  electricity: "누진제 포함 이번 달 예상 전기요금",
  "hometown-tax": "10만 원은 공제 100%, 답례품까지 합친 실효 혜택",
};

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
    desc: "야간·연장수당·실수령액·퇴직금 — 2027 요율로 숫자까지",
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

// 홈에서 처음 오는 사람이 가장 많이 묻는 질문 — 다른 페이지 FAQ 와 겹치지 않게
// 홈 이용 방법만 답합니다(2026-12-28). FAQPage 구조화 데이터와 1:1로 같습니다.
const HOME_FAQ: { q: string; a: string }[] = [
  {
    q: "지금 무슨 일이 벌어졌는데 어디부터 봐야 하나요?",
    a: "119·112가 필요한 일이면 번호를 먼저 누르고, 그 밖에는 아래 '상황별 대처 안내'에서 지금 겪는 상황을 고르세요. 각 글 맨 위에 지금 할 일과 연락처가 순서대로 있습니다.",
  },
  {
    q: "얼마를 받을 수 있는지 궁금합니다.",
    a: "실업급여·퇴직금·연말정산처럼 금액이 걸린 일은 생활 계산기에서 숫자로 먼저 확인하세요. 계산기 아래에는 같은 제도를 설명하는 생활 가이드가 연결돼 있습니다.",
  },
  {
    q: "여기 적힌 번호와 절차를 믿어도 되나요?",
    a: "전화번호와 절차는 소관 기관의 공식 안내만 대조해 적었고, 각 글 아래에 출처와 확인 날짜를 남겼습니다. 기준이 바뀌면 해당 글과 계산기를 같은 날 함께 고칩니다.",
  },
  {
    q: "제가 입력한 정보는 어디로 가나요?",
    a: "계산기 입력값과 파일 도구에 올린 파일은 내 브라우저 안에서만 처리됩니다. 회원가입이 없고, 입력한 값을 서버에 저장하지 않습니다.",
  },
  {
    q: "휴대폰에서도 쓸 수 있나요?",
    a: "네. 화면 폭에 맞춰 카드가 세로로 정리되고, 바로 거는 번호는 누르면 전화 앱이 열립니다. 브라우저의 홈 화면에 추가해 두면 앱처럼 바로 열 수 있습니다.",
  },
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
    "@graph": [
      {
        "@type": "WebSite",
        name: INFO_SITE_NAME,
        url: ROOT_URL,
        inLanguage: "ko",
      },
      {
        "@type": "FAQPage",
        mainEntity: HOME_FAQ.map((f) => ({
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

      <SiteNav />

      {/* Header — 무엇을 하는 사이트인지 한 줄로 */}
      <header className="bg-header px-5 pt-6 pb-5 text-center">
        <h1 className="text-3xl font-bold text-accent tracking-tight">8282114</h1>
        <p className="text-sm font-semibold text-[#e8e8f0] mt-1.5 leading-relaxed break-keep">
          급할 때 바로 찾는 생활 대처 &amp; 2027 수당·세금 계산기
        </p>
        <p className="text-xs text-[#707080] mt-1 leading-relaxed break-keep">
          카드 분실·사기·병원비는 번호부터, 야간수당·연말정산·자동차세 연납은 숫자로 바로
        </p>
        <EditorialImage path="/" priority className="mt-4 text-left" />
      </header>

      {/* 2027년 1월 핵심 도구 4종 — 첫 화면 맨 위에 전면 배치 (2027-01-02 대개편) */}
      <section className="px-5 pt-1 pb-2" aria-labelledby="killer-tools">
        <h2 id="killer-tools" className="text-base font-bold mb-2.5">
          2027년 1월, 지금 필요한 도구 4가지
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {KILLER_TOOLS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group flex items-start gap-3 rounded-2xl bg-card border border-accent/40 px-4 py-3.5 transition-colors hover:border-accent"
            >
              <span
                aria-hidden="true"
                className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                style={{ backgroundColor: `${t.color}20` }}
              >
                {t.icon}
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] text-[#F59E0B] font-semibold">
                  {t.badge}
                </span>
                <span className="block text-sm font-bold mt-0.5 leading-snug">
                  {t.title}
                </span>
                <span className="block text-[11px] text-[#a0a0b0] mt-0.5 leading-relaxed break-keep">
                  {t.desc}
                </span>
              </span>
              <span aria-hidden="true" className="ml-auto text-accent text-sm shrink-0">
                →
              </span>
            </Link>
          ))}
        </div>
      </section>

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
        {/* 2027-01-02 대개편 — 정부지원금 파인더는 맨 위 핵심 도구 4종으로 올렸고,
            도로 CCTV는 정체성(생활 대처·2027 수당·세금)에서 비켜 상단 큰 카드에서는
            빼되 한 줄 링크는 남깁니다(색인·기능 유지). */}
        <Link
          href="/tools/cctv"
          className="mt-2.5 flex items-center justify-between gap-3 rounded-2xl bg-card border border-[#2a3a5a] px-4 py-2.5 text-xs text-[#a0a0b0] hover:border-accent transition-colors"
        >
          <span className="break-keep">
            📹 출발 전 도로 상황이 궁금하다면 — 실시간 고속도로 CCTV
          </span>
          <span aria-hidden="true" className="text-accent shrink-0">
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

      {/* 빠른 대처 5줄 — 홈에서만 쓰는 짧은 요약. 카드로 들어가기 전에 가장 흔한
          다섯 상황의 첫 행동만 미리 보여 줍니다(2026-12-28). */}
      <section className="px-5 pb-5">
        <div className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold mb-3">지금 벌어졌다면 — 첫 행동 다섯 가지만</h2>
          <ul className="space-y-2 text-sm text-[#a0a0b0] leading-relaxed break-keep">
            <li>• <strong className="text-[#e8e8f0]">카드를 잃어버렸다</strong> — 카드사 콜센터에 일괄 분실신고를 요청하고, 간편결제에 묶인 카드도 함께 정지하세요.</li>
            <li>• <strong className="text-[#e8e8f0]">돈을 보내버렸다</strong> — 112와 해당 은행에 즉시 지급정지를 요청하세요. 지급정지는 빠를수록 좋으니 밤이라도 바로 연락합니다.</li>
            <li>• <strong className="text-[#e8e8f0]">병원비가 없다</strong> — 응급실에서는 원무과에 응급의료비 대지급을 신청할 수 있습니다.</li>
            <li>• <strong className="text-[#e8e8f0]">문이 안 열린다</strong> — 도어락이면 9V 건전지로 바깥쪽 비상전원 단자를 대고 비밀번호를 눌러 보세요.</li>
            <li>• <strong className="text-[#e8e8f0]">월급을 못 받았다</strong> — 고용노동부 1350에 상담하고 노동포털에서 온라인 진정을 접수할 수 있습니다.</li>
          </ul>
        </div>
      </section>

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
                {HOME_GUIDE_LINES[g.id] ?? g.description}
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
                {HOME_CALC_LINES[calcOfMonth.id] ?? calcOfMonth.card}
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
            <TopicCard
              key={topic.id}
              topic={topic}
              teaser={HOME_TEASERS[topic.id]}
            />
          ))}
        </div>

        {rest.length > 0 && (
          <details className="mt-3 group">
            <summary className="cursor-pointer list-none rounded-xl px-4 py-3 text-sm text-[#a0a0b0] hover:text-accent border border-[#2a3a5a] bg-[#16213e]">
              나머지 {rest.length}가지 상황 펼쳐 보기
            </summary>
            <div className="card-grid mt-2.5">
              {rest.map((topic) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  teaser={HOME_TEASERS[topic.id]}
                />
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
            8282114는 빨리빨리(8282) 찾는 안내(114)라는 이름 그대로, 급할 때
            헤매지 않도록 상황별 대처법과 번호를 정리하고 2027년 수당·세금을
            숫자로 확인하는 계산기를 제공합니다. 카드 분실, 보이스피싱,
            야간 병원 찾기, 임금체불까지 공공기관 안내 기준으로 정리한 페이지를
            북마크해두세요.
          </p>
          <ul className="text-xs text-[#a0a0b0] leading-relaxed space-y-1.5">
            <li>• <Link href="/calculators/night-shift-pay" className="text-accent underline underline-offset-2">2027 야간·연장·휴일수당 계산기</Link> — 최저시급 10,700원 기준 1.5배·2.0배 가산과 주휴수당·예상 실수령액</li>
            <li>• <Link href="/guides/year-end-tax-2026" className="text-accent underline underline-offset-2">2026년 귀속 연말정산 체크리스트</Link> · <Link href="/guides/car-tax-annual-prepay" className="text-accent underline underline-offset-2">2027 자동차세 연납 4.58%</Link> — 1월에 챙길 일정과 공제</li>
            <li>• 상황별 대처 안내 {helpTopics.length}편 — 분실·사기·응급·체불·병원비</li>
            <li>• 생활 계산기 {CALC_COUNT}종 — 연봉 실수령액·퇴직금·최저임금부터 전기요금까지</li>
            <li>• 긴급 전화번호 총정리 — 신고·상담·민원 번호 한 페이지에</li>
            <li>• 전국 도로 CCTV — 고속도로 실시간 영상, 출발 전 노면 확인용</li>
          </ul>
          <p className="text-xs text-[#a0a0b0] mt-4 leading-relaxed">
            돈이 걸린 일은 계산기와 제도 가이드에서 숫자와 원리를 함께 확인하고,
            급하게 벌어진 일은 상황별 대처 안내에서 지금 할 일부터 보세요. 모든
            페이지는 회원가입 없이 브라우저에서 바로 열립니다.
          </p>
          <p className="text-xs text-[#a0a0b0] mt-4 leading-relaxed break-keep">
            8282114의 모든 안내는 국가법령정보센터·정부24·금융감독원·국민건강보험공단·한국전력
            같은 공식 자료를 대조해 씁니다. 요율이 법령으로 정해지는 계산기는 페이지마다 마지막
            대조일을 표시하고, 기준이 바뀌면 계산식과 설명을 같은 날 함께 고칩니다. 지어낸 후기나
            과장된 문구 없이, 읽는 사람이 바로 쓸 수 있는 번호와 순서만 담았습니다.
          </p>
        </div>
      </section>

      {/* 홈 이용 FAQ — 처음 방문한 사람의 질문에 답하고 FAQPage 구조화 데이터로도 냅니다. */}
      <section className="px-5 pb-6">
        <div className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold mb-4 text-accent">
            처음 오셨다면 자주 묻는 질문
          </h2>
          <div className="space-y-4">
            {HOME_FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1 break-keep">
                  Q. {f.q}
                </h3>
                <p className="text-xs text-[#a0a0b0] leading-relaxed break-keep">
                  {f.a}
                </p>
              </div>
            ))}
          </div>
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
