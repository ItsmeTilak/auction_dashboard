import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { mockCompliance, mockHouses } from "@/data/mock-data";

const badgeTone: Record<
  "compliant" | "warning" | "critical",
  string
> = {
  compliant: "bg-emerald-100 text-emerald-800",
  warning: "bg-amber-100 text-amber-800",
  critical: "bg-rose-100 text-rose-800",
};

const ComplianceDashboard = () => {
  return (
    <div className="min-h-screen bg-[#F1F5F9] text-[#0F172A]">
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 lg:px-0">
        <header className="space-y-2">
          <p className="text-sm uppercase tracking-widest text-slate-500">
            Compliance console
          </p>
          <h1 className="text-4xl font-semibold">
            Traffic-light guardrails for fairness
          </h1>
          <p className="text-slate-500">
            Automatic rule checks alert admins before penalties hit the leaderboard.
          </p>
        </header>

        <section className="grid gap-6 md:grid-cols-2">
          {mockCompliance.map((snapshot) => {
            const house = mockHouses.find(
              (candidate) => candidate.id === snapshot.houseId,
            );
            const tone =
              house?.complianceStatus === "critical"
                ? badgeTone.critical
                : house?.complianceStatus === "warning"
                ? badgeTone.warning
                : badgeTone.compliant;

            return (
              <Card key={snapshot.houseId} className="border-none bg-white p-6 shadow-lg">
                <CardHeader className="p-0">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-2xl">
                      {house?.name ?? "Unknown House"}
                    </CardTitle>
                    <Badge className={`${tone} rounded-full`}>
                      {house?.complianceStatus}
                    </Badge>
                  </div>
                  <p className="text-sm text-slate-500">
                    Last updated {new Date(snapshot.lastUpdated).toLocaleTimeString()}
                  </p>
                </CardHeader>
                <CardContent className="mt-4 space-y-4 p-0">
                  <div className="grid grid-cols-2 gap-4 text-sm text-slate-600">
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
                  </div>
                  <div className="rounded-2xl bg-[#FFF1C0] p-4 text-sm text-[#92400E]">
                    {snapshot.complianceIssues.length === 0 ? (
                      <p>All targets met. Keep drafting!</p>
                    ) : (
                      <ul className="list-disc space-y-1 pl-5">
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
          <Card className="border-none bg-white p-6 shadow-lg">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl">Penalty ledger</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              {mockHouses.map((house) => (
                <div
                  key={house.id}
                  className="flex items-center justify-between rounded-2xl bg-[#F8FAFC] px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-[#0F172A]">{house.name}</p>
                    <p className="text-sm text-slate-500">
                      Penalties: {house.penaltyPoints}
                    </p>
                  </div>
                  <Badge className="rounded-full bg-white text-[#0F172A]">
                    {house.penaltyPoints === 0 ? "Clear" : "Deducted"}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-none bg-white p-6 shadow-lg">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl">Rulebook snapshot</CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-3 p-0 text-slate-600">
              <p>• Minimum 11 players with at least 5 women badminton players.</p>
              <p>• Balanced presence: 5 male badminton players, 7 footballers, 8 cricketers.</p>
              <p>• Captain must be confirmed before round 14.</p>
              <p>• Penalties escalate after three warnings.</p>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default ComplianceDashboard;