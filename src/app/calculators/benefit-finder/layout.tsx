import CalcShell from "@/components/calculators/CalcShell";
import { buildCalcMetadata } from "@/data/calculators";

export const metadata = buildCalcMetadata("benefit-finder");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <CalcShell id="benefit-finder">{children}</CalcShell>;
}
