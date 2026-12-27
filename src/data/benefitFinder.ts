// 「10초 정부지원금·절세 파인더」 — 조건 선택지와 결과 항목의 단일 소스.
//
// 숫자는 2026-12-27 기준으로 공식 안내와 티스토리 상세 글에서 확인한 값만 씁니다.
//   · 연말정산 마감·연금저축·IRP·카드·의료비·교육비·월세·청약 — /330·/214·/220·/238·/302·/235·/171
//   · 고향사랑기부제 — /232
//   · ISA·연금계좌 전환 — /293
//   · 청년미래적금 3차 모집 — /217 (금융위원회 2026-12-03 보도참고)
//   · 전세보증금반환보증 보증료 지원 — /151
//   · 2027년 달라지는 제도 — /247 (2026-12-02 국회 본회의 통과 예산·세법 기준)
//   · 전월세 전환율 — /230, 프리랜서 3.3% — /241
// 티스토리 링크는 전부 라이브 HTTP 200을 확인한 글(/330·214·220·232·238·293·302·151·217·247·171·235·230·241)만 씁니다.
// 2027년 예정 항목은 '예정' 배지와 주의 문구를 함께 달아 확정 공고처럼 읽히지 않게 합니다.

export const FINDER_PATH = "/calculators/benefit-finder";
export const FINDER_URL = "https://8282114.xyz/calculators/benefit-finder";

export type AgeBand = "youth" | "mid" | "senior";
export type Region = "seoul" | "metro" | "local";
export type IncomeBand = "low" | "mid1" | "mid2" | "high";
export type JobKind = "employee" | "freelancer";
export type HousingKind = "monthly" | "jeonse" | "own";
export type Topic = "tax" | "housing" | "youth" | "life";

export interface Profile {
  age: AgeBand;
  region: Region;
  income: IncomeBand;
  job: JobKind;
  housing: HousingKind;
  topics: Topic[];
}

export interface Option<T extends string> {
  value: T;
  label: string;
}

export const AGE_OPTIONS: Option<AgeBand>[] = [
  { value: "youth", label: "청년 (만 19~34세)" },
  { value: "mid", label: "만 35~39세" },
  { value: "senior", label: "만 40세 이상" },
];

export const REGION_OPTIONS: Option<Region>[] = [
  { value: "seoul", label: "서울" },
  { value: "metro", label: "수도권 (경기·인천)" },
  { value: "local", label: "비수도권" },
];

export const INCOME_OPTIONS: Option<IncomeBand>[] = [
  { value: "low", label: "3,000만원 이하" },
  { value: "mid1", label: "3,000~5,500만원" },
  { value: "mid2", label: "5,500~8,000만원" },
  { value: "high", label: "8,000만원 초과" },
];

export const JOB_OPTIONS: Option<JobKind>[] = [
  { value: "employee", label: "직장인 (근로소득)" },
  { value: "freelancer", label: "프리랜서·사업자" },
];

export const HOUSING_OPTIONS: Option<HousingKind>[] = [
  { value: "monthly", label: "월세" },
  { value: "jeonse", label: "전세" },
  { value: "own", label: "자가·기타" },
];

export const TOPIC_OPTIONS: Option<Topic>[] = [
  { value: "tax", label: "연말정산·세액공제" },
  { value: "housing", label: "주거·전월세" },
  { value: "youth", label: "청년·자산형성" },
  { value: "life", label: "생활비 절약" },
];

export const ALL_TOPICS: Topic[] = ["tax", "housing", "youth", "life"];
/** URL 기본값 — 모든 관심 분야를 고른 상태와 같습니다 */
export const ALL_TOPICS_PARAM = ALL_TOPICS.join(",");

/** 첫 화면 기본 조건 — 20~30대 서울 직장인 월세(가장 많이 찾는 조합) */
export const DEFAULT_PROFILE: Profile = {
  age: "youth",
  region: "seoul",
  income: "mid1",
  job: "employee",
  housing: "monthly",
  topics: ALL_TOPICS,
};

export function pickOption<T extends string>(
  raw: string,
  options: Option<T>[],
  fallback: T
): T {
  return options.some((o) => o.value === raw) ? (raw as T) : fallback;
}

export function parseTopics(raw: string): Topic[] {
  const picked = raw
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is Topic => (ALL_TOPICS as string[]).includes(s));
  return picked.length ? picked : ALL_TOPICS;
}

export function topicsParam(topics: Topic[]): string {
  // 항목 순서를 고정해 같은 선택이 늘 같은 문자열이 되게 합니다
  const ordered = ALL_TOPICS.filter((t) => topics.includes(t));
  return ordered.length ? ordered.join(",") : ALL_TOPICS_PARAM;
}

const labelOf = <T extends string>(options: Option<T>[], value: T) =>
  options.find((o) => o.value === value)?.label ?? value;

/** 화면·복사 문구에 쓰는 조건 한 줄 요약 */
export function profileLabel(p: Profile): string {
  return [
    labelOf(AGE_OPTIONS, p.age),
    labelOf(REGION_OPTIONS, p.region),
    labelOf(INCOME_OPTIONS, p.income),
    labelOf(JOB_OPTIONS, p.job),
    labelOf(HOUSING_OPTIONS, p.housing),
  ].join(" · ");
}

