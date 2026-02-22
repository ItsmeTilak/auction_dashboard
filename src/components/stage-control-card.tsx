import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Player } from "@/lib/types";

interface StageControlCardProps {
  players: Player[];
  selectedPlayerId: string | null;
  onSelect: (playerId: string | null) => void;
}

const stageBadgeStyles = "rounded-full bg-white/10 text-white px-3 py-1 text-xs";

const isStageEligible = (player: Player) =>
  player.status === "unsold" || player.status === "accelerated";

export const StageControlCard = ({
  players,
  selectedPlayerId,
  onSelect,
}: StageControlCardProps) => {
  const orderedPlayers = [...players].sort((a, b) => {
    const aEligible = isStageEligible(a);
    const bEligible = isStageEligible(b);
    if (aEligible && !bEligible) return -1;
    if (!aEligible && bEligible) return 1;
    return a.name.localeCompare(b.name);
  });

  const selectedPlayer =
    players.find((player) => player.id === selectedPlayerId) ?? null;
  const selectValue = selectedPlayerId ?? "none";

  const sports = selectedPlayer
    ? [
        selectedPlayer.playsBadminton && "Badminton",
        selectedPlayer.playsCricket && "Cricket",
        selectedPlayer.playsFootball && "Football",
      ].filter(Boolean)
    : [];

  return (
    <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
      <CardHeader className="p-0">
        <CardTitle className="text-white">Stage control</CardTitle>
        <p className="text-sm text-slate-300">
          Pick who the arena sees in “Player on the Stage”.
        </p>
      </CardHeader>
      <CardContent className="mt-6 space-y-4 p-0">
        <Select
          value={selectValue}
          onValueChange={(value) =>
            value === "none" ? onSelect(null) : onSelect(value)
          }
        >
          <SelectTrigger className="rounded-2xl border-white/20 bg-[#0F172A] text-white">
            <SelectValue placeholder="Select player" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value="none">No player on stage</SelectItem>
            {orderedPlayers.map((player) => {
              const eligible = isStageEligible(player);
              const statusLabel = player.isCaptain
                ? "Captain"
                : player.status === "sold"
                  ? "Sold"
                  : player.status === "accelerated"
                    ? "Accelerated"
                    : "Queued";
              return (
                <SelectItem
                  key={player.id}
                  value={player.id}
                  disabled={!eligible}
                  className="flex items-center justify-between gap-3 data-[disabled]:text-slate-400"
                >
                  <span>
                    {player.name} · ₹{player.basePrice.toLocaleString()}
                  </span>
                  <span className="text-xs uppercase tracking-[0.2em]">
                    {statusLabel}
                  </span>
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>

        {selectedPlayer ? (
          <div className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4 text-white">
            <div>
              <p className="text-lg font-semibold">{selectedPlayer.name}</p>
              <p className="text-sm text-white/60">
                {selectedPlayer.selfAbility ?? "Ability not provided"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {sports.length > 0 ? (
                sports.map((sport) => (
                  <span key={sport as string} className={stageBadgeStyles}>
                    {sport}
                  </span>
                ))
              ) : (
                <Badge className="rounded-full bg-white/15 text-white">
                  No sports tagged
                </Badge>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/15 p-4 text-sm text-white/60">
            Captains and sold players stay greyed out to keep the stage rotation clean. Pick any queued athlete above to beam them to the arena.
          </div>
        )}
      </CardContent>
    </Card>
  );
};