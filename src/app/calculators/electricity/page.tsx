"use client";

import { Suspense } from "react";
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
  fmt,
  inputCls,
} from "@/components/calculators/ui";
import { calcResidentialBill, seasonOf, type Contract } from "@/utils/electricity";

// 계절 표기 — 계산 로직(seasonOf)과 화면 라벨이 같은 기준을 쓰게 한 곳에서 가져옵니다.
// 동계(12~2월)는 누진 구간이 기타계절과 같고, 1,000kWh 초과분에만 슈퍼유저 요금이 붙습니다.
const SEASON_LABEL = {
  summer: "하계",
  winter: "동계",
  other: "기타계절",
} as const;

function ElectricityCalc() {
  // URL 쿼리와 동기화 — 계산 결과를 링크로 공유 가능
  // 첫 화면에 결과가 보이도록 흔한 조건을 채워 둡니다 (loan 계산기 PR #7과 같은 방식).
  // 350kWh·저압·이번 달 = 원룸·투룸 한 집의 흔한 한 달 사용량(누진 2구간)입니다.
  const [kwh, setKwh] = useUrlState("kwh", "350");
  const [month, setMonth] = useUrlState(
    "month",
    String(new Date().getMonth() + 1)
  );
  const [contract, setContract] = useUrlState("contract", "low");

  const usage = Number(kwh || 0);
  const monthN = Number(month) || 1;
  const valid = usage > 0;
  const bill = calcResidentialBill(usage, monthN, contract as Contract);
  const season = seasonOf(monthN);
  const summer = season === "summer";

  return (
    <>
      <Card>
        <Field label="월 사용량" hint="한전 고지서 또는 파워플래너 앱에서 확인할 수 있어요">
          <NumInput
            value={kwh}
            onChange={setKwh}
            placeholder="350"
            suffix="kWh"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="사용 월">
            <select
              className={inputCls}
              value={month}
              onChange={(e) => setMonth(e.target.value)}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                const s = seasonOf(m);
                return (
                  <option key={m} value={String(m)}>
                    {m}월{s === "other" ? "" : ` (${SEASON_LABEL[s]})`}
                  </option>
                );
              })}
            </select>
          </Field>
          <Field label="계약 종류">
            <Segmented
              options={[
                { value: "low", label: "저압" },
                { value: "high", label: "고압" },
              ]}
              value={contract}
              onChange={setContract}
            />
          </Field>
        </div>
        <p className="text-xs text-[#606070] leading-relaxed">
          일반 주택·빌라는 대부분 저압, 아파트는 관리사무소 계약에 따라 고압인
          경우가 많습니다.
        </p>
      </Card>

      {!valid && (
        <EmptyHint>월 사용량(kWh)을 입력하면 바로 예상 청구액이 나옵니다.</EmptyHint>
      )}

      {valid && (
        <Card className="mt-4">
          <BigResult
            label="예상 청구액"
            value={won(bill.total)}
            sub={`${fmt(usage)}kWh · 누진 ${bill.tier}단계 (${SEASON_LABEL[season]})`}
          />
          <div className="border-t border-[#2a3a5a] pt-2">
            <ResultRow label="기본요금" value={won(bill.baseFee)} />
            <ResultRow
              label={
                bill.superKwh > 0
                  ? `전력량요금 (1,000kWh 초과 ${fmt(bill.superKwh)}kWh는 슈퍼유저 단가)`
                  : "전력량요금"
              }
              value={won(bill.energyFee)}
            />
            <ResultRow label="기후환경요금 (9원/kWh)" value={won(bill.climateFee)} />
            <ResultRow label="연료비조정요금 (5원/kWh)" value={won(bill.fuelFee)} />
            <ResultRow label="전기요금계" value={won(bill.subtotal)} />
            <ResultRow label="부가가치세 (10%)" value={won(bill.vat)} />
            <ResultRow label="전력산업기반기금 (2.7%)" value={won(bill.fund)} />
            <ResultRow label="청구금액" value={won(bill.total)} strong />
          </div>
          <p className="text-xs text-[#606070] mt-3 leading-relaxed">
            {season === "summer" &&
              "하계(7~8월)는 누진 구간이 300kWh·450kWh로 완화되어, 같은 사용량이면 기타계절보다 낮게 나옵니다. 1,000kWh 초과분에는 슈퍼유저 요금이 붙습니다."}
            {season === "winter" &&
              "동계(12~2월)는 누진 구간이 기타계절과 같습니다(200kWh·400kWh). 달라지는 것은 1,000kWh를 넘는 사용분에 슈퍼유저 요금이 붙는다는 점입니다."}
            {season === "other" &&
              "기타계절(3~6월·9~11월)은 200kWh·400kWh에서 구간이 나뉘고, 슈퍼유저 요금은 적용되지 않습니다."}
          </p>
          {bill.tier === 3 && (
            <p className="text-xs text-[#ff6b6b] mt-3 leading-relaxed">
              ⚠ 누진 3단계 구간입니다. 사용량을{" "}
              {fmt(summer ? 450 : 400)}kWh 이하로 줄이면 단가가 크게 낮아집니다.
            </p>
          )}
          <ShareButton
            title="전기요금 계산기"
            text={`전기요금 계산: ${fmt(usage)}kWh(${monthN}월) → 약 ${won(bill.total)} — 8282114`}
          />
        </Card>
      )}

      <Notice>
        한국전력 주택용 요금표 기준 참고용 계산입니다. 복지할인, TV수신료,
        연료비조정단가 변동은 반영되지 않으며 실제 청구액과 다를 수 있습니다.
      </Notice>
    </>
  );
}

export default function ElectricityCalcPage() {
  return (
    <Suspense fallback={null}>
      <ElectricityCalc />
    </Suspense>
  );
}