/** 조건 공유 URL의 쿼리 문자열 — 기본값과 같은 항목은 뺍니다 */
export function profileQuery(p: Profile): string {
  const q = new URLSearchParams();
  if (p.age !== DEFAULT_PROFILE.age) q.set("age", p.age);
  if (p.region !== DEFAULT_PROFILE.region) q.set("region", p.region);
  if (p.income !== DEFAULT_PROFILE.income) q.set("income", p.income);
  if (p.job !== DEFAULT_PROFILE.job) q.set("job", p.job);
  if (p.housing !== DEFAULT_PROFILE.housing) q.set("housing", p.housing);
  const tp = topicsParam(p.topics);
  if (tp !== ALL_TOPICS_PARAM) q.set("topics", tp);
  return q.toString();
}

export function shareUrl(p: Profile): string {
  const q = profileQuery(p);
  return q ? `${FINDER_URL}?${q}` : FINDER_URL;
}

export interface FinderLink {
  href: string;
  label: string;
}

export interface TistoryLink {
  url: string;
  label: string;
}

export interface FinderItem {
  id: string;
  icon: string;
  title: string;
  topics: Topic[];
  /** 2026년 12월 31일 마감 항목 — D-day 배지와 마감 안내를 붙입니다 */
  yearEndDeadline?: true;
  /** 마감 외 배지 문구 (예: "2027년 1분기 예정") */
  badge?: string;
  /** 카드 한 줄 요약 */
  summary: string;
  /** 내 조건에 해당하는 이유 — 조건에 따라 달라지는 문장 */
  reason: (p: Profile) => string;
  /** 주의사항·공식 확인처 */
  caution: string;
  match: (p: Profile) => boolean;
  /** match가 false일 때 왜 빠졌는지 */
  excludeReason: (p: Profile) => string;
  /** 내부 계산기·가이드 링크 (첫 항목을 대표 버튼으로 표시) */
  internal: FinderLink[];
  /** 티스토리 상세 가이드 — 전부 라이브 HTTP 200 확인 글 */
  tistory: TistoryLink[];
  /** 결과 정렬 순서 (작을수록 위) */
  order: number;
}

const T = {
  p330: { url: "https://developerjin.tistory.com/330", label: "연말정산 12월 31일 마감 체크리스트" },
  p214: { url: "https://developerjin.tistory.com/214", label: "연금저축·IRP 세액공제 900만원 총정리" },
  p220: { url: "https://developerjin.tistory.com/220", label: "월세 세액공제 조건·17%·15% 총정리" },
  p232: { url: "https://developerjin.tistory.com/232", label: "2026 고향사랑기부제 40% 확대 총정리" },
  p238: { url: "https://developerjin.tistory.com/238", label: "의료비·교육비 세액공제 총정리" },
  p293: { url: "https://developerjin.tistory.com/293", label: "ISA 비과세·연금계좌 전환 총정리" },
  p302: { url: "https://developerjin.tistory.com/302", label: "2026년 귀속 연말정산 달라지는 점" },
  p151: { url: "https://developerjin.tistory.com/151", label: "전세보증금반환보증 보증료 지원 총정리" },
  p217: { url: "https://developerjin.tistory.com/217", label: "청년미래적금 3차 모집 대상 확대 총정리" },
  p247: { url: "https://developerjin.tistory.com/247", label: "2027년 달라지는 제도·정부 혜택 총정리" },
  p171: { url: "https://developerjin.tistory.com/171", label: "신용카드·체크카드 소득공제 총정리" },
  p235: { url: "https://developerjin.tistory.com/235", label: "2026 주택청약 소득공제 300만원 총정리" },
  p230: { url: "https://developerjin.tistory.com/230", label: "전월세 전환율 계산법·법정 상한 5.25%" },
  p241: { url: "https://developerjin.tistory.com/241", label: "프리랜서 3.3% 세금 환급 조건" },
} satisfies Record<string, TistoryLink>;

const isEmployee = (p: Profile) => p.job === "employee";
const isFreelancer = (p: Profile) => p.job === "freelancer";
const hasTopic = (item: FinderItem, p: Profile) =>
  item.topics.some((t) => p.topics.includes(t));

