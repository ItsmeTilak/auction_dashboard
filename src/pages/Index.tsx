import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Gavel, Radio } from "lucide-react";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuctionData } from "@/context/AuctionDataContext";

const modules = [
  {
    title: "Control room",
    description:
      "Live bidding, undo stack, and purse telemetry for the operations committee.",
    href: "/admin",
    accent: "bg-[#FF8A5B]",
    icon: <Gavel className="h-5 w-5 text-white" />,
  },
  {
    title: "Arena broadcast",
    description:
      "Crowd-facing leaderboard and hype cues for the Super League stage.",
    href: "/live",
    accent: "bg-[#0EA5A7]",
    icon: <Radio className="h-5 w-5 text-white" />,
  },
];

const showcase = [
  {
    title: "Command tiers",
    description: "Stage control, quick sell, and undo logic stay one tap apart.",
  },
  {
    title: "Audience sync",
    description: "Spotlight reels mirror every admin update without delay.",
  },
  {
    title: "Roster compliance",
    description: "Traffic lights stay inside the cockpit—no public leaks.",
  },
];

const Index = () => {
  const { houses, players, compliance } = useAuctionData();
  const spend =
    houses.reduce(
      (sum, house) => sum + (house.totalPurse - house.remainingPurse),
      0,
    ) / 100000;
  const complianceTotal = compliance.length || houses.length || 1;
  const compliantCount = compliance.filter((snapshot) => snapshot.isCompliant).length;
  const alerts = complianceTotal - compliantCount;
  const upcoming = players.filter((player) => player.status !== "sold");

  const heroStats = [
    { label: "Spend tracked", value: `₹${spend.toFixed(1)}L` },
    { label: "Houses registered", value: houses.length },
    {
      label: "Compliance clear",
      value: `${compliantCount} / ${complianceTotal}`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-[#0F172A]">
      <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-20 px-4 py-12 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="grid gap-10 rounded-[32px] bg-gradient-to-br from-white to-[#FFF0D7] shadow-2xl shadow-[#FFD7AF]/50 lg:grid-cols-[1.2fr_0.9fr]"
        >
          <div className="space-y-6 p-10">
            <div className="flex items-center gap-4">
              <img
                src="/esg-super-league-logo.svg"
                alt="ESG Super League 2.0"
                className="h-16 w-auto"
              />
              <span className="rounded-full bg-[#FDE68A] px-4 py-2 text-sm font-semibold text-[#92400E]">
                Season 2.0
              </span>
            </div>
            <h1 className="text-5xl font-semibold leading-tight">
              MBA ESG&apos;s auction nerve center for Super League captains.
            </h1>
            <p className="text-lg text-[#475467]">
              Built for our campus festival, this console keeps the auction team, commentators,
              and squads aligned on every bid before we transition into the full tournament dashboard.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-[#F97316] px-6 text-white hover:bg-[#ea6b12]"
              >
                <Link to="/admin" className="flex items-center gap-2">
                  Enter control room
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                size="lg"
                className="rounded-full border-[#0EA5A7] bg-white px-6 text-[#0EA5A7] hover:bg-[#E0F7F4]"
              >
                <Link to="/live">Open arena board</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {heroStats.map((stat) => (
                <Card key={stat.label} className="border-none bg-[#FFF5EB]">
                  <CardHeader className="pb-1">
                    <p className="text-sm text-[#B45309]">{stat.label}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-semibold">{stat.value}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
          <div className="relative overflow-hidden rounded-[32px]">
            <img
              src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1100&q=80"
              alt="MBA ESG auction operations"
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
        </motion.section>

        <section className="space-y-6">
          <div className="flex flex-col gap-2">
            <p className="text-base uppercase tracking-[0.3em] text-[#94A3B8]">
              Campus modules
            </p>
            <h2 className="text-4xl font-semibold">
              Tailored workflows for ESG Super League 2.0
            </h2>
            <p className="max-w-3xl text-[#475467]">
              Every screen shares the same color language and rounded geometry so volunteers, mentors,
              and committees can swap roles without relearning the system.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {modules.map((module) => (
              <Card
                key={module.title}
                className="flex h-full flex-col justify-between border-none bg-white p-6 shadow-lg shadow-[#E2E8F0]"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${module.accent}`}
                  >
                    {module.icon}
                  </div>
                  <CardTitle className="text-2xl">{module.title}</CardTitle>
                </div>
                <CardContent className="px-0 pt-4 text-[#475467]">
                  {module.description}
                </CardContent>
                <div className="pt-4">
                  <Button
                    asChild
                    variant="ghost"
                    className="group gap-2 rounded-full text-[#0F172A] hover:bg-[#FFF1C0]"
                  >
                    <Link to={module.href}>
                      Dive in
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="border-none bg-white p-6 shadow-lg shadow-[#E2E8F0]">
            <CardHeader className="p-0">
              <Badge className="w-fit rounded-full bg-[#E0E7FF] text-[#4338CA]">
                Pipeline
              </Badge>
              <CardTitle className="mt-3 text-2xl">
                Players on the dais
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-6 flex flex-col gap-4 p-0">
              {upcoming.slice(0, 5).map((player) => (
                <div
                  key={player.id}
                  className="flex flex-wrap items-center justify-between rounded-2xl bg-[#F8FAFC] p-4"
                >
                  <div>
                    <p className="text-lg font-semibold">{player.name}</p>
                    <p className="text-sm text-[#475467]">
                      Base ₹{player.basePrice.toLocaleString()} •{" "}
                      {player.playsBadminton
                        ? "Badminton"
                        : player.playsFootball
                        ? "Football"
                        : "Cricket"}
                    </p>
                  </div>
                  <Badge
                    className={`rounded-full ${
                      player.status === "accelerated"
                        ? "bg-[#FFE4E6] text-[#BE123C]"
                        : "bg-[#DCFCE7] text-[#166534]"
                    }`}
                  >
                    {player.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Card className="border-none bg-[#0F172A] p-6 text-white shadow-lg shadow-[#0F172A]/40">
            <CardHeader className="p-0">
              <p className="text-sm uppercase tracking-[0.3em] text-white/60">
                Pulse brief
              </p>
              <CardTitle className="text-2xl">Event atmosphere memo</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 space-y-4 p-0 text-white/80">
              <div>
                <p className="text-sm text-white/60">Biggest cheer</p>
                <p className="text-xl font-semibold text-white">
                  Emerald United edges a 6-way bidding war for Vaishnavi.
                </p>
              </div>
              <div>
                <p className="text-sm text-white/60">Next cue</p>
                <p className="text-xl font-semibold text-[#FDE68A]">
                  Accelerated round countdown: 02:05
                </p>
              </div>
              <div>
                <p className="text-sm text-white/60">Compliance watch</p>
                <p className="text-xl font-semibold">
                  {alerts} houses need roster updates before matchday.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          {showcase.map((item) => (
            <Card key={item.title} className="border-none bg-white p-6 shadow-lg shadow-[#E2E8F0]">
              <CardHeader className="p-0">
                <CardTitle className="text-2xl">{item.title}</CardTitle>
              </CardHeader>
              <CardContent className="mt-4 p-0 text-[#475467]">
                {item.description}
              </CardContent>
            </Card>
          ))}
        </section>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Index;