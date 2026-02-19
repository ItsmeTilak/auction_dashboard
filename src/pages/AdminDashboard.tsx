import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { mockHouses, mockPlayers } from "@/data/mock-data";
import { showSuccess } from "@/utils/toast";
import { ArrowRight, Gavel, Undo2 } from "lucide-react";

const AdminDashboard = () => {
  const soldPlayers = mockPlayers.filter((player) => player.status === "sold");
  const upcomingPlayers = mockPlayers.filter(
    (player) => player.status !== "sold",
  );
  const soldVolume = soldPlayers.reduce(
    (sum, player) => sum + (player.soldPrice ?? 0),
    0,
  );
  const totalPurse = mockHouses.reduce(
    (sum, house) => sum + house.totalPurse,
    0,
  );
  const progress = Math.min(
    100,
    Math.round((soldVolume / totalPurse) * 100),
  );

  const handleQuickSell = () =>
    showSuccess("Quick sell recorded for the active player.");
  const handleUndo = () =>
    showSuccess("Undo prepared—review transaction timeline.");

  return (
    <div className="min-h-screen bg-[#0F172A] text-white">
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 lg:px-0">
        <header className="space-y-4">
          <Badge className="rounded-full bg-white/10 text-white/80">
            Admin Control Room
          </Badge>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl font-semibold">Auction visibility</h1>
              <p className="text-white/70">
                Track purse burn, compliance, and player flow in one canvas.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                className="gap-2 rounded-full bg-[#F97316] hover:bg-[#ea6b12]"
                onClick={handleQuickSell}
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
                Prepare undo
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
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <p className="text-sm text-white/70">Spend captured</p>
              <CardTitle className="text-3xl text-white">
                ₹{(soldVolume / 1000).toFixed(0)}K
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={progress} className="h-2 bg-white/20" />
              <p className="mt-2 text-sm text-white/60">
                {progress}% of total purse
              </p>
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <p className="text-sm text-white/70">Houses compliant</p>
              <CardTitle className="text-3xl text-white">
                {
                  mockHouses.filter(
                    (house) => house.complianceStatus === "compliant",
                  ).length
                }
              </CardTitle>
            </CardHeader>
            <CardContent className="text-white/70">
              {mockHouses
                .filter((house) => house.complianceStatus !== "compliant")
                .map((house) => (
                  <p key={house.id}>
                    {house.name}: {house.complianceStatus}
                  </p>
                ))}
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <p className="text-sm text-white/70">Players queued</p>
              <CardTitle className="text-3xl text-white">
                {upcomingPlayers.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-white/70">
              Accelerated:{" "}
              {
                upcomingPlayers.filter(
                  (player) => player.status === "accelerated",
                ).length
              }
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <CardTitle>House purses</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {mockHouses.map((house) => {
                const spent = house.totalPurse - house.remainingPurse;
                const percent = Math.round((spent / house.totalPurse) * 100);
                return (
                  <div
                    key={house.id}
                    className="rounded-2xl border border-white/10 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-lg font-semibold">{house.name}</p>
                        <p className="text-sm text-white/70">
                          ₹{(house.remainingPurse / 1000).toFixed(0)}K
                          remaining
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
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <CardTitle>Player pipeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingPlayers.slice(0, 5).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 p-3"
                {
                  player.status === "accelerated"
                    ? "text-[#FDE68A]"
                    : "text-white"
                }
                >
                  <div>
                    <p className="font-semibold text-white">{player.name}</p>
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
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <CardTitle>Recent deals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {soldPlayers.slice(0, 4).map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between rounded-2xl border border-white/10 p-3"
                >
                  <div>
                    <p className="font-semibold">{player.name}</p>
                    <p className="text-sm text-white/70">
                      {player.houseId
                        ? mockHouses.find(
                            (house) => house.id === player.houseId,
                          )?.name
                        : "Unassigned"}
                    </p>
                  </div>
                  <p className="text-lg font-semibold">
                    ₹{player.soldPrice?.toLocaleString()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-white/10 bg-white/5 backdrop-blur">
            <CardHeader>
              <CardTitle>Action shortcuts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full rounded-2xl border border-white/20 bg-transparent text-white hover:bg-white/10"
                onClick={handleQuickSell}
              >
                Log manual bid
              </Button>
              <Button
                className="w-full rounded-2xl bg-white text-[#0F172A] hover:bg-[#FDE68A]"
                onClick={handleUndo}
              >
                Open undo timeline
              </Button>
              <Button
                asChild
                variant="ghost"
                className="w-full rounded-2xl text-white hover:bg-white/10"
              >
                <Link to="/admin/compliance">Compliance console</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;