export const FINDER_ITEMS: FinderItem[] = [
  {
    id: "year-end-checklist",
    icon: "⏳",
    title: "2026년 귀속 연말정산 12월 31일 마감 체크리스트",
    topics: ["tax"],
    yearEndDeadline: true,
    order: 10,
    summary:
      "12월 31일(목)까지 끝내야 2026년 귀속 환급액이 바뀌는 5가지 — 연금저축·IRP 입금, 고향사랑기부 결제, 남은 지출의 체크카드·현금영수증 전환, 의료비·안경 영수증과 주택청약 납입, 월세 증빙.",
    reason: (p) =>
      isEmployee(p)
        ? "직장인 연말정산은 2026년 12월 31일(목)에 낸 돈과 납입분까지 2026년 귀속으로 인정됩니다. 간소화서비스는 2027년 1월 15일 개통 예정이고, 회사 일괄제공 동의 기한은 2027년 1월 19일입니다."
        : "프리랜서·사업소득자는 2026년에 쓴 비용과 연금계좌 납입·기부가 2026년 귀속으로 정산되어 2027년 5월 종합소득세 신고에 반영됩니다. 연금저축·IRP와 고향사랑기부는 12월 31일 입금·결제 완료분까지입니다.",
    caution:
      "홈택스 연말정산 미리보기는 2026년 12월 18일에 종료됐지만 실제 마감은 12월 31일입니다. 이체 신청일이 아니라 계좌 입금 완료일, 카드 승인·결제일이 기준입니다. 세액공제는 그해 산출세액 한도 안에서만 받을 수 있습니다.",
    match: () => true,
    excludeReason: () => "",
    internal: [
      { href: "/guides/year-end-tax-2026", label: "연말정산 일정·준비물 가이드" },
      { href: "/calculators/salary", label: "총급여 확인용 연봉 실수령액" },
    ],
    tistory: [T.p330],
  },
  {
    id: "pension",
    icon: "🏦",
    title: "연금저축·IRP 세액공제 — 900만원까지",
    topics: ["tax"],
    yearEndDeadline: true,
    order: 20,
    summary:
      "연금저축 600만원과 IRP를 합쳐 900만원까지 세액공제. 총급여 5,500만원 이하 16.5%(최대 148만 5,000원), 초과 13.2%(최대 118만 8,000원) — 12월 31일 입금 완료분까지.",
    reason: (p) => {
      const lowRate = p.income === "low" || p.income === "mid1";
      if (isFreelancer(p)) {
        return lowRate
          ? "종합소득금액 4,500만원 이하 구간이면 공제율 16.5% — 900만원을 채우면 최대 148만 5,000원이 돌아옵니다."
          : "종합소득금액 4,500만원 초과 구간은 공제율 13.2% — 900만원을 채우면 최대 118만 8,000원이 돌아옵니다.";
      }
      return lowRate
        ? "총급여 5,500만원 이하(종합소득금액 4,500만원 이하) 구간이면 공제율 16.5% — 900만원을 채우면 최대 148만 5,000원이 돌아옵니다."
        : "총급여 5,500만원 초과(종합소득금액 4,500만원 초과) 구간은 공제율 13.2% — 900만원을 채우면 최대 118만 8,000원이 돌아옵니다.";
    },
    caution:
      "이체 신청일이 아니라 계좌 입금 완료일이 기준입니다. IRP는 금융사별 입금 마감이 빨라 12월 29~30일에 여유 있게 넣으세요. 결정세액이 0원이면 공제 효과가 없고, 중도해지·연금 외 수령 시 공제받은 금액과 운용수익에 기타소득세 16.5%가 붙습니다.",
    match: () => true,
    excludeReason: () => "",
    internal: [
      { href: "/calculators/salary", label: "내 총급여 구간 확인" },
      { href: "/guides/pension-reform", label: "연금개혁 가이드" },
      { href: "/guides/year-end-tax-2026", label: "연말정산 체크리스트" },
    ],
    tistory: [T.p214, T.p293],
  },
  {
    id: "hometown",
    icon: "🎁",
    title: "고향사랑기부제 — 20만원으로 세액공제 14만 4,000원",
    topics: ["tax"],
    yearEndDeadline: true,
    order: 30,
    summary:
      "주민등록 거주지가 아닌 지자체에 20만원을 기부하면 세액공제 14만 4,000원에 답례품 최대 6만원이 붙습니다. 2026년 12월 31일 밤 11시 30분 결제 완료분까지 2026년 귀속.",
    reason: (p) => {
      const regionLine =
        p.region === "seoul"
          ? "서울에 산다면 서울특별시와 거주 중인 구에는 기부할 수 없고, 같은 서울의 다른 구나 다른 시·도에는 기부할 수 있습니다."
          : p.region === "metro"
            ? "경기도·인천에 산다면 거주 중인 시·군·구에는 기부할 수 없고, 같은 도의 다른 시·군이나 다른 시·도에는 기부할 수 있습니다."
            : "비수도권에 산다면 거주 중인 광역시·도와 시·군·구에는 기부할 수 없고, 다른 지자체에는 기부할 수 있습니다.";
      return p.income === "low"
        ? `${regionLine} 다만 소득이 적어 결정세액이 0원이라면 깎을 세금이 없어 공제 효과를 보지 못합니다.`
        : regionLine;
    },
    caution:
      "답례품 30%는 법정 상한이라 지자체 조례에 따라 더 낮을 수 있고, 포인트는 그 지자체 답례품에만 씁니다. 공제액은 그해 산출세액을 넘을 수 없고 이월되지 않습니다. 2027년 기부분부터 지방 우대 공제율 개편안이 12월 2일 국회를 통과했지만 공포·시행령 전이라 최종 공제율은 공고를 확인하세요.",
    match: () => true,
    excludeReason: () => "",
    internal: [
      { href: "/calculators/hometown-tax", label: "고향사랑기부제 계산기" },
      { href: "/guides/year-end-tax-2026", label: "연말정산 체크리스트" },
    ],
    tistory: [T.p232],
  },
  {
    id: "card",
    icon: "💳",
    title: "신용카드·체크카드 소득공제 — 총급여 25% 문턱",
    topics: ["tax", "life"],
    yearEndDeadline: true,
    order: 40,
    summary:
      "총급여의 25%를 넘긴 카드·현금영수증 사용액부터 소득공제 — 신용카드 15%, 체크카드·현금영수증 30%. 2026년은 자녀 수에 따라 기본 한도가 최대 400만원(총급여 7,000만원 이하).",
    reason: (p) => {
      switch (p.income) {
        case "low":
          return "총급여 3,000만원 이하라면 최저사용금액(총급여 25%)은 750만원 이하입니다. 지금까지 쓴 카드·현금영수증 합계가 문턱을 넘었는지 확인하고, 남은 지출은 체크카드·현금영수증으로 결제하세요.";
        case "mid1":
          return "총급여 3,000~5,500만원이면 최저사용금액이 750만~1,375만원입니다. 문턱까지는 혜택이 좋은 신용카드로, 넘은 뒤에는 공제율 30%인 체크카드·현금영수증으로 쓰는 쪽이 유리합니다.";
        case "mid2":
          return "총급여 5,500~8,000만원이면 최저사용금액이 1,375만~2,000만원입니다. 기본 한도는 300만원이고 자녀가 1명이면 350만원, 2명 이상이면 400만원까지 올라갑니다.";
        default:
          return "총급여 8,000만원 초과라면 최저사용금액이 2,000만원을 넘습니다. 기본 한도는 250만원(자녀 1명 275만원, 2명 이상 300만원)으로 낮아집니다.";
      }
    },
    caution:
      "총급여는 연봉이 아니라 비과세 수당을 뺀 금액(원천징수영수증 16번 '계')입니다. 세금·공과금, 아파트 관리비, 통신비, 보험료, 해외 사용분 등은 공제 대상에서 빠집니다. 한도를 넘으면 더 써도 공제가 늘지 않습니다.",
    match: isEmployee,
    excludeReason: () =>
      "카드 사용액 소득공제는 근로자 연말정산 항목입니다. 프리랜서·사업소득자는 사업 경비로 처리하므로 이 항목에서 빠졌습니다.",
    internal: [
      { href: "/calculators/card-deduction", label: "카드 소득공제 계산기" },
      { href: "/guides/year-end-tax-2026", label: "연말정산 체크리스트" },
    ],
    tistory: [T.p330, T.p171, T.p302],
  },
  {
    id: "medical-edu",
    icon: "🩺",
    title: "의료비·교육비 세액공제 — 3% 문턱과 실손보험금 차감",
    topics: ["tax"],
    yearEndDeadline: true,
    order: 50,
    summary:
      "의료비는 총급여의 3%를 넘는 금액의 15%(본인·6세 이하·65세 이상·산정특례는 한도 없음, 일반 부양가족 연 700만원), 안경·콘택트렌즈 1명당 연 50만원. 교육비는 15%로 본인은 한도 없이, 초중고 300만원·대학 900만원.",
    reason: (p) => {
      if (p.age === "youth") {
        return "20~30대는 본인 의료비·교육비에 더해, 2026년부터 직계비속 소득요건이 폐지된 대학생 자녀 교육비(1인당 900만원 한도)와 9세 미만·초등 2학년 이하 자녀의 예능·체육 학원비를 챙길 수 있습니다.";
      }
      if (p.age === "mid") {
        return "자녀가 있다면 2026년부터 9세 미만·초등 2학년 이하 예능·체육 학원비와 소득요건이 폐지된 대학생 자녀 교육비(900만원 한도)가 추가됐습니다. 65세 이상 부모님 의료비는 15%, 한도 없이 공제됩니다.";
      }
      return "40세 이상은 본인·배우자 의료비와 65세 이상 부모님 의료비(한도 없음)를 챙기기 좋습니다. 65세 이상이라면 본인 의료비도 한도 없이 15% 공제됩니다.";
    },
    caution:
      "실손보험금과 본인부담상한제 사후환급금은 반드시 빼야 합니다. 의료비·교육비 공제를 신청하면 표준세액공제 13만원은 받을 수 없으니 합쳐서 13만원을 넘을 때만 신청하세요. 진료일이 아니라 실제로 돈을 낸 날(12월 31일까지 결제) 기준입니다.",
    match: isEmployee,
    excludeReason: () =>
      "의료비·교육비 세액공제는 근로자 연말정산 항목입니다. 프리랜서·사업소득자는 이 항목에서 빠졌습니다.",
    internal: [{ href: "/calculators/salary", label: "총급여 3% 문턱 확인" }],
    tistory: [T.p238],
  },
  {
    id: "rent-credit",
    icon: "🏠",
    title: "월세 세액공제 — 17% 또는 15%",
    topics: ["housing", "tax"],
    yearEndDeadline: true,
    order: 60,
    summary:
      "무주택 세대주(12월 31일 기준), 총급여 8,000만원 이하 — 월세 연 1,000만원 한도로 17%(총급여 5,500만원 이하) 또는 15%(5,500~8,000만원) 세액공제. 최대 170만원·150만원.",
    reason: (p) => {
      if (p.income === "low" || p.income === "mid1") {
        return "총급여 5,500만원 이하 구간이라 공제율 17% — 월세 1,000만원을 꽉 채우면 170만원이 세금에서 바로 빠집니다. 2026년 귀속부터 다른 시·군·구에 사는 무주택 배우자도 각자 공제(부부 합산 연 1,000만원 한도)됩니다.";
      }
      return "총급여 5,500~8,000만원 구간이라 공제율 15% — 월세 1,000만원이면 150만원까지 공제됩니다. 2026년 귀속부터 다른 시·군·구에 사는 무주택 배우자도 각자 공제(부부 합산 연 1,000만원 한도)됩니다.";
    },
    caution:
      "임대차계약서 주소와 전입신고한 주민등록 주소가 같아야 하고, 국민주택규모(전용 85㎡) 이하 또는 기준시가 4억원 이하 주택이어야 합니다. 월세는 간소화 자료에 자동으로 오르지 않아 계약서·계좌이체 내역을 직접 챙겨야 합니다. 주택임차료 현금영수증 소득공제와 중복해서 받을 수 없습니다.",
    match: (p) => isEmployee(p) && p.housing === "monthly" && p.income !== "high",
    excludeReason: (p) => {
      if (p.housing !== "monthly") return "월세를 내는 임차인만 대상입니다 — 전세·자가 거주는 해당 없음.";
      if (isFreelancer(p)) return "직장인(근로소득) 연말정산 기준입니다 — 성실사업자용 월세 세액공제는 별도 조항입니다.";
      return "총급여 8,000만원을 넘으면 월세 세액공제 대상이 아닙니다.";
    },
    internal: [
      { href: "/calculators/salary", label: "총급여 구간 확인" },
      { href: "/calculators/rent-conversion", label: "전월세 전환율 계산기" },
    ],
    tistory: [T.p220, T.p302],
  },
  {
    id: "housing-savings",
    icon: "🏘️",
    title: "주택청약저축 소득공제 — 연 300만원의 40%",
    topics: ["housing", "tax", "life"],
    yearEndDeadline: true,
    order: 70,
    summary:
      "주택청약저축 납입액의 40% 소득공제 — 연 300만원 한도(최대 120만원). 2026년 12월 31일 납입분까지 2026년 귀속으로 인정됩니다.",
    reason: (p) =>
      p.housing === "monthly"
        ? "월세로 살아도 무주택 요건을 채우면 주택청약종합저축 납입액을 소득공제받을 수 있습니다. 12월 31일 전까지 300만원 한도 안에서 납입하면 최대 120만원을 공제합니다."
        : "전세로 살아도 무주택이라면 주택청약종합저축 소득공제 대상입니다. 12월 31일 전까지 300만원 한도 안에서 납입하면 최대 120만원을 공제합니다.",
    caution:
      "가입 요건과 무주택확인서 등 제출 서류·기한은 홈택스와 국세청 안내로 확인하세요. 청약통장은 가입 기간과 납입 횟수에 따라 공공·민간 아파트 청약 자격으로 이어집니다.",
    match: (p) => isEmployee(p) && p.housing !== "own",
    excludeReason: (p) => {
      if (p.housing === "own") return "무주택 세대주 대상입니다 — 자가를 보유하고 있으면 해당 없음.";
      return "근로소득 연말정산의 소득공제 항목입니다 — 프리랜서는 해당 없음.";
    },
    internal: [{ href: "/calculators/salary", label: "총급여 확인" }],
    tistory: [T.p330, T.p235],
  },
  {
    id: "isa",
    icon: "📈",
    title: "ISA 비과세와 연금계좌 전환 세액공제",
    topics: ["youth", "tax"],
    order: 80,
    summary:
      "ISA를 3년 유지하면 순이익 200만원(서민형·농어민형 400만원)까지 비과세. 만기 후 60일 안에 연금저축·IRP로 옮기면 전환액의 10%(최대 300만원)가 세액공제 한도에 더해집니다.",
    reason: (p) => {
      const ageLine =
        p.age === "youth"
          ? "만 19세 이상이면 가입할 수 있고, 15~18세는 근로소득이 있어야 합니다. "
          : "만 19세 이상 거주자라면 나이 제한 없이 가입할 수 있습니다. ";
      if (p.income === "low" || p.income === "mid1") {
        return `${ageLine}직전 과세기간 총급여 5,000만원 이하이면 서민형(비과세 400만원) 요건에 해당할 수 있습니다. 만기 3,000만원을 연금계좌로 옮기면 16.5% 구간에서 49만 5,000원이 더 돌아옵니다.`;
      }
      return `${ageLine}총급여 5,000만원이 넘으면 일반형(비과세 200만원) 기준으로 보세요. 만기 3,000만원을 연금계좌로 옮기면 13.2% 구간에서 39만 6,000원이 더 돌아옵니다.`;
    },
    caution:
      "1인 1계좌, 연 2,000만원·총 1억원 한도입니다. 3년을 못 채우고 중도해지하면 세제혜택이 추징됩니다. 연금 전환은 해지일이 아니라 만기일부터 60일 안에 'ISA 만기 전환' 절차로 신청해야 하고, 2026년 귀속 세액공제는 12월 31일 입금분까지입니다. 연 4,000만원·비과세 500만원 확대안은 국회를 통과하지 못해 현행 기준이 그대로입니다.",
    match: () => true,
    excludeReason: () => "",
    internal: [
      { href: "/calculators/savings", label: "예금·적금 이자 계산기" },
      { href: "/calculators/salary", label: "총급여 확인" },
    ],
    tistory: [T.p293, T.p214],
  },
  {
    id: "youth-savings",
    icon: "🐣",
    title: "청년미래적금 2027년 1분기 3차 모집 — 소득 요건 폐지",
    topics: ["youth", "life"],
    badge: "2027년 1분기 예정",
    order: 90,
    summary:
      "만 19~34세, 월 1,000원~최대 50만원 자유적립 3년 만기 — 2027년 1분기 3차 모집부터 소득 요건 없이 모든 청년이 가입하고, 우대형 정부기여금은 12%→15%(지방 중소기업 25%)로 오를 예정입니다.",
    reason: (p) => {
      if (p.income === "mid2" || p.income === "high") {
        return "2026년 2차까지는 총급여 7,500만원을 넘으면 가입할 수 없었지만, 2027년 1분기 3차 모집부터 소득 요건이 폐지될 예정이라 소득이 높아도 문을 두드릴 수 있습니다.";
      }
      return "2026년 기준 총급여 7,500만원 이하·가구 중위소득 200% 이하가 대상이었고, 2027년 3차 모집에서는 소득 요건이 사라질 예정입니다. 일반형 기여금 6% — 월 50만원을 3년 채우면 기여금 108만원입니다.";
    },
    caution:
      "3차 모집 일정과 우대형 세부 요건은 조세특례제한법 시행령 개정과 3차 모집 공고에서 확정됩니다. 금융위원회·서민금융진흥원(1397) 안내를 확인하세요. 기본금리 연 5%에 금융사 우대금리 연 2~3%, 이자소득 비과세가 붙습니다.",
    match: (p) => p.age === "youth",
    excludeReason: () =>
      "청년미래적금은 만 19~34세가 대상입니다(병역 복무기간은 최대 6년 차감). 선택한 나이 구간은 해당하지 않습니다.",
    internal: [
      { href: "/calculators/savings", label: "적금 만기액 계산하기" },
      { href: "/calculators/median-income", label: "가구 중위소득 확인" },
    ],
    tistory: [T.p217, T.p247],
  },
  {
    id: "youth-loan",
    icon: "🔑",
    title: "청년 버팀목 전세자금대출 — 최대 2억원",
    topics: ["housing", "youth"],
    order: 100,
    summary:
      "만 19~34세 무주택 세대주, 연소득 5,000만원 이하 — 임차보증금의 80%, 최대 2억원. 연소득 구간별 금리 연 2.0~3.1%, 2년 단위로 최장 10년.",
    reason: (p) => {
      if (p.income === "low") {
        return "연소득 2,000만원 이하 구간은 기본금리 연 2.0%입니다. 기초생활수급자·차상위·한부모 가구면 최대 1.0%p 우대가 붙지만, 적용 금리는 연 1.0% 아래로 내려가지 않습니다.";
      }
      return "연소득 2,000만~4,000만원은 연 2.3%, 4,000만~6,000만원은 연 2.7%입니다. 5,000만원 이하일 때 신청할 수 있으니 원천징수영수증의 총급여(프리랜서는 소득금액증명원)로 확인하세요.";
    },
    caution:
      "대상 주택은 보증금 3억원 이하·전용면적 85㎡ 이하이고, 순자산 요건도 함께 봅니다. 확정 한도와 금리는 기금e든든 신청 뒤 수탁은행 심사에서 정해지며, 보증부 월세는 대상 여부를 수탁은행에 확인하세요. 보증기관 보증료 같은 부대비용은 위 금리에 포함되지 않습니다.",
    match: (p) =>
      p.age === "youth" &&
      p.housing !== "own" &&
      (p.income === "low" || p.income === "mid1"),
    excludeReason: (p) => {
      if (p.age !== "youth") return "만 19~34세 무주택 청년 대상입니다 — 선택한 나이 구간은 해당 없음.";
      if (p.housing === "own") return "전세·보증부 월세 무주택자 대상입니다 — 자가 보유 시 해당 없음.";
      return "연소득 5,000만원 이하(신혼·2자녀 이상 7,500만원) 대상입니다 — 선택한 소득 구간은 넘을 가능성이 큽니다.";
    },
    internal: [
      { href: "/calculators/youth-loan", label: "청년 버팀목 대출 계산기" },
      { href: "/calculators/rent-conversion", label: "전월세 전환율 계산기" },
    ],
    tistory: [],
  },
  {
    id: "jeonse-guarantee",
    icon: "🛡️",
    title: "전세보증금반환보증 보증료 지원 — 최대 40만원",
    topics: ["housing", "youth", "life"],
    order: 110,
    summary:
      "전세보증금반환보증 보증료를 최대 40만원 돌려받는 지원금 — 임차보증금 3억원 이하 무주택 임차인. 19~39세 5,000만원 이하 100%, 40세 이상 6,000만원 이하 90%, 신혼부부 7,500만원 이하 100%.",
    reason: (p) => {
      if (p.age === "senior") {
        return "40세 이상이면 연소득 6,000만원 이하까지 낸 보증료의 90%, 최대 40만원을 지원받습니다. 신혼부부(혼인신고 7년 이내)는 부부 합산 7,500만원 이하까지 100%입니다.";
      }
      return "만 19~39세 청년 기준(연소득 5,000만원 이하)이면 낸 보증료 전액을 최대 40만원까지 지원받습니다. 소득이 5,000만원을 넘으면 40세 이상 기준(6,000만원 이하, 90%)을 적용받을 수 있습니다.";
    },
    caution:
      "2025년 3월 31일 이후 보증 가입분은 최대 40만원, 이전 가입분은 최대 30만원입니다. 세금 환급이 아니라 지자체 예산으로 운영해 연중 접수하지만 소진되면 조기 마감됩니다. 정부24 또는 HUG 안심전세포털에서 신청하고, 등록임대주택·법인 임차인·주택 소유자는 제외됩니다.",
    match: (p) =>
      p.housing === "jeonse" && (p.income === "low" || p.income === "mid1"),
    excludeReason: (p) => {
      if (p.housing !== "jeonse") return "전세보증금반환보증(HUG·HF·SGI)에 가입한 전세 세입자 대상입니다.";
      return "청년 5,000만원·청년 외 6,000만원·신혼부부 7,500만원 이하 대상입니다 — 선택한 소득 구간은 기준을 넘습니다.";
    },
    internal: [
      { href: "/calculators/youth-loan", label: "전세대출 한도 계산기" },
      { href: "/calculators/jeonse-fee", label: "전세 복비 계산기" },
    ],
    tistory: [T.p151],
  },
  {
    id: "youth-rent",
    icon: "🌙",
    title: "청년월세지원 — 월 최대 20만원(2027년 개편 예정)",
    topics: ["housing", "youth", "life"],
    badge: "2027년 예정",
    order: 120,
    summary:
      "월세를 내는 중위소득 100% 이하 청년에게 월 최대 20만원, 기본 24개월(기초·차상위 청년 최대 48개월) — 2027년부터 만 18~34세(군 복무 최대 3년 연장)와 소득기준 중위소득 100%로 넓어질 예정입니다.",
    reason: (p) => {
      if (p.income === "low") {
        return "2027년 기준 중위소득 100%는 1인 가구 월 273만 6,042원(연 3,283만원)입니다. 1인 가구라면 총급여 3,000만원 이하 구간이 기준 안에 들어갈 가능성이 큽니다.";
      }
      return "2027년 기준 중위소득 100%는 1인 가구 월 273만 6,042원, 4인 가구 월 692만 9,885원입니다. 가구원 수가 많을수록 기준액이 커지니 가구원 수와 재산기준을 함께 확인하세요.";
    },
    caution:
      "2027년 사업 공고에서 재산기준과 신청 일정이 확정됩니다. 만 18~34세로 넓어지고 군 복무기간은 최대 3년까지 나이 계산에서 빼 주지만, 2027년 공고 전에는 세부 요건을 단정할 수 없습니다.",
    match: (p) =>
      p.age === "youth" && p.housing === "monthly" && p.income !== "high",
    excludeReason: (p) => {
      if (p.age !== "youth") return "만 18~34세 청년 대상입니다(2027년 기준).";
      if (p.housing !== "monthly") return "월세를 내는 무주택 청년 대상입니다.";
      return "2027년 소득기준은 기준 중위소득 100% 이하입니다 — 8,000만원 초과 구간은 대상이 아닐 가능성이 큽니다.";
    },
    internal: [
      { href: "/calculators/median-income", label: "기준 중위소득 100% 확인" },
    ],
    tistory: [T.p247],
  },
  {
    id: "freelancer",
    icon: "💼",
    title: "프리랜서 3.3%는 예납 — 5월 종합소득세로 정산",
    topics: ["tax", "life"],
    order: 130,
    summary:
      "프리랜서·사업소득자는 3.3%를 미리 떼지만 최종 세금이 아닙니다 — 다음 해 5월 종합소득세 신고에서 경비·공제를 정산해 환급 또는 추가 납부를 합니다.",
    reason: () =>
      "2026년에 받은 3.3% 원천징수분은 2027년 5월 종합소득세 신고에서 정산합니다. 연금저축·IRP 세액공제는 종합소득금액 4,500만원 이하 16.5%, 초과 13.2%로 근로자와 같고, 2026년 귀속은 12월 31일 입금분까지입니다.",
    caution:
      "카드 사용액 소득공제, 월세 세액공제(근로자 기준), 의료비·교육비 세액공제는 근로자 연말정산 항목이라 프리랜서에게는 적용되지 않습니다. 국민연금·건강보험은 지역가입자로 따로 냅니다. 지급처가 신고한 금액은 홈택스 지급명세서에서 확인하세요.",
    match: isFreelancer,
    excludeReason: () =>
      "직장인은 회사가 원천징수와 연말정산을 처리합니다. 부업 사업소득이 따로 있다면 5월 종합소득세 신고 대상에 함께 잡힙니다.",
    internal: [
      { href: "/calculators/freelancer-tax", label: "프리랜서 3.3% 계산기" },
    ],
    tistory: [T.p241],
  },
  {
    id: "rent-conversion",
    icon: "🔄",
    title: "전월세 전환율 법정 상한 — 연 5.25% 점검",
    topics: ["housing", "life"],
    order: 140,
    summary:
      "전세를 월세로 바꿀 때 계약 기간 중·갱신 전환은 법정 상한(기준금리 + 2%p)이 적용됩니다. 2026년 11월 26일 기준금리 3.25% 인상으로 상한은 연 5.25%입니다.",
    reason: (p) =>
      p.housing === "monthly"
        ? "지금 월세라면 전세로 돌릴 때나 보증금을 올려 월세를 줄일 때 전환율과 전세대출 금리를 견줘 보세요 — 전환율이 대출 금리보다 높을수록 보증금을 키우는 쪽이 유리합니다."
        : "전세라면 갱신 때 집주인이 월세 전환을 제안할 수 있습니다. 법정 상한은 연 5.25%이고, 전환율은 전세금 전체가 아니라 월세로 돌리는 차액에만 곱합니다.",
    caution:
      "법정 상한은 계약이 이어지는 동안의 전환·갱신에 적용되고, 처음 맺는 신규 계약에는 적용되지 않습니다. 기준금리가 바뀌면 상한도 따라 바뀝니다. 관리비는 환산에 포함되지 않습니다.",
    match: (p) => p.housing !== "own",
    excludeReason: () => "전월세 계약 중인 임차인에게 해당하는 항목입니다.",
    internal: [
      { href: "/calculators/rent-conversion", label: "전월세 전환율 계산기" },
    ],
    tistory: [T.p230],
  },
  {
    id: "auto-tax",
    icon: "🚗",
    title: "2027년 자동차세 연납 — 1월에 내면 약 4.58% 할인",
    topics: ["life"],
    badge: "차가 있다면",
    order: 150,
    summary:
      "2027년 자동차세 연납 — 1월 16일부터 2월 1일까지(법정 기한 1월 31일이 일요일이라 2월 1일로 연장) 신청·납부하면 연세액의 약 4.58%를 할인받습니다.",
    reason: () =>
      "차량을 보유했다면 1월에 1년치 자동차세를 미리 내는 연납이 가장 할인 폭이 큽니다. 3월(약 3.77%), 6월(약 2.52%), 9월(약 2.5%)에도 신청할 수 있지만 빠를수록 할인 폭이 큽니다.",
    caution:
      "공제율 5%는 이미 지난 1월분을 뺀 2~12월분(334일)에만 붙어 실제 할인율은 약 4.58%입니다. 신청만 하고 납부하지 않으면 공제가 적용되지 않고, 자동이체는 되지 않습니다. 위택스(서울은 이택스·STAX)에서 신청·납부합니다.",
    match: () => true,
    excludeReason: () => "",
    internal: [
      { href: "/calculators/car-tax", label: "자동차세 계산기" },
      { href: "/guides/car-tax-annual-prepay", label: "자동차세 연납 가이드" },
    ],
    tistory: [],
  },
  {
    id: "median",
    icon: "📊",
    title: "기준 중위소득으로 지원금 기준 확인",
    topics: ["youth", "life"],
    order: 160,
    summary:
      "복지·지원금 공고의 '기준 중위소득 몇 %' 기준을 금액으로 확인 — 2027년 기준 중위소득은 1인 가구 월 273만 6,042원, 4인 가구 월 692만 9,885원(2026년 대비 6.70% 인상).",
    reason: (p) => {
      switch (p.income) {
        case "low":
          return "총급여 3,000만원 이하라면 1인 가구 기준 중위소득 100%(연 3,283만원) 안에 들어갑니다. 기초생활보장·청년월세·각종 바우처는 '중위소득 몇 %'로 대상을 정하니 비율별 금액을 바로 확인해 보세요.";
        case "mid1":
          return "1인 가구 중위소득 100%는 연 3,283만원, 2인 가구는 월 448만 645원(연 5,377만원), 3인 가구는 월 571만 8,091원(연 6,862만원)입니다. 내 가구원 수 기준과 견줘 보세요.";
        case "mid2":
          return "4인 가구 기준 중위소득 100%는 월 692만 9,885원(연 8,316만원)입니다. 가구원 수에 따라 120%·150%·200% 기준 금액도 달라집니다.";
        default:
          return "중위소득 200%를 넘으면 지원 대상에서 빠지는 제도가 많습니다. 그래도 150%·200% 기준 금액을 확인해 두면 신청 가능한 제도를 가려내기 쉽습니다.";
      }
    },
    caution:
      "실제 수급 여부는 월급이 아니라 재산을 소득으로 환산한 '소득인정액'으로 판정합니다. 2026년 12월 31일까지는 2026년 기준이, 2027년 1월 1일부터는 2027년 기준이 적용됩니다.",
    match: () => true,
    excludeReason: () => "",
    internal: [
      { href: "/calculators/median-income", label: "기준 중위소득 계산기" },
    ],
    tistory: [],
  },
];

