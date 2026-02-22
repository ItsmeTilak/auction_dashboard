import { ListChecks } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Player } from "@/lib/types";

interface PlayerPipelineProps {
  players: Player[];
  spotlightPlayerId?: string | null;
}

const getSports = (player: Player) => {
  const tags: string[] = [];
  if (player.playsBadminton) tags.push("Badminton");
  if (player.playsCricket) tags.push("Cricket");
  if (player.playsFootball) tags.push("Football");
  return tags;
};

export const PlayerPipeline = ({
  players,
  spotlightPlayerId,
}: PlayerPipelineProps) => {
  const queue = players
    .filter((player) => player.status !== "sold")
    .sort((a, b) => (b.basePrice ?? 0) - (a.basePrice ?? 0))
    .slice(0, 8);

  if (queue.length === 0) {
    return (
      <Card className="rounded-[28px] border border-white/10 bg-[#070b17] text-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ListChecks className="h-5 w-5 text-cyan-300" />
            Available player pipeline
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-white/70">
          All drafted players are sold. Await the next import to refresh the queue.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-[28px] border border-white/10 bg-[#070b17] text-white shadow-[0_30px_65px_rgba(3,7,18,0.7)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <ListChecks className="h-5 w-5 text-cyan-300" />
          Available player pipeline
        </CardTitle>
        <p className="text-sm text-white/60">
          Next in line for the hammer, prioritized by base price.
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {queue.map((player, index) => {
          const sports = getSports(player);
          const spotlighted = player.id === spotlightPlayerId;

          return (
            <div
              key={player.id}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${
                spotlighted ? "border-cyan-300/80 bg-white/10" : "border-white/10 bg-white/5"
              }`}
            >
              <div>
                <p className="text-base font-semibold text-white">
                  #{index + 1} · {player.name}
                </p>
                <p className="text-sm text-white/60">
                  Base ₹{player.basePrice.toLocaleString()}
                </p>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                {sports.length > 0 ? (
                  sports.map((sport) => (
                    <Badge
                      key={`${player.id}-${sport}`}
                      className="rounded-full bg-white/15 text-xs text-white"
                    >
                      {sport}
                    </Badge>
                  ))
                ) : (
                  <Badge className="rounded-full bg-white/15 text-xs text-white">
                    Multi-role
                  </Badge>
                )}
                {spotlighted && (
                  <Badge className="rounded-full bg-cyan-300 text-[#083344]">
                    On stage
                  </Badge>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};