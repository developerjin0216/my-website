// 2027년 야간·연장·휴일수당 + 주휴수당 + 예상 실수령액 계산 로직.
//
// 계산기 페이지(클라이언트)와 서버 렌더링 예시 표·실전 계산 예시가 모두 이
// 파일의 함수를 쓰도록 모아 둡니다.
//
// 근거 (2027-01-02 확인)
//  - 2027년 적용 최저임금: 시간급 10,700원, 월 환산액 2,236,300원
//    (고용노동부고시 제2026-60호, 2026-08-05 / 2027-01-01~12-31 적용)
//  - 근로기준법 제55조(주휴일), 제56조(연장·야간·휴일 가산) — 상시 5인 이상
//    · 연장(1일 8h·주 40h 초과) 50% 가산 → 1.5배
//    · 야간(22:00~06:00) 50% 가산 → 기본 1.0배 + 0.5배
//    · 휴일 8시간 이내 50% 가산(1.5배), 8시간 초과 100% 가산(2.0배)
//    · 가산은 중복 적용 (연장+야간 2.0배, 휴일 초과+야간 2.5배)
//  - 2027년 4대보험 근로자 부담률: 국민연금 5.0%, 건강보험 3.595%,
//    장기요양은 건강보험료의 13.90%, 고용보험(실업급여) 1.0%
//    — 기준소득월액 하한 410,000원·상한 6,590,000원 (2026.7~2027.6)

import {
  RATES_2027,
  calcMonthlyDeductionsWithRates,
  type SalaryDeductions,
} from "@/utils/salary";

/** 2027년 적용 최저임금(시간급) — 고용노동부고시 제2026-60호 */
export const WAGE_2027 = 10_700;
/** 2026년 적용 최저임금(시간급) — 비교용 프리셋 */
export const WAGE_2026 = 10_320;

/** 한 달 평균 주 수 — 365 ÷ 7 ÷ 12 = 4.3452… */
export const WEEKS_PER_MONTH = 365 / 7 / 12;

/** 주휴수당이 붙는 최소 주 소정근로시간 */
export const HOLIDAY_MIN_WEEKLY_HOURS = 15;

export interface NightShiftInput {
  /** 통상시급(원) */
  hourly: number;
  /** 1일 소정근로시간(휴게시간 제외, 8시간 이내) */
  dailyHours: number;
  /** 주 소정근로일수 (1~7, 주 소정근로 40시간 이내) */
  daysPerWeek: number;
  /** 주당 연장근로시간 (1일 8시간·주 40시간 초과) */
  overtimeHours: number;
  /** 주당 야간근로시간 (22:00~06:00) — 가산분 0.5배만 계산 */
  nightHours: number;
  /** 주당 휴일근로시간 (하루 합계 기준) */
  holidayHours: number;
  /** 상시 5인 미만 사업장이면 true — 가산 규정 미적용 */
  smallBusiness: boolean;
}

export interface NightShiftResult {
  valid: boolean;
  /** 문제가 있으면 화면에 띄울 안내 (없으면 null) */
  problem: string | null;
  hourly: number;
  weeklyScheduled: number;
  holidayEligible: boolean;
  /** 주휴 유급시간 (최대 8시간) */
  holidayHoursPerWeek: number;
  /** 시간당 배율 금액 — 시급 기준 */
  rates: {
    base: number;
    oneHalf: number;
    two: number;
    twoHalf: number;
    /** 야간 가산분 0.5배 */
    nightExtra: number;
  };
  weekly: {
    base: number;
    holidayPay: number;
    overtimePay: number;
    nightExtraPay: number;
    holidayWorkPay: number;
    total: number;
  };
  monthly: {
    /** 월 환산 소정근로시간 (소정+주휴, 반올림 — 주 40시간이면 209시간) */
    standardHours: number;
    baseHolidayPay: number;
    overtimePay: number;
    nightExtraPay: number;
    holidayWorkPay: number;
    total: number;
  };
  /** 주 15시간 이상일 때만 4대보험·세금 추정 (2027년 요율) */
  deductions: SalaryDeductions | null;
  netEstimate: number | null;
}

