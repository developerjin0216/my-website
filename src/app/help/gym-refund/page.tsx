import HelpShell from "@/components/help/HelpShell";
import Drill from "@/components/help/Drill";
import DecisionFlow from "@/components/help/DecisionFlow";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";

export const metadata = buildHelpMetadata("gym-refund");

export default function GymRefundPage() {
  return (
    <HelpShell id="gym-refund">
      <Drill topic="gym-refund" />
      <Sec title="핵심부터 — 위약금은 10%가 법정 상한">
        <p>
          헬스장·필라테스 같은 <strong className="text-[#e8e8f0]">계속거래는 언제든
          중도해지할 수 있고</strong>(방문판매법 제31조, 체육시설법 제27조),
          사업자가 뗄 수 있는 위약금은{" "}
          <strong className="text-[#e8e8f0]">총 계약금액의 10%가 상한</strong>입니다
          (소비자분쟁해결기준). 계약서에 &ldquo;환불 불가&rdquo;
          &ldquo;위약금 30%&rdquo;라고 적혀 있어도 그 부분은 무효입니다.
        </p>
        <GuideTable
          headers={["환불 계산", "예시 (30만원 1개월권, 10일 이용)"]}
          rows={[
            ["① 총 결제액", "300,000원"],
            ["② 이용 일수 일할 공제", "− 100,000원 (10일분)"],
            ["③ 위약금 (총액의 10% 이내)", "− 30,000원"],
            ["→ 환불액", "170,000원"],
          ]}
        />
        <p className="text-xs text-[#606070]">
          내가 실제 결제한 금액(할인가) 기준입니다 — &lsquo;정상가로
          재계산&rsquo; 요구는 부당 정산 꼼수입니다.
        </p>
      </Sec>

      <DecisionFlow
        question="지금 어떤 상황인가요?"
        branches={[
          {
            label: "그만 다니고 싶다 — 해지 요청 단계",
            steps: [
              "문자·카톡으로 <b>해지 의사를 기록으로 통보</b> — '오늘부로 중도해지를 요청합니다. 소비자분쟁해결기준에 따른 정산 부탁드립니다'",
              "해지 의사 도달일 기준으로 정산됩니다 — 전화만 하지 말고 반드시 기록을 남기세요 (미루면 이용일수만 늘어남)",
              "환불액을 위 계산식으로 직접 계산해 금액을 제시하면 협상이 빨라집니다",
            ],
          },
          {
            label: "환불 불가라며 거부당했다",
            steps: [
              "&ldquo;체육시설법 27조와 소비자분쟁해결기준상 중도해지·10% 상한이 적용되고, 이를 막는 약관은 무효&rdquo;라고 <b>근거를 명시해 재요구</b> (문자로)",
              "그래도 거부하면 <b>1372 소비자상담센터</b>에 피해구제 신청 — 소비자원이 사업자에 합의를 권고합니다",
              "합의 불성립 시 소비자분쟁조정위원회 조정 → 그래도 안 되면 소액심판(3천만원 이하, 인지대 저렴)",
              "카드 할부 결제였다면 카드사에 <b>할부항변권</b>(잔여 할부금 지급 거절)도 병행",
            ],
          },
          {
            label: "헬스장이 폐업·먹튀했다",
            steps: [
              "즉시 카드사에 연락 — 할부 결제면 <b>할부항변권</b>으로 남은 할부금 지급 중단",
              "현금·일시불이면 1372 신고 + 경찰서에 사기 여부 상담 (계획 폐업 정황이 있으면 형사 사건)",
              "같은 피해자들을 모으면(오픈채팅 등) 집단 분쟁조정·고소에 유리합니다",
              "예방책: 장기권은 현금 일시불 대신 <b>3개월 이상 카드 할부</b>로 — 항변권이 보험이 됩니다",
            ],
          },
          {
            label: "학원·인강 환불이다",
            steps: [
              "교육청 등록 학원이면 <b>학원법 기준</b>: 교습 시작 전 전액, 시작 후엔 경과 구간별 반환, <b>아직 시작 안 한 달은 전액</b> 환불",
              "학원 자체 환불 규정보다 법이 우선 — '우리 규정상 불가'는 통하지 않습니다",
              "인강(온라인 강의)은 전자상거래법·방문판매법 적용 — 7일 청약철회 + 계속거래 중도해지",
              "거부 시 교육청 민원(등록 학원) 또는 1372",
            ],
          },
        ]}
      />

      <Sec title="절대 하지 마세요">
        <p>❌ <strong className="text-[#e8e8f0]">&ldquo;양도하면 된다&rdquo;는 말만 믿고 방치</strong> — 양도는 권리일 뿐 의무가 아닙니다. 양도가 안 구해져도 중도해지는 별개로 가능합니다.</p>
        <p>❌ <strong className="text-[#e8e8f0]">안 나가면서 해지 통보를 미루기</strong> — 정산 기준일은 해지 의사를 밝힌 날입니다. 안 다닌 기간도 통보 전이면 이용 가능 기간으로 계산될 수 있습니다.</p>
        <p>❌ <strong className="text-[#e8e8f0]">장기권 현금 일시불 결제</strong> — 가장 싸 보이지만 폐업 시 회수 수단이 없습니다. 3개월 이상 카드 할부가 법적 안전장치(할부항변권)를 만들어 줍니다.</p>
      </Sec>
    </HelpShell>
  );
}
