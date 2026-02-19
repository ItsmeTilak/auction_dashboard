import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { mockHouses, mockPlayers } from "@/data/mock-data";
import { Trophy, Volume2 } from "lucide-react";

const AudienceLive = () => {
  const leaderboard = [...mockHouses].sort(
    (a, b) =>
      b.totalPurse - b.remainingPurse - (a.totalPurse - a.remainingPurse),
  );
  const soldFeed = mockPlayers
    .filter((player) => player.status === "sold")
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[#E0F2FE] text-[#0F172A]">
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 lg:px-0">
        <header className="rounded-[32px] bg-white/90 p-8 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-widest text-slate-500">
                Live broadcast
              </p>
              <h1 className="text-4xl font-semibold">Audience energy board</h1>
            </div>
            <div className="flex items-center gap-3 rounded-full bg-[#0EA5A7] px-4 py-2 text-white shadow">
              <Volume2 className="h-5 w-5" />
              Hype synced
            </div>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          {leaderboard.slice(0, 4).map((house, index) => {
            const spent = house.totalPurse - house.remainingPurse;
            const percent = Math.round((spent / house.totalPurse) * 100);
            return (
              <Card
                key={house.id}
                className="border-none bg-white/90 p-6 shadow-lg"
              >
                <CardHeader className="flex flex-row items-center justify-between p-0">
                  <CardTitle className="flex items-center gap-3 text-2xl text-[#0F172A]">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DBEAFE] text-lg font-semibold text-[#1D4ED8]">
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
                  <p className="text-sm text-slate-500">
                    ₹{(house.remainingPurse / 1000).toFixed(0)}K remaining
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-none bg-white/95 p-6 shadow-lg">
            <CardHeader className="p-0">
              <CardTitle className="flex items-center gap-2 text-2xl text-[#0F172A]">
                <Trophy className="h-5 w-5 text-[#F97316]" />
                Sold feed
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              {soldFeed.map((player) => (
                <div
                  key={player.id}
                  className="flex flex-wrap items-center justify-between rounded-2xl bg-[#F8FAFC] px-4 py-3"
                >
                  <div>
                    <p className="text-lg font-semibold text-[#0F172A]">
                      {player.name}
                    </p>
                    <p className="text-sm text-slate-500">
                      Captured by{" "}
                      {
                        mockHouses.find(
                          (house) => house.id === player.houseId,
                        )?.name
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

          <Card className="border-none bg-[#0F172A] p-6 text-white shadow-lg">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl">Spotlight moments</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-white/70">Next reveal</p>
                <p className="text-xl font-semibold">Sara George enters stage</p>
                <p className="text-sm text-white/60">Accelerated round</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-white/70">Chant cue</p>
                <p className="text-xl font-semibold text-[#FDE68A]">
                  “Lynx, Lynx, Lynx!”
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4">
                <p className="text-sm text-white/70">Social ticker</p>
                <p className="text-xl font-semibold">
                  #MBALive trended in 12 mins
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default AudienceLive;