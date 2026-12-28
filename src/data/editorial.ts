// 페이지별 오리지널 에디토리얼 일러스트 — 2026-12-28 생성.
//
// 전부 이 사이트를 위해 새로 만든 이미지(no text)이며 public/images/editorial/에
// WebP(1344×756)로 둡니다. 페이지 경로를 열쇠로 alt·캡션·og:image를 한 곳에서
// 관리합니다. 페이지에 이미지를 넣을 때는 <EditorialImage path="..." /> 를 씁니다.
import { ROOT_URL } from "@/lib/site";

export interface EditorialEntry {
  /** public 기준 경로 */
  file: string;
  /** 화면 낭독기용 한국어 대체 텍스트 */
  alt: string;
  /** 이미지 아래 한 줄 캡션 — 그 페이지에만 쓰는 문장 */
  caption: string;
}

export const EDITORIAL_WIDTH = 1344;
export const EDITORIAL_HEIGHT = 756;

export const EDITORIAL: Record<string, EditorialEntry> = {
  "/": {
    file: "/images/editorial/home-hero.webp",
    alt: "스마트폰 알림, 계산기, 지도 핀, 집 열쇠, 따뜻한 차가 놓인 생활 안내 일러스트",
    caption:
      "급할 때 찾는 번호와 계산기, 가까운 병원과 도로 상황을 한 화면에 모았습니다.",
  },
  "/help": {
    file: "/images/editorial/hub-help.webp",
    alt: "스마트폰 알림과 응급 키트, 손전등, 우산, 열쇠가 놓인 긴급 대처 안내 일러스트",
    caption: "카드 분실부터 임금체불까지 — 당장 할 일과 연락처를 상황별로 정리했습니다.",
  },
  "/calculators": {
    file: "/images/editorial/hub-calculators.webp",
    alt: "계산기와 동전, 영수증, 지갑, 저금통이 놓인 생활 계산기 일러스트",
    caption: "월급·퇴직금·대출·전기요금을 회원가입 없이 숫자로 확인합니다.",
  },
  "/guides": {
    file: "/images/editorial/hub-guides.webp",
    alt: "펼친 책과 전구, 우산, 봉투, 돋보기가 놓인 생활 가이드 일러스트",
    caption: "4대보험·전기요금·퇴직금이 정해지는 원리와 요율을 쉽게 풀었습니다.",
  },
  "/tools/cctv": {
    file: "/images/editorial/hub-cctv.webp",
    alt: "고속도로와 CCTV 카메라, 비·눈 구름을 그린 도로 상황 일러스트",
    caption: "출발 전에 노선별 실시간 CCTV로 먼 안개와 노면 상태를 확인하세요.",
  },
  "/about": {
    file: "/images/editorial/about-editorial.webp",
    alt: "노트북과 체크리스트, 방패 아이콘, 화분이 놓인 책상 일러스트",
    caption: "누가, 어떤 기준과 공식 출처로 만드는지 소개합니다.",
  },
  "/en": {
    file: "/images/editorial/en-guides.webp",
    alt: "여행 가방과 접힌 지도, 여권, 커피잔이 놓인 한국 생활 영문 안내 일러스트",
    caption: "Practical, sourced guides for living in Korea — written for non-Korean speakers.",
  },
  "/calculators/benefit-finder": {
    file: "/images/editorial/calc-benefit-finder.webp",
    alt: "나침반과 체크리스트, 동전, 선물 상자, 달력을 그린 정부지원금·절세 파인더 일러스트",
    caption:
      "나이·지역·소득·주거·관심 분야를 고르면 내게 해당하는 지원금과 절세 항목만 추려 드립니다.",
  },
  "/calculators/hometown-tax": {
    file: "/images/editorial/calc-hometown-tax.webp",
    alt: "선물 상자와 한반도 지도, 동전, 영수증을 그린 고향사랑기부제 일러스트",
    caption: "세액공제와 답례품을 합친 실질 혜택을 금액별로 비교합니다.",
  },
  "/help/locked-out": {
    file: "/images/editorial/help-locked-out.webp",
    alt: "도어락이 달린 현관문과 열쇠, 스마트폰 조명, 9V 건전지를 그린 문 잠김 대처 일러스트",
    caption: "업체를 부르기 전에 3분 — 돈이 들지 않는 확인부터 순서대로.",
  },
  "/help/medical-cost": {
    file: "/images/editorial/help-medical-cost.webp",
    alt: "병원 건물과 진료비 영수증, 보험증, 청진기를 그린 의료비 지원 일러스트",
    caption: "응급의료비 대지급·긴급복지 의료지원·재난적의료비를 상황별로 정리했습니다.",
  },
  "/help/hidden-money": {
    file: "/images/editorial/help-hidden-money.webp",
    alt: "지갑과 동전, 저금통, 통장, 돋보기를 그린 숨은 내 돈 찾기 일러스트",
    caption: "휴면예금·숨은 보험금·카드포인트를 공식 서비스로 무료 조회하는 순서.",
  },
  "/guides/year-end-tax-2026": {
    file: "/images/editorial/guide-year-end-tax.webp",
    alt: "달력과 영수증, 계산기, 만년필, 봉투를 그린 연말정산 일러스트",
    caption: "2027년 1월 간소화서비스 개통 전에 날짜별로 챙길 것만 추렸습니다.",
  },
  "/help/lost-phone": {
    file: "/images/editorial/help-lost-phone.webp",
    alt: "위치 핀이 뜬 스마트폰과 노트북, 유심 카드를 그린 휴대폰 분실 대처 일러스트",
    caption: "원격 잠금 → 통신사 회선 정지 → 명의도용 차단 순서가 핵심입니다.",
  },
  "/help/privacy-leak": {
    file: "/images/editorial/help-privacy-leak.webp",
    alt: "자물쇠와 방패 아이콘, 신분증, 돋보기를 그린 개인정보 유출 대처 일러스트",
    caption: "유출된 정보가 주민번호인지 비밀번호인지에 따라 해야 할 일이 달라집니다.",
  },
};

export function editorialFor(path: string): EditorialEntry | undefined {
  return EDITORIAL[path];
}

/** openGraph.images 에 넣을 절대 URL 객체 (없으면 undefined) */
export function editorialOgImage(path: string) {
  const e = EDITORIAL[path];
  if (!e) return undefined;
  return {
    url: `${ROOT_URL}${e.file}`,
    width: EDITORIAL_WIDTH,
    height: EDITORIAL_HEIGHT,
    alt: e.alt,
  };
}
