import { Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Player, House } from "@/lib/types";

interface SaleFeedProps {
  players: Player[];
  houses: House[];
  recentSalePlayerId?: string | null;
}

const FALLBACK_TEXT = "Awaiting assignment";

export const SaleFeed = ({
  players,
  houses,
  recentSalePlayerId,
}: SaleFeedProps) => {
  const soldPlayers = players.filter((player) => player.status === "sold");

  if (soldPlayers.length === 0) {
    return (
      <Card className="rounded-[28px] border border-white/10 bg-[#0f172a] text-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="h-5 w-5 text-amber-300" />
            Player sale feed
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-white/70">
          Player transfers will light up here the moment the gavel drops.
        </CardContent>
      </Card>
    );
  }

  const feed = [...soldPlayers]
    .sort((a, b) => {
      const aValue = a.soldPrice ?? a.basePrice;
      const bValue = b.soldPrice ?? b.basePrice;
      return bValue - aValue;
    })
    .slice(0, 10);

  return (
    <Card className="rounded-[28px] border border-white/10 bg-[#0b1120] text-white shadow-[0_30px_65px_rgba(3,7,18,0.7)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Activity className="h-5 w-5 text-amber-300" />
          Player sale feed
        </CardTitle>
        <p className="text-sm text-white/60">
          Top ten roster moves across the league, refreshed instantly.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {feed.map((player) => {
          const house = houses.find((entry) => entry.id === player.houseId);
          const saleValue = player.soldPrice ?? player.basePrice;
          const isFresh = recentSalePlayerId === player.id;

          return (
            <div
              key={player.id}
              className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
            >
              <div>
                <p className="text-base font-semibold text-white">{player.name}</p>
                <p className="text-sm text-white/60">
                  {house ? `Drafted by ${house.name}` : FALLBACK_TEXT} · ₹
                  {saleValue.toLocaleString()}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge className="rounded-full bg-white/20 text-white">
                  ₹{(saleValue / 1000).toFixed(1)}K
                </Badge>
                {isFresh && (
                  <Badge className="rounded-full bg-amber-300 text-[#7c2d12]">New</Badge>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};