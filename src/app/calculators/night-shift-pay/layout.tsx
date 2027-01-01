import CalcShell from "@/components/calculators/CalcShell";
import { buildCalcMetadata } from "@/data/calculators";

export const metadata = buildCalcMetadata("night-shift-pay");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CalcShell id="night-shift-pay">{children}</CalcShell>;
}
