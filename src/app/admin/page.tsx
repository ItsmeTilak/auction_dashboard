"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Hammer, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StagePlayerDisplay } from "@/components/stage-player-display";
import { StageControlCard } from "@/components/stage-control-card";
import { QuickSellDialog } from "@/components/QuickSellDialog";
import { ComplianceWidget } from "@/components/admin/ComplianceWidget";
import { ImportWidget } from "@/components/admin/ImportWidget";
import { SaleCelebration } from "@/components/SaleCelebration";
import {
  useAuctionData,
  type ImportedPlayerInput,
} from "@/context/AuctionDataContext";
import { showError, showSuccess } from "@/utils/toast";

const ADMIN_EMAIL = "admin@mbaesg.com";
const ADMIN_CODE = "controlroom";

export default function AdminPage() {
  const {
    players,
    houses,
    stagePlayer,
    setStagePlayer,
    sellPlayer,
    compliance,
    applyImportedPlayers,
    recentSale,
    clearRecentSale,
  } = useAuctionData();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [quickSellOpen, setQuickSellOpen] = useState(false);

  const spotlightHouse = useMemo(
    () =>
      stagePlayer ? houses.find((house) => house.id === stagePlayer.houseId) : undefined,
    [houses, stagePlayer],
  );

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (email.trim().toLowerCase() === ADMIN_EMAIL && code.trim() === ADMIN_CODE) {
      setIsAuthenticated(true);
      showSuccess("Welcome to the control room.");
    } else {
      showError("Incorrect credentials. Try again.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setEmail("");
    setCode("");
    showSuccess("Signed out of the control room.");
  };

  const handleQuickSellConfirm = ({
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

  const handleImportApply = (rows: ImportedPlayerInput[]) => {
    applyImportedPlayers(rows);
    showSuccess("Roster synced across dashboards.");
  };

  return (
    <div className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-white/50">
              Admin control room
            </p>
            <h1 className="text-3xl font-semibold">Captain’s desk & compliance cockpit</h1>
            <p className="mt-2 text-sm text-white/70">
              Manage the stage spotlight, capture sales, and keep ESG rules intact.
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

        {isAuthenticated ? (
          <>
            <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
              <StagePlayerDisplay player={stagePlayer} house={spotlightHouse} />
              <div className="space-y-6">
                <StageControlCard
                  players={players}
                  houses={houses}
                  selectedPlayerId={stagePlayer?.id ?? null}
                  onSelect={(playerId) => setStagePlayer(playerId)}
                />
                <div className="rounded-[28px] border border-white/10 bg-white/5 p-5">
                  <p className="text-sm text-white/70">Quick actions</p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <Button
                      className="rounded-full bg-amber-500 text-white hover:bg-amber-400"
                      onClick={() => setQuickSellOpen(true)}
                    >
                      <Hammer className="mr-2 h-4 w-4" />
                      Record sale
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-full border-white/30 bg-transparent text-white hover:bg-white/10"
                      onClick={() => setStagePlayer(null)}
                    >
                      Clear stage
                    </Button>
                    <Button
                      variant="ghost"
                      className="rounded-full text-white hover:bg-white/10"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign out
                    </Button>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-2">
              <ComplianceWidget compliance={compliance} houses={houses} />
              <ImportWidget onApply={handleImportApply} />
            </section>
          </>
        ) : (
          <form
            onSubmit={handleLogin}
            className="rounded-[32px] border border-white/10 bg-white/5 p-8 shadow-[0_20px_50px_rgba(5,8,22,0.4)]"
          >
            <p className="text-sm uppercase tracking-[0.35em] text-white/60">Login</p>
            <h2 className="mt-2 text-2xl font-semibold">Enter admin credentials</h2>
            <div className="mt-6 space-y-5">
              <div>
                <Label htmlFor="admin-email">Email</Label>
                <Input
                  id="admin-email"
                  type="email"
                  className="mt-2 rounded-2xl border-white/20 bg-white/10 text-white placeholder:text-white/40"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@mbaesg.com"
                  required
                />
              </div>
              <div>
                <Label htmlFor="admin-code">Access code</Label>
                <Input
                  id="admin-code"
                  type="password"
                  className="mt-2 rounded-2xl border-white/20 bg-white/10 text-white placeholder:text-white/40"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="controlroom"
                  required
                />
                <p className="mt-2 text-xs text-white/50">
                  Hint: admin@mbaesg.com · controlroom
                </p>
              </div>
              <Button
                type="submit"
                className="w-full rounded-full bg-emerald-500 text-white hover:bg-emerald-400"
              >
                Enter control room
              </Button>
            </div>
          </form>
        )}
      </div>

      <QuickSellDialog
        open={quickSellOpen}
        onOpenChange={setQuickSellOpen}
        players={players}
        houses={houses}
        selectedPlayerId={stagePlayer?.id}
        onConfirm={handleQuickSellConfirm}
      />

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