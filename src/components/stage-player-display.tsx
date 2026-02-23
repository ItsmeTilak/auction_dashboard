import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Player, House } from "@/lib/types";
import { Sparkles } from "lucide-react";

const FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80";

type SportPill = { label: string; color: string };

const formatStatus = (status: Player["status"]) =>
  status.charAt(0).toUpperCase() + status.slice(1);

interface StagePlayerDisplayProps {
  player: Player | null;
  house?: House;
}

export const StagePlayerDisplay = ({ player, house }: StagePlayerDisplayProps) => {
  const sports: SportPill[] = player
    ? ([
        player.playsBadminton && {
          label: "Badminton",
          color: "bg-sky-100 text-sky-900",
        },
        player.playsCricket && {
          label: "Cricket",
          color: "bg-emerald-100 text-emerald-900",
        },
        player.playsFootball && {
          label: "Football",
          color: "bg-amber-100 text-amber-900",
        },
      ].filter(Boolean) as SportPill[])
    : [];

  return (
    <Card className="rounded-[30px] border-none bg-white/95 p-5 shadow-[0_30px_50px_rgba(15,23,42,0.18)]">
      <CardHeader className="flex flex-col gap-4 p-0 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <Sparkles className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">
              Player on the stage
            </p>
            <CardTitle className="text-3xl font-semibold text-slate-900">
              Spotlight stream
            </CardTitle>
          </div>
        </div>
        {house?.logoUrl && (
          <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-2 shadow-sm">
            <div className="h-10 w-10 overflow-hidden rounded-xl bg-white">
              <img
                src={house.logoUrl}
                alt={house.name}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            </div>
            <div>
              <p className="text-[0.65rem] uppercase tracking-[0.35em] text-slate-400">
                House
              </p>
              <p className="text-base font-semibold text-slate-900">{house.name}</p>
            </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-stretch">
        {player ? (
          <>
            <div className="flex-1 space-y-5 text-slate-800">
              <div>
                <p className="text-3xl font-semibold">{player.name}</p>
                <p className="text-base text-slate-500">
                  {house ? `Currently with ${house.name}` : "Awaiting bid"}
                </p>
              </div>

              <div className="rounded-3xl border border-slate-100/80 bg-slate-50/60 p-5">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
                  Self ability
                </p>
                <p className="mt-3 text-lg font-medium">
                  {player.selfAbility ?? "Highlight not provided."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {sports.length > 0 ? (
                  sports.map((pill) => (
                    <Badge
                      key={pill.label}
                      className={`rounded-full px-4 py-2 text-sm font-medium ${pill.color}`}
                    >
                      {pill.label}
                    </Badge>
                  ))
                ) : (
                  <Badge className="rounded-full bg-slate-100 text-slate-600">
                    Awaiting sport tags
                  </Badge>
                )}
              </div>

              <div className="rounded-2xl border border-slate-100 p-4 text-sm text-slate-600">
                Base ₹{player.basePrice.toLocaleString()}
                {player.soldPrice && (
                  <> · Sold ₹{player.soldPrice.toLocaleString()}</>
                )}
                <span className="ml-3 inline-flex items-center rounded-full bg-slate-900/5 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                  {formatStatus(player.status)}
                </span>
              </div>
            </div>

            <div className="flex w-full justify-end lg:w-[360px]">
              <div className="w-full rounded-[26px] border border-indigo-100 bg-gradient-to-b from-indigo-100 via-white to-indigo-100 p-4 shadow-xl">
                <div className="h-[320px] overflow-hidden rounded-[22px] border border-indigo-100 bg-white">
                  <img
                    src={player.photoUrl ?? FALLBACK_PHOTO}
                    alt={player.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full rounded-2xl border-2 border-dashed border-blue-200/80 p-10 text-center">
            <p className="text-3xl font-semibold text-slate-900">
              Waiting for the next reveal
            </p>
            <p className="mt-3 text-lg text-slate-500">
              Stage is clear. Use the admin cockpit to beam a player to the arena whenever
              you&apos;re ready.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};