function nonNegative(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function calcNightShiftPay(input: NightShiftInput): NightShiftResult {
  const hourly = nonNegative(input.hourly);
  const daily = nonNegative(input.dailyHours);
  const days = nonNegative(input.daysPerWeek);
  const ot = nonNegative(input.overtimeHours);
  const night = nonNegative(input.nightHours);
  const hol = nonNegative(input.holidayHours);
  const small = input.smallBusiness === true;

  const weeklyScheduled = daily * days;
  const holidayEligible = weeklyScheduled >= HOLIDAY_MIN_WEEKLY_HOURS;
  const holidayHoursPerWeek = holidayEligible
    ? (Math.min(weeklyScheduled, 40) / 40) * 8
    : 0;

  // 입력 점검 — 잘못된 조건으로 계산하면 금액이 틀어지는 경우를 먼저 알립니다.
  let problem: string | null = null;
  if (hourly <= 0) {
    problem = "시급을 입력하면 바로 결과가 나옵니다.";
  } else if (daily < 1 || days < 1) {
    problem = "1일 소정근로시간과 주 근무일수를 1 이상으로 입력하세요.";
  } else if (daily > 8) {
    problem = "소정근로가 1일 8시간을 넘습니다 — 8시간을 넘는 시간은 연장근로 칸에 넣어 주세요.";
  } else if (weeklyScheduled > 40) {
    problem = `소정근로가 주 ${weeklyScheduled}시간입니다 — 40시간을 넘는 ${weeklyScheduled - 40}시간은 연장근로 칸에 넣어 주세요.`;
  }
  const valid = problem === null;

  // 배율 — 5인 미만은 가산 없음(일한 시간분 1.0배만)
  const otRate = small ? 1 : 1.5;
  const nightExtraRate = small ? 0 : 0.5;
  const holWithin = Math.min(hol, 8);
  const holOver = Math.max(hol - 8, 0);

  const weeklyBase = hourly * weeklyScheduled;
  const weeklyHolidayPay = hourly * holidayHoursPerWeek;
  const weeklyOvertimePay = hourly * ot * otRate;
  const weeklyNightExtraPay = hourly * night * nightExtraRate;
  const weeklyHolidayWorkPay = small
    ? hourly * hol
    : hourly * holWithin * 1.5 + hourly * holOver * 2;
  const weeklyTotal =
    weeklyBase +
    weeklyHolidayPay +
    weeklyOvertimePay +
    weeklyNightExtraPay +
    weeklyHolidayWorkPay;

  // 월 환산: 소정근로+주휴는 월 환산시간(반올림, 주 40시간=209시간)으로,
  // 연장·야간·휴일처럼 주마다 달라지는 수당은 주당 금액 × 4.345주로 계산합니다.
  const standardHours = Math.round(
    (weeklyScheduled + holidayHoursPerWeek) * WEEKS_PER_MONTH
  );
  const monthlyBaseHolidayPay = hourly * standardHours;
  const monthlyOvertimePay = weeklyOvertimePay * WEEKS_PER_MONTH;
  const monthlyNightExtraPay = weeklyNightExtraPay * WEEKS_PER_MONTH;
  const monthlyHolidayWorkPay = weeklyHolidayWorkPay * WEEKS_PER_MONTH;
  const monthlyTotal =
    monthlyBaseHolidayPay +
    monthlyOvertimePay +
    monthlyNightExtraPay +
    monthlyHolidayWorkPay;

  let deductions: SalaryDeductions | null = null;
  if (valid && holidayEligible && monthlyTotal > 0) {
    // 1인 가구·부양가족 없음·비과세 없음 기준의 참고용 추정
    deductions = calcMonthlyDeductionsWithRates(
      monthlyTotal,
      0,
      1,
      0,
      RATES_2027
    );
  }

  return {
    valid,
    problem,
    hourly,
    weeklyScheduled,
    holidayEligible,
    holidayHoursPerWeek,
    rates: {
      base: hourly,
      oneHalf: hourly * 1.5,
      two: hourly * 2,
      twoHalf: hourly * 2.5,
      nightExtra: hourly * 0.5,
    },
    weekly: {
      base: weeklyBase,
      holidayPay: weeklyHolidayPay,
      overtimePay: weeklyOvertimePay,
      nightExtraPay: weeklyNightExtraPay,
      holidayWorkPay: weeklyHolidayWorkPay,
      total: weeklyTotal,
    },
    monthly: {
      standardHours,
      baseHolidayPay: monthlyBaseHolidayPay,
      overtimePay: monthlyOvertimePay,
      nightExtraPay: monthlyNightExtraPay,
      holidayWorkPay: monthlyHolidayWorkPay,
      total: monthlyTotal,
    },
    deductions,
    netEstimate: deductions ? deductions.net : null,
  };
}
