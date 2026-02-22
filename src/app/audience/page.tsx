"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StagePlayerDisplay } from "@/components/stage-player-display";
import { SaleFeed } from "@/components/audience/SaleFeed";
import { HouseRosterCard } from "@/components/house-roster-card";
import { SaleCelebration } from "@/components/SaleCelebration";
import { useAuctionData } from "@/context/AuctionDataContext";

export default function AudiencePage() {
  const { players, houses, stagePlayer, recentSale, clearRecentSale } = useAuctionData();

  const spotlightHouse = useMemo(
    () =>
      stagePlayer ? houses.find((house) => house.id === stagePlayer.houseId) : undefined,
    [houses, stagePlayer],
  );

  return (
    <div className="min-h-screen bg-[#030712] text-white">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/50">
              Audience experience
            </p>
            <h1 className="text-3xl font-semibold">Arena broadcast & live ticker</h1>
            <p className="mt-2 text-sm text-white/70">
              Watch the spotlighted athlete, purse heat map, and every sale roll in.
            </p>
          </div>
          <Button
            asChild
            className="rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to event home
            </Link>
          </Button>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <StagePlayerDisplay player={stagePlayer} house={spotlightHouse} />
          <SaleFeed
            players={players}
            houses={houses}
            recentSalePlayerId={recentSale?.playerId}
          />
        </section>

        <section className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/50">House radar</p>
            <h2 className="text-2xl font-semibold">Roster depth & purse usage</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {houses.map((house) => (
              <HouseRosterCard
                key={house.id}
                house={house}
                players={players.filter((player) => player.houseId === house.id)}
              />
            ))}
          </div>
        </section>
      </div>

      {recentSale && (
        <div className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2">
          <SaleCelebration
            playerName={
              players.find((player) => player.id === recentSale.playerId)?.name ?? "Player"
            }
            houseName={
              houses.find((house) => house.id === recentSale.houseId)?.name ?? "House"
            }
            soldPrice={recentSale.soldPrice}
            onComplete={clearRecentSale}
          />
        </div>
      )}
    </div>
  );
}