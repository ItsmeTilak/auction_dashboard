import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { House, Player } from "@/lib/types";

interface HouseRosterCardProps {
  house: House;
  players: Player[];
}

const getAccent = (hex: string) => hex || "#0EA5A7";

export const HouseRosterCard = ({ house, players }: HouseRosterCardProps) => {
  const accent = getAccent(house.colorCode);
  const accentShadow = `${accent}1a`;
  const accentBorder = `${accent}33`;
  const spent = house.totalPurse - house.remainingPurse;
  const percent = house.totalPurse
    ? Math.min(100, Math.round((spent / house.totalPurse) * 100))
    : 0;

  const sortedPlayers = [...players].sort((a, b) => {
    if (a.isCaptain && !b.isCaptain) return -1;
    if (!a.isCaptain && b.isCaptain) return 1;
    const aValue = a.soldPrice ?? a.basePrice;
    const bValue = b.soldPrice ?? b.basePrice;
    return bValue - aValue;
  });

  const roster = sortedPlayers;

  return (
    <Card
      className="border-[1.5px] bg-white p-6 shadow-xl"
      style={{ borderColor: accentBorder, boxShadow: `0 18px 30px ${accentShadow}` }}
    >
      <CardHeader className="flex flex-row items-center justify-between p-0">
        <div className="flex items-center gap-3">
          {house.logoUrl && (
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow">
              <img
                src={house.logoUrl}
                alt={house.name}
                className="h-10 w-10 object-contain"
                loading="lazy"
              />
            </div>
          )}
          <CardTitle className="text-2xl text-[#0F172A]">{house.name}</CardTitle>
        </div>
        <Badge
          className="rounded-full px-4 py-1 text-white"
          style={{ backgroundColor: accent }}
        >
          {roster.length} {roster.length === 1 ? "player" : "players"}
        </Badge>
      </CardHeader>
      <CardContent className="mt-5 space-y-4 p-0">
        <div>
          <div className="flex items-center justify-between text-sm text-[#475467]">
            <span>₹{(spent / 1000).toFixed(0)}K spent</span>
            <span>{percent}% purse</span>
          </div>
          <Progress value={percent} className="mt-2 h-2 rounded-full bg-[#F1F5F9]" />
          <p className="mt-2 text-xs uppercase tracking-[0.25em] text-[#94A3B8]">
            ₹{(house.remainingPurse / 1000).toFixed(0)}K remaining
          </p>
        </div>
        {roster.length === 0 ? (
          <p className="rounded-2xl bg-[#F8FAFC] p-4 text-sm text-[#64748B]">
            No recruits yet. Waiting on the auction floor.
          </p>
        ) : (
          <div className="max-h-64 space-y-3 overflow-y-auto pr-2">
            {roster.map((player) => {
              const saleValue = player.soldPrice ?? player.basePrice;
              return (
                <div
                  key={player.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-lg font-semibold text-[#0F172A]">{player.name}</p>
                      <p className="text-sm text-[#475467]">
                        ₹{saleValue.toLocaleString()}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      {player.isCaptain && (
                        <Badge className="rounded-full bg-[#FDE68A] text-[#92400E]">
                          Captain
                        </Badge>
                      )}
                      <Badge className="rounded-full bg-white text-[#0F172A] shadow">
                        {(player.selfAbility ?? "Roster")?.slice(0, 18)}
                      </Badge>
                    </div>
                  </div>
                  {player.selfAbility && (
                    <p className="mt-2 text-sm text-[#64748B]">{player.selfAbility}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};