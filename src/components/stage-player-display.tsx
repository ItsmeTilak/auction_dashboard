import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Player, House } from "@/lib/types";
import { Sparkles } from "lucide-react";

interface StagePlayerDisplayProps {
  player: Player | null;
  house?: House;
}

const FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80";

export const StagePlayerDisplay = ({
  player,
  house,
}: StagePlayerDisplayProps) => {
  const sports = player
    ? [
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
      ].filter(Boolean)
    : [];

  return (
    <Card className="border-none bg-white/95 p-6 shadow-2xl shadow-blue-200/70">
      <CardHeader className="flex flex-row items-center gap-3 p-0">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
          <Sparkles className="h-6 w-6" />
        </div>
        <div className="flex grow items-center gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
              Player on the stage
            </p>
            <CardTitle className="text-3xl text-slate-900">
              Spotlight stream
            </CardTitle>
          </div>
          {house?.logoUrl && (
            <div className="hidden h-14 w-14 items-center justify-center rounded-2xl border border-slate-100 bg-white p-2 shadow-inner sm:flex">
              <img
                src={house.logoUrl}
                alt={house.name}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="mt-6 grid gap-6 p-0 lg:grid-cols-[1.1fr_0.9fr]">
        {player ? (
          <>
            <div className="space-y-5">
              <div>
                <p className="text-2xl font-semibold text-slate-900">
                  {player.name}
                </p>
                <p className="text-sm text-slate-500">
                  {house ? `Currently with ${house.name}` : "Awaiting bid"}
                </p>
              </div>

              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-400">
                  Self ability
                </p>
                <p className="mt-2 text-lg font-medium text-slate-900">
                  {player.selfAbility ?? "Highlight not provided."}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {sports.length > 0 ? (
                  sports.map(
                    (sport) =>
                      sport && (
                        <Badge
                          key={sport.label}
                          className={`rounded-full px-4 py-2 text-sm font-medium ${sport.color}`}
                        >
                          {sport.label}
                        </Badge>
                      ),
                  )
                ) : (
                  <Badge className="rounded-full bg-slate-100 text-slate-600">
                    Awaiting sport tags
                  </Badge>
                )}
              </div>

              <div className="rounded-3xl border border-slate-100 p-4 text-sm text-slate-600">
                Base ₹{player.basePrice.toLocaleString()}
                {player.soldPrice && (
                  <>
                    {" "}
                    · Sold ₹{player.soldPrice.toLocaleString()}
                  </>
                )}
                <span className="ml-2 inline-flex items-center rounded-full bg-slate-900/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
                  {player.status}
                </span>
              </div>
            </div>

            <div className="flex w-full items-center justify-center">
              <div className="w-full max-w-sm rounded-[32px] border-4 border-white bg-gradient-to-b from-indigo-100 via-indigo-50 to-indigo-100 p-4 shadow-xl">
                <div className="aspect-[3/4] overflow-hidden rounded-[22px] border border-indigo-100 bg-white">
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
          <div className="lg:col-span-2 rounded-3xl border-2 border-dashed border-blue-200/80 p-8 text-center">
            <p className="text-2xl font-semibold text-slate-900">
              Waiting for the next reveal
            </p>
            <p className="mt-3 text-base text-slate-500">
              Stage is clear. Use the admin cockpit to beam a player to the arena whenever
              you&apos;re ready.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};