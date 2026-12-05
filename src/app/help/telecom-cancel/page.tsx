import HelpShell from "@/components/help/HelpShell";
import Drill from "@/components/help/Drill";
import DecisionFlow from "@/components/help/DecisionFlow";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";

export const metadata = buildHelpMetadata("telecom-cancel");

export default function TelecomCancelPage() {
  return (
    <HelpShell id="telecom-cancel">
      <Drill topic="telecom-cancel" />
      <Sec title="위약금의 정체 — 내가 받은 할인 돌려주기">
        <p>
          해지 위약금은 벌금이 아니라{" "}
          <strong className="text-[#e8e8f0]">약정 기간에 받은 요금 할인·지원금의
          반환</strong>입니다(할인반환금). 그래서 약정 만료가 가까울수록
          줄어들고, 정확한 금액은 통신사 앱·고객센터의 &lsquo;해지 시
          위약금 조회&rsquo;에서 즉시 확인됩니다 — 감으로 판단하지 말고
          숫자부터 확인하세요.
        </p>
        <GuideTable
          headers={["상황", "위약금"]}
          rows={[
            ["약정 만료 후 해지", "없음 (모뎀 등 임대장비만 반납)"],
            ["설치 불가 지역으로 이사", "면제 (증빙 제출 시)"],
            ["집주인이 시공(타공) 거부", "면제 사유로 인정"],
            ["품질 불량 입증 (속도 미달 등)", "면제 다툼 가능"],
            ["단순 변심·통신사 갈아타기", "발생 — 단, 신규 가입 지원금과 비교"],
          ]}
        />
      </Sec>

      <DecisionFlow
        question="지금 어떤 상황인가요?"
        branches={[
          {
            label: "이사를 간다",
            steps: [
              "통신사에 <b>새 주소 설치 가능 여부</b>부터 조회 요청",
              "설치 가능하면: <b>이전설치</b>(설치비 2~4만원대, 약정 유지)가 위약금보다 거의 항상 저렴",
              "설치 불가 판정이면: 기사 방문 결과·불가 사유를 확보하고 <b>전입 후 등본 제출 → 위약금 면제 해지</b>",
              "주의: 주소 조회로는 가능이라더니 현장에서 불가한 경우가 있으니, <b>기사 방문 기록</b>이 핵심 증빙입니다",
            ],
          },
          {
            label: "위약금 없이 끝내고 싶다",
            steps: [
              "약정 만료일 확인 — 며칠 안 남았다면 만료까지 기다리는 게 최선",
              "다음 세입자·가족에게 <b>계약 양도(명의변경)</b> — 위약금 없이 종료되는 합법 루트",
              "품질 문제(속도 미달·잦은 끊김)가 있다면 통신사 공식 속도측정 기록을 쌓아 면제 요구",
              "결합할인 해체 시 남은 회선 요금이 오를 수 있으니 <b>총액으로 비교</b>",
            ],
          },
          {
            label: "해지를 안 해준다 (해지 방어)",
            steps: [
              "&ldquo;상담 말고 <b>해지 접수를 처리해 주세요</b>&rdquo;라고 명확히 요구하고 <b>접수번호</b>를 받으세요",
              "사은품·요금 할인 제안은 들어보되, 거절했는데도 접수를 미루면 그 자체가 분쟁 사유입니다",
              "통화 녹취(안드로이드) 또는 날짜·상담사명 메모를 남기고",
              "처리 지연·부당 청구는 <b>통신분쟁조정위원회 142-246 / tdrc.kr</b>에 신청 — 접수 후 60일 내 조정안",
            ],
          },
          {
            label: "휴대폰 약정 위약금이다",
            steps: [
              "내 약정 유형 확인: <b>공시지원금</b>(기기값 할인 반환) vs <b>선택약정</b>(요금 25% 할인 반환) — 통신사 앱에서 반환금 조회",
              "선택약정은 잔여 기간이 적을수록 반환금이 급감 — 만료 직전이면 며칠 기다리는 게 이득",
              "번호이동 시 새 통신사 지원금이 위약금보다 크면 갈아타는 게 이득 — <b>총액 비교표</b>를 만들어 판단",
              "약정 만료 후 방치하면 할인 없는 요금을 계속 냅니다 — 만료 즉시 재약정 또는 알뜰폰 검토",
            ],
          },
        ]}
      />

      <Sec title="절대 하지 마세요">
        <p>❌ <strong className="text-[#e8e8f0]">위약금 무서워서 안 쓰는 회선 유지</strong> — 몇 달치 요금이 위약금보다 커지는 경우가 흔합니다. 반드시 숫자로 비교하세요.</p>
        <p>❌ <strong className="text-[#e8e8f0]">모뎀·셋톱박스 반납 누락</strong> — 해지해도 장비 미반납금(수만 원)이 청구됩니다. 반납 택배 송장을 보관하세요.</p>
        <p>❌ <strong className="text-[#e8e8f0]">&ldquo;해지하겠다&rdquo;는 말만 하고 확인 안 하기</strong> — 접수번호 없는 해지는 없던 일이 되기 쉽습니다. 다음 달 요금 청구서까지 확인해야 끝난 겁니다.</p>
      </Sec>
    </HelpShell>
  );
}
