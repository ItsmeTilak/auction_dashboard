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
    <Card className="rounded-[32px] border-none bg-white/95 p-8 shadow-2xl shadow-blue-200/60">
      <CardHeader className="flex flex-col gap-4 p-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <Sparkles className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
              Player on the stage
            </p>
            <CardTitle className="text-4xl font-semibold text-slate-900">
              Spotlight stream
            </CardTitle>
          </div>
        </div>
        {house?.logoUrl && (
          <div className="h-16 w-16 rounded-2xl border border-slate-100 bg-white p-3 shadow-inner">
            <img
              src={house.logoUrl}
              alt={house.name}
              className="h-full w-full object-contain"
              loading="lazy"
            />
          </div>
        )}
      </CardHeader>
      <CardContent className="mt-8 grid gap-10 xl:grid-cols-[1.3fr_0.9fr]">
        {player ? (
          <>
            <div className="space-y-6 text-slate-800">
              <div>
                <p className="text-3xl font-semibold">{player.name}</p>
                <p className="text-base text-slate-500">
                  {house ? `Currently with ${house.name}` : "Awaiting bid"}
                </p>
              </div>

              <div className="rounded-3xl border border-slate-100/80 bg-slate-50/60 p-5">
                <p className="text-xs uppercase tracking-[0.4em] text-slate-400">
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

              <div className="rounded-3xl border border-slate-100 p-5 text-sm text-slate-600">
                Base ₹{player.basePrice.toLocaleString()}
                {player.soldPrice && (
                  <> · Sold ₹{player.soldPrice.toLocaleString()}</>
                )}
                <span className="ml-3 inline-flex items-center rounded-full bg-slate-900/5 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                  {formatStatus(player.status)}
                </span>
              </div>
            </div>

            <div className="flex w-full justify-center">
              <div className="w-full max-w-md rounded-[36px] border-4 border-white bg-gradient-to-b from-indigo-100 via-indigo-50 to-indigo-100 p-5 shadow-xl">
                <div className="aspect-[3/4] overflow-hidden rounded-[26px] border border-indigo-100 bg-white">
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
          <div className="rounded-3xl border-2 border-dashed border-blue-200/80 p-10 text-center xl:col-span-2">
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