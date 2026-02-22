import { AnimatePresence } from "framer-motion";
import { Trophy, Volume2, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StagePlayerDisplay } from "@/components/stage-player-display";
import { HouseRosterCard } from "@/components/house-roster-card";
import { SaleCelebration } from "@/components/SaleCelebration";
import { useAuctionData } from "@/context/AuctionDataContext";

const AudienceLive = () => {
  const {
    houses,
    players,
    stagePlayerId,
    recentSale,
    clearRecentSale,
  } = useAuctionData();
  const stagePlayer =
    stagePlayerId ? players.find((player) => player.id === stagePlayerId) ?? null : null;
  const stageHouse = stagePlayer
    ? houses.find((house) => house.id === stagePlayer.houseId)?.name
    : undefined;

  const salePlayer = recentSale
    ? players.find((player) => player.id === recentSale.playerId)
    : null;
  const saleHouse = recentSale
    ? houses.find((house) => house.id === recentSale.houseId)
    : null;

  const soldFeed = players
    .filter(
      (player) =>
        (player.status === "sold" || player.status === "captain") &&
        Boolean(player.houseId),
    )
    .slice(0, 6);

  const houseRosters = houses.map((house) => ({
    house,
    roster: players.filter(
      (player) =>
        (player.status === "sold" || player.status === "captain") &&
        player.houseId === house.id,
    ),
  }));

  const crestGallery = houses.filter((house) => Boolean(house.logoUrl));

  return (
    <div className="min-h-screen bg-[#E0F2FE] text-[#0F172A]">
      <div className="relative mx-auto flex w-full max-w-[1500px] flex-col gap-10 px-4 py-10 lg:px-8">
        <header className="rounded-[36px] bg-gradient-to-r from-white/90 to-[#DBEAFE]/80 p-8 shadow-xl shadow-[#93C5FD]/40">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-3">
              <p className="text-base uppercase tracking-[0.35em] text-[#7C8EA3]">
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
          {crestGallery.length > 0 && (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {crestGallery.map((house) => (
                <div
                  key={house.id}
                  className="flex items-center gap-3 rounded-3xl border border-white/40 bg-white/70 p-3 shadow-sm"
                >
                  <div className="h-12 w-12 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white">
                    <img
                      src={house.logoUrl}
                      alt={`${house.name} crest`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{house.name}</p>
                    <p className="text-xs uppercase tracking-[0.2em] text-[#94A3B8]">
                      House crest
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </header>

        <AnimatePresence>
          {recentSale && salePlayer && saleHouse && (
            <div className="fixed right-6 top-6 z-50">
              <SaleCelebration
                key={recentSale.timestamp}
                playerName={salePlayer.name}
                houseName={saleHouse.name}
                soldPrice={recentSale.soldPrice}
                onComplete={clearRecentSale}
              />
            </div>
          )}
        </AnimatePresence>

        <section>
          <StagePlayerDisplay player={stagePlayer} houseName={stageHouse} />
        </section>

        <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {houseRosters.map(({ house, roster }) => (
            <HouseRosterCard key={house.id} house={house} players={roster} />
          ))}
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
              {soldFeed.length === 0 ? (
                <p className="rounded-3xl bg-[#F8FAFC] p-4 text-center text-[#475467]">
                  Waiting for the first hammer drop.
                </p>
              ) : (
                soldFeed.map((player) => (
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
                          houses.find((house) => house.id === player.houseId)?.name ??
                          "Unassigned"
                        }
                      </p>
                    </div>
                    <p className="text-xl font-semibold text-[#F97316]">
                      ₹{(player.soldPrice ?? player.basePrice).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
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
              <div className="flex items-center gap-3 rounded-3xl bg-white/10 p-4">
                <Zap className="h-6 w-6 text-[#F97316]" />
                <div>
                  <p className="text-sm text-white/60">Energy meter</p>
                  <p className="text-xl font-semibold">Crowd hype +24%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default AudienceLive;