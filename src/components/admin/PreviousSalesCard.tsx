import { History } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface SaleEntry {
  id: string;
  playerName: string;
  houseName: string;
  soldPrice: number;
  timestamp: string;
}

interface PreviousSalesCardProps {
  entries: SaleEntry[];
}

const formatTime = (timestamp: string) =>
  new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export const PreviousSalesCard = ({ entries }: PreviousSalesCardProps) => {
  return (
    <Card className="rounded-[28px] border border-white/10 bg-white/5 text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <History className="h-5 w-5 text-emerald-300" />
          Previous sales
        </CardTitle>
        <p className="text-sm text-white/60">
          Track the most recent hammer drops across every house.
        </p>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="rounded-2xl bg-white/5 p-4 text-sm text-white/70">
            No sales recorded yet. Close a deal to light up this feed.
          </p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold">{entry.playerName}</p>
                    <p className="text-sm text-white/60">
                      {entry.houseName} · {formatTime(entry.timestamp)}
                    </p>
                  </div>
                  <Badge className="rounded-full bg-white/15 text-xs text-white">
                    ₹{(entry.soldPrice / 1000).toFixed(1)}K
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};