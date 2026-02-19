import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Shield,
  Users,
  Zap,
} from "lucide-react";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { mockHouses, mockPlayers } from "@/data/mock-data";

const Index = () => {
  const totalSpend = mockHouses.reduce(
    (sum, house) => sum + (house.totalPurse - house.remainingPurse),
    0,
  );
  const complianceRate = Math.round(
    (mockHouses.filter((house) => house.complianceStatus === "compliant")
      .length /
      mockHouses.length) *
      100,
  );
  const upcomingPlayers = mockPlayers
    .filter((player) => player.status !== "sold")
    .slice(0, 4);
  const activeHouses = mockHouses.slice(0, 3);

  const dashboards = [
    {
      title: "Admin Control Room",
      description:
        "Bid orchestration, purse visibility, undo workflows, and auction notes.",
      href: "/admin",
      accent: "bg-[#F97316]",
      icon: <Zap className="h-5 w-5 text-white" />,
    },
    {
      title: "Audience Broadcast",
      description:
        "High-energy visuals with live purse bars, sold ticker, and spotlighted players.",
      href: "/live",
      accent: "bg-[#0EA5A7]",
      icon: <Users className="h-5 w-5 text-white" />,
    },
    {
      title: "Compliance Console",
      description:
        "Traffic-light health cards, penalties, and automatic rule validation.",
      href: "/admin/compliance",
      accent: "bg-[#8B5CF6]",
      icon: <Shield className="h-5 w-5 text-white" />,
    },
    {
      title: "Player Import Lab",
      description:
        "Template downloads, drag-and-drop CSV validation, and clean diff previews.",
      href: "/admin/import",
      accent: "bg-[#FF6B6B]",
      icon: <Activity className="h-5 w-5 text-white" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FEF7EE] text-[#1D1C1A]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="grid gap-10 rounded-[32px] bg-white/80 p-8 shadow-xl backdrop-blur lg:grid-cols-[1.1fr_0.9fr]"
        >
          <div className="space-y-6">
            <Badge className="rounded-full bg-[#FFF1C0] px-4 py-1 text-[#B45309]">
              Auction Operating System
            </Badge>
            <h1 className="text-4xl font-bold leading-tight text-[#0F172A] md:text-5xl">
              Run the MBA ESG house auction with clarity, color, and confidence.
            </h1>
            <p className="text-lg text-[#4B5563]">
              Modular dashboards keep admins focused, the crowd energized, and
              compliance effortless—powered by realtime data and crafted motion.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="rounded-full bg-[#F97316] px-6 text-white hover:bg-[#ea6b12]"
              >
                <Link to="/admin">Launch Admin Suite</Link>
              </Button>
              <Button
                asChild
                variant="secondary"
                size="lg"
                className="rounded-full border-[#0EA5A7] bg-white px-6 text-[#0EA5A7] hover:bg-[#E0F7F4]"
              >
                <Link to="/live">Preview Audience Board</Link>
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="border-none bg-[#FFF5EB]">
                <CardHeader className="pb-2">
                  <p className="text-sm text-[#B45309]">Spend so far</p>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">
                    ₹{(totalSpend / 1000).toFixed(0)}K
                  </p>
                </CardContent>
              </Card>
              <Card className="border-none bg-[#F0FDFA]">
                <CardHeader className="pb-2">
                  <p className="text-sm text-[#0F766E]">Compliance health</p>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">{complianceRate}%</p>
                </CardContent>
              </Card>
              <Card className="border-none bg-[#EEF2FF]">
                <CardHeader className="pb-2">
                  <p className="text-sm text-[#4338CA]">Active houses</p>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold">{mockHouses.length}</p>
                </CardContent>
              </Card>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80"
              alt="Auction atmosphere"
              className="h-full w-full rounded-[28px] object-cover shadow-lg"
              loading="lazy"
            />
            <div className="absolute -bottom-6 left-6 rounded-2xl bg-white/90 p-4 shadow-lg">
              <p className="text-sm text-[#4B5563]">Live ticker</p>
              <p className="text-lg font-semibold text-[#0F172A]">
                Zenitz Rhinos win Raj Patel @ ₹1.5L
              </p>
            </div>
          </div>
        </motion.section>

        <section className="mt-12 grid gap-6 md:grid-cols-3">
          {activeHouses.map((house) => {
            const spent = house.totalPurse - house.remainingPurse;
            const spendPercent = Math.round((spent / house.totalPurse) * 100);
            return (
              <Card
                key={house.id}
                className="border-none bg-white/80 p-5 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-500">House</p>
                    <h3 className="text-xl font-semibold text-slate-900">
                      {house.name}
                    </h3>
                  </div>
                  <Badge style={{ backgroundColor: house.colorCode }}>
                    {house.complianceStatus}
                  </Badge>
                </div>
                <div className="mt-4 space-y-2">
                  <div className="flex justify-between text-sm text-slate-500">
                    <span>Remaining</span>
                    <span>
                      ₹{(house.remainingPurse / 1000).toFixed(0)}K /{" "}
                      {spendPercent}% used
                    </span>
                  </div>
                  <Progress value={spendPercent} className="h-2 rounded-full" />
                </div>
              </Card>
            );
          })}
        </section>

        <section className="mt-16 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm uppercase tracking-widest text-slate-500">
                Dashboards
              </p>
              <h2 className="text-3xl font-semibold text-[#0F172A]">
                Purpose-built workspaces
              </h2>
            </div>
            <p className="max-w-xl text-base text-slate-600">
              Every screen shares color logic, rounded geometry, and responsive
              layouts to keep things crisp on stage, in control rooms, or on a
              mobile phone.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {dashboards.map((dashboard) => (
              <Card
                key={dashboard.title}
                className="flex flex-col justify-between border-none bg-white/80 p-6 shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${dashboard.accent}`}
                  >
                    {dashboard.icon}
                  </div>
                  <CardTitle className="text-2xl text-[#0F172A]">
                    {dashboard.title}
                  </CardTitle>
                </div>
                <CardContent className="px-0 pt-4 text-slate-600">
                  {dashboard.description}
                </CardContent>
                <div className="pt-4">
                  <Button
                    asChild
                    variant="ghost"
                    className="group gap-2 rounded-full text-[#0F172A] hover:bg-[#FFF1C0]"
                  >
                    <Link to={dashboard.href}>
                      Explore
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-16 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border-none bg-white/90 p-6 shadow-lg">
            <CardHeader className="p-0">
              <Badge className="mb-2 w-fit rounded-full bg-[#E0E7FF] text-[#4338CA]">
                Upcoming players
              </Badge>
              <CardTitle className="text-2xl text-[#0F172A]">
                Spotlight queue
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              {upcomingPlayers.map((player) => (
                <div
                  key={player.id}
                  className="flex flex-wrap items-center justify-between rounded-2xl bg-[#F9FAFB] p-4"
                >
                  <div>
                    <p className="text-lg font-semibold text-[#0F172A]">
                      {player.name}
                    </p>
                    <p className="text-sm text-slate-500">
                      Base ₹{player.basePrice.toLocaleString()} ·{" "}
                      {player.playsBadminton ? "Badminton" : "Cricket"} specialist
                    </p>
                  </div>
                  <Badge
                    className={`rounded-full ${
                      player.status === "accelerated"
                        ? "bg-[#FFE4E6] text-[#DB2777]"
                        : "bg-[#DCFCE7] text-[#15803D]"
                    }`}
                  >
                    {player.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-none bg-[#0F172A] p-6 text-white shadow-lg">
            <CardHeader className="p-0">
              <p className="text-sm uppercase tracking-wider text-white/70">
                Pulse
              </p>
              <CardTitle className="text-2xl">Atmosphere brief</CardTitle>
            </CardHeader>
            <CardContent className="mt-6 space-y-4 p-0">
              <div>
                <p className="text-sm text-white/70">Top cheer</p>
                <p className="text-xl font-semibold">
                  {mockHouses[0].name} closing a captain slot.
                </p>
              </div>
              <div>
                <p className="text-sm text-white/70">Next sound cue</p>
                <p className="text-xl font-semibold">
                  Accelerated round in 02:15
                </p>
              </div>
              <div>
                <p className="text-sm text-white/70">Compliance watch</p>
                <p className="text-xl font-semibold text-[#FDE68A]">
                  {mockHouses.filter(
                    (house) => house.complianceStatus !== "compliant",
                  ).length}{" "}
                  houses flagged
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Index;