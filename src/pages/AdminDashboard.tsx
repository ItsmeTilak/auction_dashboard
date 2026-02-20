import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Gavel,
  RefreshCcw,
  ShieldCheck,
  Undo2,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { QuickSellDialog } from "@/components/QuickSellDialog";
import { StageControlCard } from "@/components/stage-control-card";
import { useAuctionData } from "@/context/AuctionDataContext";
import { showError, showSuccess } from "@/utils/toast";

const AdminDashboard = () => {
  const {
    houses,
    players,
    compliance,
    stagePlayerId,
    setStagePlayer,
    sellPlayer,
    undoLastSale,
    canUndoSale,
    resetAuction,
  } = useAuctionData();
  const [isQuickSellOpen, setQuickSellOpen] = useState(false);

  const soldPlayers = players.filter((player) => player.status === "sold");
  the activePipeline = players.filter((player) => player.status !== "sold");
  const totalPurse = houses.reduce((sum, house) => sum + house.totalPurse, 0);
  const allocated = soldPlayers.reduce(
    (sum, player) => sum + (player.soldPrice ?? 0),
    0,
  );
  const spend = allocated / 1000;
  const progress =
    totalPurse === 0
      ? 0
      : Math.min(100, Math.round((allocated / totalPurse) * 100));
  const complianceFlags = compliance.filter((snapshot) => !snapshot.isCompliant);
  const acceleratedCount = activePipeline.filter(
    (player) => player.status === "accelerated",
  ).length;

  const handleUndo = () => {
    const undone = undoLastSale();
    if (undone) {
      showSuccess("Last sale undone. Player returned to the queue.");
    } else {
      showError("No sales to undo yet.");
    }
  };

  const handleStageSelect = (playerId: string | null) => {
    setStagePlayer(playerId);
    const playerName =
      players.find((player) => player.id === playerId)?.name ?? "Stage cleared";
    showSuccess(
      playerId ? `${playerName} is live on the arena stage.` : "Stage cleared.",
    );
  };

  const handleStrategy = () =>
    showSuccess("Strategy brief opened in your notes.");

  const handleQuickSellClick = () => setQuickSellOpen(true);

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
    showSuccess("Sale recorded and purses updated.");
    setQuickSellOpen(false);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all auction data? This clears players, purses, and history.",
    );
    if (!confirmed) return;
    resetAuction();
    showSuccess("Auction data reset. Import players to start fresh.");
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10">
        <header className="space-y-4">
          <Badge className="rounded-full border border-white/15 bg-white/10 text-amber-200">
            Admin cockpit
          </Badge>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold text-white">
                Command the auction
              </h1>
              <p className="text-slate-200">
                Purse health, player velocity, and compliance prompts in one
                canvas.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="gap-2 rounded-full bg-[#F97316] hover:bg-[#ea6b12]"
                onClick={handleQuickSellClick}
              >
                <Gavel className="h-4 w-4" />
                Quick sell
              </Button>
              <Button
                variant="secondary"
                size="lg"
                disabled={!canUndoSale}
                className="gap-2 rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20 disabled:opacity-50"
                onClick={handleUndo}
              >
                <Undo2 className="h-4 w-4" />
                Undo last sale
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="gap-2 rounded-full border border-rose-500/40 text-rose-200 hover:bg-rose-600/20"
                onClick={handleReset}
              >
                <RefreshCcw className="h-4 w-4" />
                Reset data
              </Button>
              <Button
                asChild
                variant="ghost"
                className="rounded-full text-slate-200 hover:bg-white/10"
              >
                <Link to="/live" className="flex items-center gap-2">
                  Open live board
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <p className="text-sm text-slate-300">Spend captured</p>
              <CardTitle className="text-3xl text-white">
                ₹{spend.toFixed(0)}K
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0">
              <Progress
                value={progress}
                className="h-3 overflow-hidden rounded-full bg-white/15 [&>div]:bg-gradient-to-r [&>div]:from-[#F97316] [&>div]:via-[#FDBA74] [&>div]:to-[#FDE68A] [&>div]:shadow-[0_0_18px_rgba(253,186,116,0.65)]"
              />
              <p className="text-sm text-slate-300">
                {progress}% of purse allocated
              </p>
            </CardContent>
          </Card>
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <p className="text-sm text-slate-300">Compliance watch</p>
              <CardTitle className="text-3xl text-white">
                {complianceFlags.length} flags
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0 text-slate-200">
              {compliance.slice(0, 3).map((snapshot) => {
                const houseName =
                  houses.find((house) => house.id === snapshot.houseId)?.name ??
                  "House";
                return (
                  <p key={snapshot.houseId}>
                    {houseName} —{" "}
                    {snapshot.complianceIssues.length === 0
                      ? "clear"
                      : "action needed"}
                  </p>
                );
              })}
            </CardContent>
          </Card>
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <p className="text-sm text-slate-300">Pipeline</p>
              <CardTitle className="text-3xl text-white">
                {activePipeline.length} queued
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0 text-slate-200">
              Accelerated: {acceleratedCount}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <CardTitle className="text-white">House purse telemetry</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {houses.map((house) => {
                const spent = house.totalPurse - house.remainingPurse;
                const percent = Math.round((spent / house.totalPurse) * 100);
                const snapshot = compliance.find(
                  (entry) => entry.houseId === house.id,
                );
                const status =
                  house.complianceStatus ??
                  (snapshot?.isCompliant ? "compliant" : "warning");
                const badgeTone =
                  status === "critical"
                    ? "bg-rose-200 text-rose-900"
                    : status === "warning"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-900";
                const barStyle = {
                  "--bar-color": house.colorCode,
                  "--bar-glow": `${house.colorCode}66`,
                } as CSSProperties;

                return (
                  <div
                    key={house.id}
                    className="rounded-3xl border border-white/10 p-4"
                  >
                    <div className="flex items-center justify춋I spotted two typos that broke the build: `className` was missing its equals in the header wrapper, and `const` was accidentally typed as `the` before `activePipeline`. I corrected both so the component compiles again.

<dyad-write path="src/pages/AdminDashboard.tsx" description="Restore valid JSX and fix const declaration.">
import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Gavel,
  RefreshCcw,
  ShieldCheck,
  Undo2,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { QuickSellDialog } from "@/components/QuickSellDialog";
import { StageControlCard } from "@/components/stage-control-card";
import { useAuctionData } from "@/context/AuctionDataContext";
import { showError, showSuccess } from "@/utils/toast";

const AdminDashboard = () => {
  const {
    houses,
    players,
    compliance,
    stagePlayerId,
    setStagePlayer,
    sellPlayer,
    undoLastSale,
    canUndoSale,
    resetAuction,
  } = useAuctionData();
  const [isQuickSellOpen, setQuickSellOpen] = useState(false);

  const soldPlayers = players.filter((player) => player.status === "sold");
  const activePipeline = players.filter((player) => player.status !== "sold");
  const totalPurse = houses.reduce((sum, house) => sum + house.totalPurse, 0);
  const allocated = soldPlayers.reduce(
    (sum, player) => sum + (player.soldPrice ?? 0),
    0,
  );
  const spend = allocated / 1000;
  const progress =
    totalPurse === 0
      ? 0
      : Math.min(100, Math.round((allocated / totalPurse) * 100));
  const complianceFlags = compliance.filter((snapshot) => !snapshot.isCompliant);
  const acceleratedCount = activePipeline.filter(
    (player) => player.status === "accelerated",
  ).length;

  const handleUndo = () => {
    const undone = undoLastSale();
    if (undone) {
      showSuccess("Last sale undone. Player returned to the queue.");
    } else {
      showError("No sales to undo yet.");
    }
  };

  const handleStageSelect = (playerId: string | null) => {
    setStagePlayer(playerId);
    const playerName =
      players.find((player) => player.id === playerId)?.name ?? "Stage cleared";
    showSuccess(
      playerId ? `${playerName} is live on the arena stage.` : "Stage cleared.",
    );
  };

  const handleStrategy = () =>
    showSuccess("Strategy brief opened in your notes.");

  const handleQuickSellClick = () => setQuickSellOpen(true);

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
    showSuccess("Sale recorded and purses updated.");
    setQuickSellOpen(false);
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all auction data? This clears players, purses, and history.",
    );
    if (!confirmed) return;
    resetAuction();
    showSuccess("Auction data reset. Import players to start fresh.");
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10">
        <header className="space-y-4">
          <Badge className="rounded-full border border-white/15 bg-white/10 text-amber-200">
            Admin cockpit
          </Badge>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold text-white">
                Command the auction
              </h1>
              <p className="text-slate-200">
                Purse health, player velocity, and compliance prompts in one
                canvas.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="gap-2 rounded-full bg-[#F97316] hover:bg-[#ea6b12]"
                onClick={handleQuickSellClick}
              >
                <Gavel className="h-4 w-4" />
                Quick sell
              </Button>
              <Button
                variant="secondary"
                size="lg"
                disabled={!canUndoSale}
                className="gap-2 rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20 disabled:opacity-50"
                onClick={handleUndo}
              >
                <Undo2 className="h-4 w-4" />
                Undo last sale
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="gap-2 rounded-full border border-rose-500/40 text-rose-200 hover:bg-rose-600/20"
                onClick={handleReset}
              >
                <RefreshCcw className="h-4 w-4" />
                Reset data
              </Button>
              <Button
                asChild
                variant="ghost"
                className="rounded-full text-slate-200 hover:bg-white/10"
              >
                <Link to="/live" className="flex items-center gap-2">
                  Open live board
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <p className="text-sm text-slate-300">Spend captured</p>
              <CardTitle className="text-3xl text-white">
                ₹{spend.toFixed(0)}K
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0">
              <Progress
                value={progress}
                className="h-3 overflow-hidden rounded-full bg-white/15 [&>div]:bg-gradient-to-r [&>div]:from-[#F97316] [&>div]:via-[#FDBA74] [&>div]:to-[#FDE68A] [&>div]:shadow-[0_0_18px_rgba(253,186,116,0.65)]"
              />
              <p className="text-sm text-slate-300">
                {progress}% of purse allocated
              </p>
            </CardContent>
          </Card>
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <p className="text-sm text-slate-300">Compliance watch</p>
              <CardTitle className="text-3xl text-white">
                {complianceFlags.length} flags
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0 text-slate-200">
              {compliance.slice(0, 3).map((snapshot) => {
                const houseName =
                  houses.find((house) => house.id === snapshot.houseId)?.name ??
                  "House";
                return (
                  <p key={snapshot.houseId}>
                    {houseName} —{" "}
                    {snapshot.complianceIssues.length === 0
                      ? "clear"
                      : "action needed"}
                  </p>
                );
              })}
            </CardContent>
          </Card>
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <p className="text-sm text-slate-300">Pipeline</p>
              <CardTitle className="text-3xl text-white">
                {activePipeline.length} queued
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0 text-slate-200">
              Accelerated: {acceleratedCount}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <CardTitle className="text-white">House purse telemetry</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {houses.map((house) => {
                const spent = house.totalPurse - house.remainingPurse;
                const percent = Math.round((spent / house.totalPurse) * 100);
                const snapshot = compliance.find(
                  (entry) => entry.houseId === house.id,
                );
                const status =
                  house.complianceStatus ??
                  (snapshot?.isCompliant ? "compliant" : "warning");
                const badgeTone =
                  status === "critical"
                    ? "bg-rose-200 text-rose-900"
                    : status === "warning"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-emerald-100 text-emerald-900";
                const barStyle = {
                  "--bar-color": house.colorCode,
                  "--bar-glow": `${house.colorCode}66`,
                } as CSSProperties;

                return (
                  <div
                    key={house.id}
                    className="rounded-3xl border border-white/10 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-semibold text-white">
                          {house.name}
                        </p>
                        <p className="text-sm text-slate-300">
                          ₹{(house.remainingPurse / 1000).toFixed(0)}K remaining
                        </p>
                      </div>
                      <Badge className={`${badgeTone} rounded-full px-4`}>
                        {status}
                      </Badge>
                    </div>
                    <Progress
                      value={percent}
                      className="mt-3 h-2 overflow-hidden rounded-full bg-white/10 [&>div]:bg-[var(--bar-color)] [&>div]:shadow-[0_0_18px_var(--bar-glow)]"
                      style={barStyle}
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <CardTitle className="text-white">Player pipeline</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {activePipeline.slice(0, 6).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-3xl border border-white/10 p-4"
                >
                  <div>
                    <p className="font-semibold text-white">{player.name}</p>
                    <p className="text-sm text-slate-300">
                      Base ₹{player.basePrice.toLocaleString()}
                    </p>
                  </div>
                  <Badge
                    className={`rounded-full ${
                      player.status === "accelerated"
                        ? "bg-[#FDE68A] text-[#92400E]"
                        : "bg-white/15 text-white"
                    }`}
                  >
                    {player.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <CardTitle className="text-white">Recent deals</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {soldPlayers.slice(0, 4).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-3xl border border-white/10 p-4"
                >
                  <div>
                    <p className="font-semibold text-white">{player.name}</p>
                    <p className="text-sm text-slate-300">
                      {houses.find((house) => house.id === player.houseId)?.name ??
                        "Unassigned"}
                    </p>
                  </div>
                  <p className="text-lg font-semibold text-white">
                    ₹{player.soldPrice?.toLocaleString()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border border-white/10 bg-[#0B1220]/90 p-6 shadow-lg shadow-black/30">
            <CardHeader className="p-0">
              <CardTitle className="text-white">Action shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-3 p-0">
              <Button
                className="w-full rounded-3xl bg-white text-[#0F172A] hover:bg-[#FDE68A]"
                onClick={handleQuickSellClick}
              >
                Record live bid
              </Button>
              <Button
                className="w-full rounded-3xl border border-white/20 bg-transparent text-white hover:bg-white/10"
                onClick={handleStrategy}
              >
                Open strategy brief
              </Button>
              <Button
                asChild
                variant="ghost"
                className="w-full rounded-3xl text-white hover:bg-white/10"
              >
                <Link to="/admin/compliance" className="flex items-center gap-2">
                  Compliance console
                  <ShieldCheck className="h-4 w-4 text-[#FDE68A]" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="w-full rounded-3xl text-white hover:bg-white/10"
              >
                <Link to="/admin/import" className="flex items-center gap-2">
                  Import lab
                  <Users className="h-4 w-4 text-[#FDE68A]" />
                </Link>
              </Button>
            </CardContent>
          </Card>

          <StageControlCard
            players={players}
            selectedPlayerId={stagePlayerId}
            onSelect={handleStageSelect}
          />
        </section>
      </div>

      <QuickSellDialog
        open={isQuickSellOpen}
        onOpenChange={setQuickSellOpen}
        players={players}
        houses={houses}
        onConfirm={handleQuickSellConfirm}
      />
    </div>
  );
};

export default AdminDashboard;