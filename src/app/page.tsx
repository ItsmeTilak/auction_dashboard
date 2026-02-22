"use client";

import { useMemo, useState } from "react";
import { useAuctionData } from "@/context/AuctionDataContext";
import { StagePlayerDisplay } from "@/components/stage-player-display";
import { StageControlCard } from "@/components/stage-control-card";
import { HouseRosterCard } from "@/components/house-roster-card";
import { QuickSellDialog } from "@/components/QuickSellDialog";
import { SaleCelebration } from "@/components/SaleCelebration";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles, UploadCloud, RotateCcw, Hammer, Users2 } from "lucide-react";
import { cn } from "@/lib/utils";

const heroAccent = "from-violet-600 via-fuchsia-500 to-orange-400";

export default function HomePage() {
  const {
    players,
    houses,
    compliance,
    stagePlayer,
    setStagePlayer,
    sellPlayer,
    undoLastSale,
    canUndoSale,
    recentSale,
    clearRecentSale,
  } = useAuctionData();

  const [quickSellOpen, setQuickSellOpen] = useState(false);

  const spotlightHouse = useMemo(
    () => (stagePlayer ? houses.find((house) => house.id === stagePlayer.houseId) : undefined),
    [houses, stagePlayer],
  );

  const complianceSummary = useMemo(() => {
    const compliant = compliance.filter((entry) => entry.isCompliant).length;
    return `${compliant}/${compliance.length} houses compliant`;
  }, [compliance]);

  const onQuickSellConfirm = ({
    playerId,
    houseId,
    soldPrice,
  }: {
    playerId: string;
    houseId: string;
    soldPrice: number;
  }) => {
    sellPlayer(playerId, houseId, soldPrice);
    setQuickSellOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 opacity-40" aria-hidden>
          <div className="absolute -top-40 left-8 h-80 w-80 rounded-full bg-purple-500 blur-[160px]" />
          <div className="absolute top-10 right-16 h-80 w-80 rounded-full bg-amber-400 blur-[160px]" />
          <div className="absolute -bottom-32 right-0 h-96 w-96 rounded-full bg-cyan-500 blur-[220px]" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col gap-8 px-4 pb-16 pt-10 sm:px-6 lg:px-8">
          <header className="rounded-[32px] border border-white/10 bg-white/5/80 p-6 shadow-lg shadow-black/40 backdrop-blur">
            <div className="flex flex-wrap items-center gap-4">
              <Badge className="rounded-full bg-white/15 text-xs uppercase tracking-[0.35em] text-white">
                Live auction cockpit
              </Badge>
              <p className="text-sm text-white/70">Realtime sync with Supabase</p>
            </div>
            <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="text-3xl font-semibold sm:text-4xl lg:text-5xl">
                  MBA ESG Super League Control Room
                </h1>
                <p className="mt-3 max-w-2xl text-base text-slate-200">
                  Stage spotlight, purse compliance, and cross-campus bidding all orchestrated from a single pane.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  className="rounded-full border border-white/30 bg-white/10 text-white hover:bg-white/20"
                  onClick={() => setStagePlayer(null)}
                  variant="secondary"
                >
                  Clear stage
                </Button>
                <Button
                  className="rounded-full bg-gradient-to-r px-6 py-2 text-white shadow-lg shadow-purple-500/30"
                  onClick={() => setQuickSellOpen(true)}
                >
                  <Hammer className="mr-2 h-4 w-4" />
                  Record sale
                </Button>
              </div>
            </div>
          </header>

          <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <StagePlayerDisplay player={stagePlayer} house={spotlightHouse} />
            <div className="space-y-6">
              <StageControlCard
                players={players}
                houses={houses}
                selectedPlayerId={stagePlayer?.id ?? null}
                onSelect={(playerId) => setStagePlayer(playerId)}
              />

              <Card className="border border-white/10 bg-white/5">
                <CardContent className="space-y-4 p-5 text-sm">
                  <div className="flex items-center gap-3">
                    <Sparkles className="h-5 w-5 text-amber-300" />
                    <div>
                      <p className="text-white/80">Compliance snapshot</p>
                      <p className="text-xs text-white/60">{complianceSummary}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {compliance.map((entry) => (
                      <div
                        key={entry.houseId}
                        className={cn(
                          "rounded-full px-3 py-1 text-white",
                          entry.isCompliant
                            ? "bg-emerald-500/60"
                            : entry.complianceIssues.length > 2
                              ? "bg-rose-500/70"
                              : "bg-amber-500/70",
                        )}
                      >
                        {houses.find((house) => house.id === entry.houseId)?.name ?? "House"}
                        {!entry.isCompliant && ` · ${entry.complianceIssues[0]}`}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 text-white/80">
                    <Users2 className="h-5 w-5 text-sky-300" />
                    <span className="text-sm">
                      {players.filter((player) => player.status === "sold").length}/{players.length} drafted
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-white/80">
                    <UploadCloud className="h-5 w-5 text-cyan-300" />
                    <span className="text-sm">Supabase dataset live</span>
                  </div>
                  <div className="flex-1" />
                  <Button
                    onClick={() => setQuickSellOpen(true)}
                    className="rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20"
                  >
                    Quick sell
                  </Button>
                  <Button
                    disabled={!canUndoSale}
                    onClick={() => undoLastSale()}
                    className="rounded-full bg-transparent text-white hover:bg-white/10 disabled:opacity-40"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" /> Undo last sale
                  </Button>
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-white/50">House intelligence</p>
                <h2 className="text-2xl font-semibold">Roster & purse status</h2>
              </div>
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
      </div>

      <QuickSellDialog
        open={quickSellOpen}
        onOpenChange={setQuickSellOpen}
        players={players}
        houses={houses}
        selectedPlayerId={stagePlayer?.id}
        onConfirm={onQuickSellConfirm}
      />

      {recentSale && (
        <div className="fixed bottom-6 left-1/2 z-20 -translate-x-1/2">
          <SaleCelebration
            playerName={players.find((player) => player.id === recentSale.playerId)?.name ?? "Player"}
            houseName={houses.find((house) => house.id === recentSale.houseId)?.name ?? "House"}
            soldPrice={recentSale.soldPrice}
            onComplete={clearRecentSale}
          />
        </div>
      )}
    </div>
  );
}
