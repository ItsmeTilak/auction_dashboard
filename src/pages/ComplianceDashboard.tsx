import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuctionData } from "@/context/AuctionDataContext";

const badgeTone: Record<"compliant" | "warning" | "critical", string> = {
  compliant: "bg-emerald-100 text-emerald-800",
  warning: "bg-amber-100 text-amber-800",
  critical: "bg-rose-100 text-rose-800",
};

const ComplianceDashboard = () => {
  const { houses, compliance } = useAuctionData();
  return (
    <div className="min-h-screen bg-[#F5F6FB] text-[#0F172A]">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-10 px-4 py-12 lg:px-8">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.35em] text-[#94A3B8]">
            Compliance console
          </p>
          <h1 className="text-4xl font-semibold">
            Traffic-light guardrails for fairness
          </h1>
          <p className="max-w-3xl text-[#475467]">
            Automatic rule checks alert admins before penalties hit the leaderboard. Keep parity intact with
            live snapshots, penalty ledgers, and a shareable rulebook.
          </p>
        </header>

        <section className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {compliance.map((snapshot) => {
            const house = houses.find((candidate) => candidate.id === snapshot.houseId);
            const rawStatus = house?.complianceStatus ?? "compliant";
            const tone =
              rawStatus === "critical"
                ? badgeTone.critical
                : rawStatus === "warning"
                ? badgeTone.warning
                : badgeTone.compliant;

            return (
              <Card
                key={snapshot.houseId}
                className="border-none bg-white p-6 shadow-lg shadow-[#CBD5F5]"
              >
                <CardHeader className="p-0">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl">
                      {house?.name ?? "Unknown house"}
                    </CardTitle>
                    <Badge className={`${tone} rounded-full`}>
                      {rawStatus}
                    </Badge>
                  </div>
                  <p className="text-sm text-[#475467]">
                    Updated {new Date(snapshot.lastUpdated).toLocaleTimeString()}
                  </p>
                </CardHeader>
                <CardContent className="mt-5 space-y-5 p-0">
                  <div className="grid grid-cols-2 gap-4 text-sm text-[#475467]">
                    <div>
                      <p className="font-semibold text-[#0F172A]">Players</p>
                      <p>{snapshot.totalPlayers}/11 required</p>
                      <Progress value={(snapshot.totalPlayers / 11) * 100} className="mt-2 h-2" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F172A]">Footballers</p>
                      <p>{snapshot.footballersCount}/7 required</p>
                      <Progress value={(snapshot.footballersCount / 7) * 100} className="mt-2 h-2" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F172A]">Women badminton</p>
                      <p>{snapshot.womenBadmintonCount}/5 required</p>
                      <Progress value={(snapshot.womenBadmintonCount / 5) * 100} className="mt-2 h-2" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F172A]">Men badminton</p>
                      <p>{snapshot.menBadmintonCount}/5 required</p>
                      <Progress value={(snapshot.menBadmintonCount / 5) * 100} className="mt-2 h-2" />
                    </div>
                  </div>
                  <div className="rounded-3xl bg-[#FFF1C0] p-4 text-sm text-[#92400E]">
                    {snapshot.complianceIssues.length === 0 ? (
                      <p>All targets met. Keep scouting.</p>
                    ) : (
                      <ul className="list-disc space-y-1 pl-4">
                        {snapshot.complianceIssues.map((issue) => (
                          <li key={issue}>{issue}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="border-none bg-white p-6 shadow-lg shadow-[#CBD5F5]">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl">Penalty ledger</CardTitle>
            </CardHeader>
            <CardContent className="mt-5 flex flex-col gap-4 p-0">
              {houses.map((house) => (
                <div
                  key={house.id}
                  className="flex items-center justify-between rounded-3xl bg-[#F8FAFC] px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{house.name}</p>
                    <p className="text-sm text-[#475467]">
                      Penalties: {house.penaltyPoints}
                    </p>
                  </div>
                  <Badge className="rounded-full bg-white text-[#0F172A] shadow">
                    {house.penaltyPoints === 0 ? "Clear" : "Deducted"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-none bg-[#0F172A] p-6 text-white shadow-lg shadow-[#0F172A]/20">
            <CardHeader className="p-0">
              <p className="text-sm uppercase tracking-[0.3em] text-white/60">
                Rulebook snapshot
              </p>
              <CardTitle className="text-2xl">Stay penalty-proof</CardTitle>
            </CardHeader>
            <CardContent className="mt-5 space-y-3 p-0 text-white/80">
              <p>• Minimum 11 players with at least 5 women badminton athletes.</p>
              <p>• Maintain 5 male badminton players, 7 footballers, 8 cricketers.</p>
              <p>• Captain confirmation due before round 14.</p>
              <p>• Penalties escalate after three unresolved warnings.</p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default ComplianceDashboard;