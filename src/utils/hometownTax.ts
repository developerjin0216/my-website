// 고향사랑기부제 세액공제·답례품 계산 — 2026년 귀속 기부분 기준.
//
// 법적 근거(2026-12-05 조사 노트와 2026-12-21 대조):
//   · 조세특례제한법 제58조 — 고향사랑 기부금에 대한 세액공제
//     2025-12-23 개정(법률 제21223호) 부칙 제13조에 따라 2026-01-01 이후 기부분부터
//     10만원 초과 ~ 20만원 이하 구간이 새로 생기고 공제율이 15% → 40%로 올랐습니다.
//     국세청·조특법은 소득세만의 비율(40%·15%·30%)로, 지방소득세(소득세 공제액의 10%)를
//     더한 비율(44%·16.5%·33%)로 안내되므로 이 계산기는 실제 돌려받는 총액 기준인
//     지방소득세 포함 비율로 계산합니다.
//   · 10만원 이하: 100% (국세 90.91% + 지방소득세 9.09%. 실질 계산은 총 100%)
//   · 10만원 초과 ~ 20만원 이하: 44% (2026년 상향)
//   · 20만원 초과 ~ 연 2,000만원 한도: 일반 지역 16.5%, 특별재난지역 33%
//       — 특별재난지역은 선포일부터 3개월 안에 기부한 경우
//   · 답례품: 기부금의 30% 한도(고향사랑 기부금에 관한 법률 제9조, 시행령 제5조).
//     법정 상한이라 지자체 조례에 따라 더 낮을 수 있습니다.
//
// 계산기가 답하지 않는 것(화면 안내문에서 강조):
//   · 산출세액 한도 — 공제액은 그해 종합소득산출세액을 넘을 수 없고 이월공제가 없습니다.
//   · 본인 주민등록상 주소지의 광역·기초 지자체에는 기부 불가(법 제4조 제1항).
//   · 1인당 연 2,000만원 한도(법 제8조 제3항), 법인 불가, 사업소득자는 10만원 초과분
//     세액공제 대신 필요경비(손금) 처리.

/** 개인 1인당 연간 기부 한도 (고향사랑 기부금에 관한 법률 제8조 제3항) */
export const HOMETOWN_LIMIT = 20_000_000;

/** 답례품 법정 상한 비율 */
export const GIFT_RATE = 0.3;

/** 10만원 이하 구간 상한 */
export const TIER1_LIMIT = 100_000;
/** 10만원 초과 ~ 20만원 이하 구간 상한 */
export const TIER2_LIMIT = 200_000;

/** 지방소득세 포함 공제율 — 2026년 귀속 기준 */
export const HOMETOWN_RATES = {
  tier1: 1.0, // 10만원 이하 100%
  tier2: 0.44, // 10만원 초과 ~ 20만원 이하 44% (국세 40% + 지방소득세 10%)
  overGeneral: 0.165, // 20만원 초과분 16.5% (국세 15% + 지방소득세 10%)
  overSpecial: 0.33, // 특별재난지역 20만원 초과분 33% (국세 30% + 지방소득세 10%)
} as const;

export type HometownRegion = "general" | "special";

export interface HometownBracket {
  /** 화면에 보여줄 구간 이름 */
  label: string;
  /** 이 구간에 들어간 기부금 */
  base: number;
  /** 적용 공제율(지방소득세 포함) */
  rate: number;
  /** 이 구간의 세액공제액 */
  credit: number;
}

export interface HometownResult {
  /** 한도 적용 후 실제로 계산한 기부금 */
  amount: number;
  /** 입력받은 기부금 */
  requested: number;
  /** 연 2,000만원 한도를 넘어 잘렸는지 */
  capped: boolean;
  region: HometownRegion;
  /** 세액공제 합계(국세 + 지방소득세) */
  taxCredit: number;
  /** 구간별 내역 — 기부금이 들어간 구간만 */
  brackets: HometownBracket[];
  /** 답례품 포인트 최대 가치(30%) */
  gift: number;
  /** 세액공제 + 답례품 */
  totalBenefit: number;
  /** 실질 부담 = 기부금 − 총 혜택. 음수면 순이득 */
  netCost: number;
  /** 순이득 (혜택이 기부금보다 클 때만, 그렇지 않으면 0) */
  netGain: number;
}

/** 기부금과 지역 구분으로 2026년 귀속 세액공제·답례품·실질 부담을 계산합니다. */
export function calcHometownTax(
  rawAmount: number,
  region: HometownRegion = "general"
): HometownResult {
  const requested = Number.isFinite(rawAmount)
    ? Math.max(0, Math.floor(rawAmount))
    : 0;
  const amount = Math.min(requested, HOMETOWN_LIMIT);
  const capped = requested > HOMETOWN_LIMIT;

  const tiers: { label: string; cap: number; rate: number }[] = [
    { label: "10만원 이하 100%", cap: TIER1_LIMIT, rate: HOMETOWN_RATES.tier1 },
    {
      label: "10만원 초과~20만원 이하 44%",
      cap: TIER2_LIMIT,
      rate: HOMETOWN_RATES.tier2,
    },
    {
      label:
        region === "special"
          ? "20만원 초과분 특별재난지역 33%"
          : "20만원 초과분 16.5%",
      cap: Infinity,
      rate:
        region === "special"
          ? HOMETOWN_RATES.overSpecial
          : HOMETOWN_RATES.overGeneral,
    },
  ];

  const brackets: HometownBracket[] = [];
  let lower = 0;
  let taxCredit = 0;
  for (const t of tiers) {
    const upper = Math.min(amount, t.cap);
    const base = Math.max(0, upper - lower);
    if (base > 0) {
      const credit = Math.round(base * t.rate);
      brackets.push({ label: t.label, base, rate: t.rate, credit });
      taxCredit += credit;
    }
    lower = t.cap;
    if (amount <= t.cap) break;
  }

  // 답례품 포인트는 1원 단위로 내려 쌓이므로 올림 없이 버림 — 30% 상한을 넘지 않게
  const gift = Math.floor(amount * GIFT_RATE);
  const totalBenefit = taxCredit + gift;
  const netCost = amount - totalBenefit;

  return {
    amount,
    requested,
    capped,
    region,
    taxCredit,
    brackets,
    gift,
    totalBenefit,
    netCost,
    netGain: netCost < 0 ? -netCost : 0,
  };
}

/** 공유 문구용 금액 표기 — 10만원 단위면 "20만원", 아니면 "123,456원" */
export function shortWon(n: number): string {
  const v = Math.round(n);
  if (v >= 10_000 && v % 10_000 === 0) {
    return `${(v / 10_000).toLocaleString("ko-KR")}만원`;
  }
  return `${v.toLocaleString("ko-KR")}원`;
}
