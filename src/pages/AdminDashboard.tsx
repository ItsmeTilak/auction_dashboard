import { Link } from "react-router-dom";
import {
  ArrowRight,
  Brain,
  Flame,
  Gavel,
  Undo2,
  Users,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { mockHouses, mockPlayers } from "@/data/mock-data";
import { showSuccess } from "@/utils/toast";

const AdminDashboard = () => {
  const soldPlayers = mockPlayers.filter((player) => player.status === "sold");
  const activePipeline = mockPlayers.filter((player) => player.status !== "sold");
  const spend =
    soldPlayers.reduce(
      (sum, player) => sum + (player.soldPrice ?? 0),
      0,
    ) / 1000;
  const progress = Math.min(
    100,
    Math.round(
      (soldPlayers.reduce((sum, player) => sum + (player.soldPrice ?? 0), 0) /
        mockHouses.reduce((sum, house) => sum + house.totalPurse, 0)) *
        100,
    ),
  );

  const handleSell = () =>
    showSuccess("Manual sell recorded. Broadcast syncing.");
  const handleUndo = () =>
    showSuccess("Undo timeline staged. Review before confirming.");
  const handleStrategy = () =>
    showSuccess("Strategy brief opened in your notes.");

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-10">
        <header className="space-y-4">
          <Badge className="rounded-full bg-white/10 text-white/80">
            Admin cockpit
          </Badge>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold">Command the auction</h1>
              <p className="text-white/70">
                Purse health, player velocity, and compliance prompts in one canvas.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="gap-2 rounded-full bg-[#F97316] hover:bg-[#ea6b12]"
                onClick={handleSell}
              >
                <Gavel className="h-4 w-4" />
                Quick sell
              </Button>
              <Button
                variant="secondary"
                size="lg"
                className="gap-2 rounded-full border-white/30 bg-white/10 text-white hover:bg-white/20"
                onClick={handleUndo}
              >
                <Undo2 className="h-4 w-4" />
                Prep undo
              </Button>
              <Button
                asChild
                variant="ghost"
                className="rounded-full text-white/80 hover:bg-white/10"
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
          <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
            <CardHeader className="p-0">
              <p className="text-sm text-white/70">Spend captured</p>
              <CardTitle className="text-3xl">₹{spend.toFixed(0)}K</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0">
              <Progress value={progress} className="h-2 bg-white/20" />
              <p className="text-sm text-white/60">{progress}% of purse allocated</p>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
            <CardHeader className="p-0">
              <p className="text-sm text-white/70">Compliance watch</p>
              <CardTitle className="text-3xl">
                {mockHouses.filter((house) => house.complianceStatus !== "compliant").length} flags
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0 text-white/70">
              {mockHouses.slice(0, 3).map((house) => (
                <p key={house.id}>
                  {house.name} — {house.complianceStatus}
                </p>
              ))}
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
            <CardHeader className="p-0">
              <p className="text-sm text-white/70">Pipeline</p>
              <CardTitle className="text-3xl">{activePipeline.length} queued</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-2 p-0 text-white/70">
              Accelerated:{" "}
              {
                activePipeline.filter(
                  (player) => player.status === "accelerated",
                ).length
              }
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
            <CardHeader className="p-0">
              <CardTitle>House purse telemetry</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {mockHouses.map((house) => {
                const spent = house.totalPurse - house.remainingPurse;
                const percent = Math.round((spent / house.totalPurse) * 100);
                return (
                  <div
                    key={house.id}
                    className="rounded-3xl border border-white/10 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-semibold">{house.name}</p>
                        <p className="text-sm text-white/70">
                          ₹{(house.remainingPurse / 1000).toFixed(0)}K remaining
                        </p>
                      </div>
                      <Badge style={{ backgroundColor: house.colorCode }}>
                        {house.complianceStatus}
                      </Badge>
                    </div>
                    <Progress
                      value={percent}
                      className="mt-3 h-2 rounded-full bg-white/10"
                    />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
            <CardHeader className="p-0">
              <CardTitle>Player pipeline</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {activePipeline.slice(0, 6).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-3xl border border-white/10 p-4"
                >
                  <div>
                    <p className="font-semibold">{player.name}</p>
                    <p className="text-sm text-white/70">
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

        <section className="grid gap-6 md:grid-cols-2">
          <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
            <CardHeader className="p-0">
              <CardTitle>Recent deals</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {soldPlayers.slice(0, 4).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-3xl border border-white/10 p-4"
                >
                  <div>
                    <p className="font-semibold">{player.name}</p>
                    <p className="text-sm text-white/70">
                      {
                        mockHouses.find((house) => house.id === player.houseId)
                          ?.name
                      }
                    </p>
                  </div>
                  <p className="text-lg font-semibold">
                    ₹{player.soldPrice?.toLocaleString()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5 p-6 backdrop-blur">
            <CardHeader className="p-0">
              <CardTitle>Action shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-3 p-0">
              <Button
                className="w-full rounded-3xl bg-white text-[#0F172A] hover:bg-[#FDE68A]"
                onClick={handleSell}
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
                  <ShieldCheck className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                className="w-full rounded-3xl text-white hover:bg-white/10"
              >
                <Link to="/admin/import" className="flex items-center gap-2">
                  Import lab
                  <Users className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;