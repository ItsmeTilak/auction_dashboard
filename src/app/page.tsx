import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Users2, Activity, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const navCards = [
  {
    title: "Audience arena",
    description: "Follow the stage spotlight, purse radar, and sale ticker in real time.",
    href: "/audience",
    color: "#0ea5a7",
  },
  {
    title: "Admin control room",
    description: "Login to run the stage, import CSVs, and monitor compliance live.",
    href: "/admin",
    color: "#f97316",
  },
];

const aboutCards = [
  {
    title: "Purpose-built for ESG",
    description:
      "MBA ESG’s sporting charter celebrates inclusion, fair play, and sustainable franchises.",
    icon: ShieldCheck,
  },
  {
    title: "Multi-sport roster",
    description:
      "Badminton, cricket, and football specialists are drafted into four avant-garde houses.",
    icon: Users2,
  },
  {
    title: "Auction cadence",
    description:
      "Captains locked in early, accelerated rounds midstream, and instant compliance checks.",
    icon: Activity,
  },
];

const updates = [
  {
    headline: "Captains welcomed to the arena",
    detail: "Jackson Bowie, Sagar Binu, Deepsikha Deb, and Giselle Aranha take the helm.",
    time: "08:30 IST",
  },
  {
    headline: "Import window opens",
    detail: "Final CSV submissions accepted until 09:45 ahead of the accelerated round.",
    time: "09:45 IST",
  },
  {
    headline: "Audience board goes live",
    detail: "Spotlight stream, sale feed, and compliance badges refresh every second.",
    time: "10:15 IST",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#fef7ee] text-[#0f172a]">
      <main className="mx-auto max-w-6xl px-4 py-12 space-y-12">
        <section className="relative overflow-hidden rounded-[32px] bg-white p-8 shadow-[0_30px_60px_rgba(15,23,42,0.12)]">
          <Badge className="rounded-full bg-[#0f172a] text-white">MBA ESG Super League</Badge>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">
                Auction nerve center for the MBA ESG Super League 2025
              </h1>
              <p className="mt-4 text-lg text-[#475467]">
                A colorful command story that blends live storytelling, ESG commitments, and
                high-velocity bidding into one cohesive experience.
              </p>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {navCards.map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    className="rounded-3xl border border-[#e2e8f0] p-5 transition hover:-translate-y-1 hover:shadow-xl"
                    style={{ backgroundColor: `${card.color}10` }}
                  >
                    <p className="text-sm uppercase tracking-[0.3em] text-[#94a3b8]">
                      {card.title}
                    </p>
                    <p className="mt-2 text-base font-medium text-[#0f172a]">
                      {card.description}
                    </p>
                    <span className="mt-3 inline-flex items-center text-sm font-semibold text-[#0f172a]">
                      Enter
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-[28px] bg-[#0f172a] p-6 text-white shadow-[0_30px_60px_rgba(15,23,42,0.45)]">
              <div className="rounded-2xl bg-white/5 p-4">
                <Image
                  src="/esg-super-league-logo.svg"
                  alt="ESG Super League"
                  width={220}
                  height={120}
                  className="h-28 w-auto"
                  priority
                />
              </div>
              <div className="mt-6 grid gap-4">
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-white/70">Athletes cleared</p>
                  <p className="text-3xl font-semibold">48</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-white/70">Franchise houses</p>
                  <p className="text-3xl font-semibold">4</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-white/70">Total purse</p>
                  <p className="text-3xl font-semibold">₹60,00,000</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <p className="text-xs uppercase tracking-[0.35em] text-[#94a3b8]">
            About the experience
          </p>
          <h2 className="mt-2 text-3xl font-semibold">Color, compliance, and crowd energy</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {aboutCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-3xl border border-[#e2e8f0] bg-white p-6 shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fef3c7] text-[#92400e]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-4 text-lg font-semibold">{card.title}</p>
                  <p className="mt-2 text-sm text-[#475467]">{card.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section>
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-[0.35em] text-[#94a3b8]">
              Live bulletin
            </p>
            <h2 className="text-3xl font-semibold">Today’s milestones & updates</h2>
          </div>
          <div className="mt-6 space-y-4">
            {updates.map((update) => (
              <div
                key={update.headline}
                className="rounded-[28px] border border-[#e2e8f0] bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-[#0f172a] px-3 py-1 text-xs font-semibold text-white">
                    {update.time}
                  </span>
                  <p className="text-base font-semibold text-[#0f172a]">{update.headline}</p>
                </div>
                <p className="mt-2 text-sm text-[#475467]">{update.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}