export const FINDER_SORTED = [...FINDER_ITEMS].sort(
  (a, b) => a.order - b.order
);

export interface FinderResult {
  matched: FinderItem[];
  excluded: { item: FinderItem; reason: string }[];
}

/** 관심 분야로 거른 뒤 조건에 맞는 항목과 빠진 이유를 돌려줍니다 */
export function findBenefits(p: Profile): FinderResult {
  const matched: FinderItem[] = [];
  const excluded: { item: FinderItem; reason: string }[] = [];
  for (const item of FINDER_SORTED) {
    if (!hasTopic(item, p)) continue;
    if (item.match(p)) matched.push(item);
    else excluded.push({ item, reason: item.excludeReason(p) });
  }
  return { matched, excluded };
}

/** 결과 한 줄 요약 — 대화방·SNS에 붙여넣을 문장 */
export function buildShareText(p: Profile, matched: FinderItem[]): string {
  const names = matched.slice(0, 5).map((i) => i.title.replace(/\s+—.*$/, ""));
  const more = matched.length > names.length ? ` 외 ${matched.length - names.length}개` : "";
  const list = names.length ? `: ${names.join(", ")}${more}` : "";
  return `[10초 정부지원금·절세 파인더] ${profileLabel(p)} → 내 조건에 맞는 항목 ${matched.length}개${list}`;
}

