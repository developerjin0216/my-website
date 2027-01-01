"use client";

import { Suspense } from "react";
import Link from "next/link";
import {
  Card,
  Field,
  NumInput,
  Segmented,
  BigResult,
  ResultRow,
  Notice,
  ShareButton,
  EmptyHint,
  useUrlState,
  won,
} from "@/components/calculators/ui";
import {
  WAGE_2027,
  WAGE_2026,
  calcNightShiftPay,
} from "@/utils/nightShiftPay";

// 2027년 최저임금(10,700원) 기준 야간·연장·휴일 가산수당 + 주휴수당 + 예상 실수령액 계산기.
// 첫 화면부터 흔한 조건(최저시급 · 1일 8시간 · 주 5일 · 연장 2시간 · 야간 8시간)으로
// 결과가 보이도록 기본값을 채워 둡니다. 고른 조건은 주소(쿼리 파라미터)에 담겨
// 링크를 보내면 같은 결과가 그대로 열립니다.

const SHARE_TITLE = "2027 야간·연장·휴일수당 계산기 (최저시급 10,700원 기준)";

function NightShiftPayCalc() {
  const [wage, setWage] = useUrlState("wage", String(WAGE_2027));
  const [daily, setDaily] = useUrlState("daily", "8");
  const [days, setDays] = useUrlState("days", "5");
  const [ot, setOt] = useUrlState("ot", "2");
  const [night, setNight] = useUrlState("night", "8");
  const [holiday, setHoliday] = useUrlState("holiday", "0");
  const [small, setSmall] = useUrlState("small", "no");

  const hourly = Number(wage || 0);
  const dailyN = Number(daily || 0);
  const daysN = Number(days || 0);
  const otN = Number(ot || 0);
  const nightN = Number(night || 0);
  const holidayN = Number(holiday || 0);
  const isSmall = small === "yes";

  const r = calcNightShiftPay({
    hourly,
    dailyHours: dailyN,
    daysPerWeek: daysN,
    overtimeHours: otN,
    nightHours: nightN,
    holidayHours: holidayN,
    smallBusiness: isSmall,
  });

  const holWithin = Math.min(holidayN, 8);
  const holOver = Math.max(holidayN - 8, 0);

  const oneLine = isSmall
    ? `[2027 최저시급 ${hourly.toLocaleString("ko-KR")}원 기준] 주휴수당 포함 월 ${won(r.monthly.total)} (5인 미만, 가산 없음) — 8282114`
    : `[2027 최저시급 ${hourly.toLocaleString("ko-KR")}원 기준] 야간 ${nightN}h·연장 ${otN}h·휴일 ${holidayN}h → 주휴수당 포함 월 ${won(r.monthly.total)} (예상 실수령 ${r.netEstimate !== null ? won(r.netEstimate) : "—"}) — 8282114`;

  return (
    <>
      <Card>
        <Field
          label="통상시급 (기본급 기준 시급)"
          hint="2027년 최저임금은 시간급 10,700원 — 고용노동부고시 제2026-60호"
        >
          <div className="grid grid-cols-2 gap-2 mb-2">
            <button
              type="button"
              onClick={() => setWage(String(WAGE_2027))}
              aria-pressed={hourly === WAGE_2027}
              className={`rounded-xl px-2 py-2.5 text-xs sm:text-sm font-semibold transition-colors border ${
                hourly === WAGE_2027
                  ? "bg-accent text-[#1a1a2e] border-accent"
                  : "bg-[#16213e] text-[#a0a0b0] border-[#2a3a5a] hover:brightness-110"
              }`}
            >
              2027 최저임금 10,700원
            </button>
            <button
              type="button"
              onClick={() => setWage(String(WAGE_2026))}
              aria-pressed={hourly === WAGE_2026}
              className={`rounded-xl px-2 py-2.5 text-xs sm:text-sm font-semibold transition-colors border ${
                hourly === WAGE_2026
                  ? "bg-accent text-[#1a1a2e] border-accent"
                  : "bg-[#16213e] text-[#a0a0b0] border-[#2a3a5a] hover:brightness-110"
              }`}
            >
              2026 최저임금 10,320원
            </button>
          </div>
          <NumInput
            value={wage}
            onChange={setWage}
            placeholder="10,700"
            suffix="원"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="1일 소정근로시간">
            <NumInput
              value={daily}
              onChange={setDaily}
              placeholder="8"
              suffix="h"
              comma={false}
            />
          </Field>
          <Field label="주 근무일수">
            <NumInput
              value={days}
              onChange={setDays}
              placeholder="5"
              suffix="일"
              comma={false}
            />
          </Field>
        </div>
        <p className="text-xs text-[#606070] -mt-2 mb-4">
          휴게시간을 뺀 실제 근로시간으로 넣으세요. 1일 8시간·주 40시간을
          넘는 시간은 아래 연장근로 칸에 따로 적습니다.
        </p>

        <div className="grid grid-cols-3 gap-3">
          <Field label="연장 (주당)">
            <NumInput
              value={ot}
              onChange={setOt}
              placeholder="0"
              suffix="h"
              comma={false}
            />
          </Field>
          <Field label="야간 (주당)">
            <NumInput
              value={night}
              onChange={setNight}
              placeholder="0"
              suffix="h"
              comma={false}
            />
          </Field>
          <Field label="휴일 (주당)">
            <NumInput
              value={holiday}
              onChange={setHoliday}
              placeholder="0"
              suffix="h"
              comma={false}
            />
          </Field>
        </div>
        <p className="text-xs text-[#606070] -mt-2 mb-4">
          야간은 22:00~06:00 사이 근로시간입니다. 야간 칸은 가산분 0.5배만
          계산하며 기본 1.0배는 기본급(또는 연장·휴일)에 이미 포함된 것으로
          봅니다. 밤에 연장·휴일 근무를 했다면 같은 시간을 연장·휴일 칸에도
          함께 넣으세요. 휴일 칸은 8시간 초과분을 2배로 나누는 기준이 하루
          단위라, 휴일이 이틀 이상이면 하루씩 따로 계산해 더하세요.
        </p>

        <Field label="사업장 규모">
          <Segmented
            options={[
              { value: "no", label: "5인 이상 (가산 적용)" },
              { value: "yes", label: "5인 미만 (가산 없음)" },
            ]}
            value={small}
            onChange={setSmall}
          />
        </Field>
      </Card>

      {!r.valid && <EmptyHint>{r.problem}</EmptyHint>}

      {r.valid && (
        <>
          <Card className="mt-4">
            <BigResult
              label="월 예상 급여 (세전 · 주휴수당 포함)"
              value={won(r.monthly.total)}
              sub={`주급 ${won(r.weekly.total)} · 월 소정 ${r.monthly.standardHours}시간 환산 (${isSmall ? "5인 미만" : "5인 이상"})`}
            />
            <div className="border-t border-[#2a3a5a] pt-2">
              <ResultRow
                label={`기본급 + 주휴수당 (${r.monthly.standardHours}시간)`}
                value={won(r.monthly.baseHolidayPay)}
              />
              {otN > 0 && (
                <ResultRow
                  label={`연장 ${otN}h/주 × ${isSmall ? "1.0배" : "1.5배"}`}
                  value={won(r.monthly.overtimePay)}
                />
              )}
              {nightN > 0 && (
                <ResultRow
                  label={
                    isSmall
                      ? `야간 ${nightN}h/주 (가산 없음)`
                      : `야간 가산 ${nightN}h/주 × 0.5배`
                  }
                  value={isSmall ? "적용 없음" : won(r.monthly.nightExtraPay)}
                />
              )}
              {holidayN > 0 && (
                <ResultRow
                  label={
                    isSmall
                      ? `휴일 ${holidayN}h/주 × 1.0배`
                      : holOver > 0
                        ? `휴일 ${holWithin}h×1.5배 + ${holOver}h×2.0배`
                        : `휴일 ${holidayN}h/주 × 1.5배`
                  }
                  value={won(r.monthly.holidayWorkPay)}
                />
              )}
              <ResultRow
                label="월 합계 (세전)"
                value={won(r.monthly.total)}
                strong
              />
            </div>
            <ShareButton
              title={SHARE_TITLE}
              text={oneLine}
            />
          </Card>

          <Card className="mt-4">
            <p className="text-sm font-bold mb-1">
              시간당 수당 — 지금 시급 기준
            </p>
            <p className="text-[11px] text-[#8a90a0] mb-3 leading-relaxed">
              {isSmall
                ? "5인 미만 사업장은 가산 규정이 없어 아래 배율이 적용되지 않고 모두 1.0배(일한 시간분)만 지급합니다."
                : "2027 최저시급 10,700원이면 1.5배 16,050원 · 2.0배 21,400원 · 2.5배 26,750원입니다."}
            </p>
            <ResultRow
              label="기본 근로 (소정근로)"
              value={`${won(r.rates.base)} (1.0배)`}
            />
            <ResultRow
              label="연장 · 휴일 8시간 이내 · 야간 단독"
              value={`${won(r.rates.oneHalf)} (1.5배)`}
            />
            <ResultRow
              label="연장 + 야간 · 휴일 8시간 초과"
              value={`${won(r.rates.two)} (2.0배)`}
            />
            <ResultRow
              label="휴일 8시간 초과 + 야간"
              value={`${won(r.rates.twoHalf)} (2.5배)`}
            />
            <ResultRow
              label="야간 가산분만 (기본급 포함 시 추가분)"
              value={`${won(r.rates.nightExtra)} (+0.5배)`}
            />
          </Card>

          {r.deductions && r.netEstimate !== null ? (
            <Card className="mt-4">
              <p className="text-sm font-bold mb-1">
                💳 4대보험·세금 차감 후 예상 실수령액
              </p>
              <p className="text-[11px] text-[#8a90a0] mb-2 leading-relaxed">
                2027년 요율 · 1인 가구 · 부양가족 없음 기준 추정입니다.
              </p>
              <BigResult
                label="월 예상 실수령액"
                value={won(r.netEstimate)}
                sub={`공제 합계 −${won(r.deductions.total)}`}
              />
              <div className="border-t border-[#2a3a5a] pt-2">
                <ResultRow
                  label="국민연금 5.0%"
                  value={`−${won(r.deductions.np)}`}
                  negative
                />
                <ResultRow
                  label="건강보험 3.595%"
                  value={`−${won(r.deductions.hi)}`}
                  negative
                />
                <ResultRow
                  label="장기요양 (건강보험료의 13.90%)"
                  value={`−${won(r.deductions.ltc)}`}
                  negative
                />
                <ResultRow
                  label="고용보험 1.0%"
                  value={`−${won(r.deductions.ei)}`}
                  negative
                />
                <ResultRow
                  label="근로소득세 (추정)"
                  value={`−${won(r.deductions.incomeTax)}`}
                  negative
                />
                <ResultRow
                  label="지방소득세 (소득세의 10%)"
                  value={`−${won(r.deductions.localTax)}`}
                  negative
                />
                <ResultRow
                  label="공제 합계"
                  value={`−${won(r.deductions.total)}`}
                  strong
                />
              </div>
            </Card>
          ) : (
            <Notice>
              주 소정근로가 15시간 미만이면 주휴수당이 없고 4대보험료도 공제하지
              않는 경우가 많아, 예상 실수령액은 세전 금액과 같습니다. 소득세도
              대부분 0원입니다.
            </Notice>
          )}

          <Notice>
            근로기준법 제56조 기준 약식 계산입니다. 야간 칸은 가산분(0.5배)만
            계산하며, 그 시간의 기본 1.0배는 기본급·연장·휴일 칸에 포함된 것으로
            봅니다. 5인 미만 사업장은 가산 규정이 없어 일한 시간분 1.0배만
            지급합니다. 주휴수당은 주 소정근로 15시간 이상·개근 시 (주
            소정근로시간 ÷ 40) × 8시간 × 시급이며 최대 8시간입니다. 4대보험·세금은
            2027년 근로자 부담률로 계산한 참고용 추정치라 실제 급여명세서와 다를
            수 있습니다.
          </Notice>

          <p className="text-xs text-[#8a90a0] leading-relaxed mt-4 break-keep">
            월급제로 통상임금(기본급+고정수당)을 월 209시간으로 나눠 가산분만 따로
            보고 싶다면{" "}
            <Link
              href="/calculators/overtime-pay"
              className="text-accent underline underline-offset-2"
            >
              연장·야간·휴일수당 계산기
            </Link>
            를, 최저임금·주휴수당 포함 월급은{" "}
            <Link
              href="/calculators/minimum-wage"
              className="text-accent underline underline-offset-2"
            >
              최저임금 계산기
            </Link>
            를 함께 보세요.
          </p>
        </>
      )}
    </>
  );
}

export default function NightShiftPayCalcPage() {
  return (
    <Suspense fallback={null}>
      <NightShiftPayCalc />
    </Suspense>
  );
}
