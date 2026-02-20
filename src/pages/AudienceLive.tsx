import { Trophy, Volume2, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { StagePlayerDisplay } from "@/components/stage-player-display";
import { HouseRosterCard } from "@/components/house-roster-card";
import { useAuctionData } from "@/context/AuctionDataContext";

const AudienceLive = () => {
  const { houses, players, stagePlayerId } = useAuctionData();
  const stagePlayer =
    stagePlayerId ? players.find((player) => player.id === stagePlayerId) ?? null : null;
  const stageHouse = stagePlayer
    ? houses.find((house) => house.id === stagePlayer.houseId)?.name
    : undefined;

  const leaderboard = [...houses].sort(
    (a, b) =>
      b.totalPurse - b.remainingPurse - (a.totalPurse - a.remainingPurse),
  );
  const soldFeed = players
    .filter((player) => player.status === "sold")
    .slice(0, 6);
  const houseRosters = houses.map((house) => ({
    house,
    roster: players.filter(
      (player) => player.status === "sold" && player.houseId === house.id,
    ),
  }));

  return (
    <div className="min-h-screen bg-[#E0F2FE] text-[#0F172A]">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10">
        <header className="rounded-[32px] bg-white/80 p-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.4em] text-[#7C8EA3]">
                Live broadcast
              </p>
              <h1 className="text-4xl font-semibold">Audience energy board</h1>
              <p className="text-[#475467]">
                Purse momentum, spotlight reels, and social cues—everything the crowd needs to cheer louder.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-full bg-[#0EA5A7] px-6 py-3 text-white">
              <Volume2 className="h-5 w-5" />
              Hype synced
            </div>
          </div>
        </header>

        <section>
          <StagePlayerDisplay player={stagePlayer} houseName={stageHouse} />
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          {leaderboard.slice(0, 4).map((house, index) => {
            const spent = house.totalPurse - house.remainingPurse;
            const percent = Math.round((spent / house.totalPurse) * 100);
            return (
              <Card
                key={house.id}
                className="border-none bg-white/90 p-6 shadow-lg shadow-[#BFDBFE]"
              >
                <CardHeader className="flex flex-row items-center justify-between p-0">
                  <CardTitle className="flex items-center gap-3 text-2xl text-[#0F172A]">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#DBEAFE] text-lg font-semibold text-[#1D4ED8]">
                      #{index + 1}
                    </span>
                    {house.name}
                  </CardTitle>
                  <Badge style={{ backgroundColor: house.colorCode }}>
                    {percent}% spent
                  </Badge>
                </CardHeader>
                <CardContent className="mt-6 space-y-3 p-0">
                  <Progress value={percent} className="h-2 rounded-full" />
                  <p className="text-sm text-[#475467]">
                    ₹{(house.remainingPurse / 1000).toFixed(0)}K remaining
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-none bg-white/95 p-6 shadow-xl shadow-[#C7D2FE]">
            <CardHeader className="p-0">
              <CardTitle className="flex items-center gap-2 text-2xl">
                <Trophy className="h-5 w-5 text-[#F97316]" />
                Sold highlight reel
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              {soldFeed.map((player) => (
                <div
                  key={player.id}
                  className="flex flex-wrap items-center justify-between rounded-3xl bg-[#F8FAFC] px-4 py-3"
                >
                  <div>
                    <p className="text-lg font-semibold text-[#0F172A]">
                      {player.name}
                    </p>
                    <p className="text-sm text-[#475467]">
                      Captured by{" "}
                      {
                        houses.find((house) => house.id === player.houseId)?.name ?? "Unassigned"
                      }
                    </p>
                  </div>
                  <p className="text-xl font-semibold text-[#F97316]">
                    ₹{player.soldPrice?.toLocaleString()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-none bg-[#0F172A] p-6 text-white shadow-xl shadow-[#0F172A]/30">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl">Spotlight cues</CardTitle>
            </CardHeader>
            <CardContent className="mt-5 space-y-4 p-0">
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-sm text-white/60">Next reveal</p>
                <p className="text-xl font-semibold">
                  {stagePlayer?.name ?? "Waiting on admin"}
                </p>
                <p className="text-sm text-white/60">
                  {stagePlayer ? "Live on stage now" : "Admin selects from cockpit"}
                </p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-sm text-white/60">Chant cue</p>
                <p className="text-xl font-semibold text-[#FDE68A]">
                  “Lynx! Lynx! Lynx!”
                </p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-sm text-white/60">Social ticker</p>
                <p className="text-xl font-semibold">
                  #MBALive trending No.3 in the city
                </p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4 flex items-center gap-3">
                <Zap className="h-6 w-6 text-[#F97316]" />
                <div>
                  <p className="text-sm text-white/60">Energy meter</p>
                  <p className="text-xl font-semibold">Crowd hype +24%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          {houseRosters.map(({ house, roster }) => (
            <HouseRosterCard key={house.id} house={house} players={roster} />
          ))}
        </section>
      </div>
    </div>
  );
};

export default AudienceLive;