/** 거주 지역에 따른 확인 사항 — 결과 아래에 붙입니다 */
export const REGION_TIPS: Record<Region, string> = {
  seoul:
    "고향사랑기부는 서울특별시와 거주 중인 구에는 할 수 없습니다(같은 서울의 다른 구·다른 시·도는 가능). 전세보증금반환보증 보증료 지원은 정부24·HUG 안심전세포털 또는 관할 구청에서 신청합니다. 서울시와 관할 구청 자체 지원사업은 별도 공고로 접수하니 지자체 누리집을 함께 보세요.",
  metro:
    "고향사랑기부는 거주 중인 시·군·구에는 할 수 없습니다(같은 도의 다른 시·군과 다른 시·도는 가능). 경기도·인천시와 관할 시·군·구 자체 지원금은 별도 공고로 접수하니 거주 지자체 누리집을 함께 보세요.",
  local:
    "고향사랑기부는 거주 중인 광역시·도와 시·군·구에는 할 수 없습니다(다른 지자체는 가능). 비수도권 지자체 자체 지원금은 공고마다 조건이 달라 거주 지자체 누리집에서 확인하세요.",
};

/** 2026년 귀속 연말정산 마감(12월 31일)까지 남은 날 — KST 날짜 기준 D-day */
export function daysToYearEnd(nowMs: number): number {
  const kst = new Date(nowMs + 9 * 60 * 60 * 1000);
  const todayUtc = Date.UTC(
    kst.getUTCFullYear(),
    kst.getUTCMonth(),
    kst.getUTCDate()
  );
  const endUtc = Date.UTC(2026, 11, 31);
  return Math.round((endUtc - todayUtc) / 86_400_000);
}
