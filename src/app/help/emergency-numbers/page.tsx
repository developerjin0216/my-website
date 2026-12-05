import HelpShell from "@/components/help/HelpShell";
import Drill from "@/components/help/Drill";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";

export const metadata = buildHelpMetadata("emergency-numbers");

export default function EmergencyNumbersPage() {
  return (
    <HelpShell id="emergency-numbers">
      <Drill topic="emergency-numbers" />
      <Sec title="생명·안전 (24시간)">
        <GuideTable
          headers={["번호", "언제 거나요"]}
          rows={[
            ["112", "범죄 신고 — 폭행, 절도, 스토킹, 보이스피싱 지급정지까지"],
            ["119", "화재·구급·구조 — 응급환자 이송, 병원 안내 상담도 가능"],
            ["109", "자살예방 상담 (24시간, 기존 1393 통합)"],
            ["122", "해양 사고 신고"],
            ["117", "학교폭력 신고·상담"],
            ["182", "실종·가출 신고 (경찰청)"],
          ]}
        />
        <p className="text-xs text-[#606070]">
          위치를 모를 때도 112·119는 기지국 기반으로 위치 파악이 가능합니다.
          말하기 어려운 상황이면 112에 문자 신고도 됩니다.
        </p>
      </Sec>

      <Sec title="생활 민원·상담">
        <GuideTable
          headers={["번호", "담당"]}
          rows={[
            ["110", "정부 민원 대표 (국민콜) — 어디에 물을지 모를 때"],
            ["120", "지자체 민원 (서울 다산콜 등, 지역번호+120)"],
            ["129", "보건복지 상담 — 복지제도, 긴급복지지원"],
            ["1350", "고용노동부 — 임금체불, 부당해고, 최저임금"],
            ["1332", "금융감독원 — 보이스피싱, 금융 분쟁"],
            ["1372", "소비자 상담 — 환불 분쟁, 피해 구제"],
            ["132", "대한법률구조공단 — 무료 법률상담"],
            ["1398", "국민권익위 — 부패·공익 신고"],
          ]}
        />
      </Sec>

      <Sec title="가족·보호가 필요할 때">
        <GuideTable
          headers={["번호", "담당"]}
          rows={[
            ["1366", "여성긴급전화 — 가정폭력·성폭력 (24시간)"],
            ["1388", "청소년 상담 (24시간)"],
            ["1577-1389", "노인학대 신고"],
            ["112", "아동학대 신고 (경찰 통합)"],
            ["1577-1366", "다누리콜 — 다문화가족·이주여성 (13개 언어)"],
          ]}
        />
      </Sec>

      <Sec title="기타 신고">
        <GuideTable
          headers={["번호", "담당"]}
          rows={[
            ["118", "해킹·불법스팸·개인정보 침해 (KISA)"],
            ["1339", "질병관리청 — 감염병 상담"],
            ["113", "간첩·안보 신고"],
            ["125", "밀수·관세 사범 (관세청)"],
            ["1345", "외국인종합안내 (출입국, 20개 언어)"],
            ["1330", "관광 안내·불편 신고 (통역 지원)"],
          ]}
        />
        <p>
          번호가 기억나지 않을 때는 <strong className="text-[#e8e8f0]">110(정부
          민원 대표)</strong>에 걸면 담당 기관으로 연결해줍니다. 이 페이지를
          북마크해두면 급할 때 바로 찾을 수 있습니다.
        </p>
      </Sec>
    </HelpShell>
  );
}
