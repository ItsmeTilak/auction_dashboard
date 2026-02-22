import { ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ComplianceSnapshot, House } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ComplianceWidgetProps {
  compliance: ComplianceSnapshot[];
  houses: House[];
}

export const ComplianceWidget = ({
  compliance,
  houses,
}: ComplianceWidgetProps) => {
  const compliantCount = compliance.filter((entry) => entry.isCompliant).length;

  return (
    <Card className="rounded-[28px] border border-white/10 bg-[#0b1424] text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <ShieldCheck className="h-5 w-5 text-emerald-300" />
          Compliance watch
        </CardTitle>
        <p className="text-sm text-white/60">
          {compliantCount}/{compliance.length} houses are currently meeting quota rules.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {compliance.map((entry) => {
          const house = houses.find((item) => item.id === entry.houseId);

          return (
            <div
              key={entry.houseId}
              className="flex items-start justify-between rounded-2xl border border-white/10 bg-white/5 p-4"
            >
              <div>
                <p className="text-base font-semibold text-white">
                  {house?.name ?? "House"}
                </p>
                <p className="text-sm text-white/60">
                  {entry.isCompliant
                    ? "All targets satisfied"
                    : entry.complianceIssues[0] ?? "Needs review"}
                </p>
              </div>
              <Badge
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  entry.isCompliant
                    ? "bg-emerald-300/90 text-emerald-950"
                    : "bg-rose-300/90 text-rose-900",
                )}
              >
                {entry.isCompliant ? "Compliant" : "Action needed"}
              </Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};