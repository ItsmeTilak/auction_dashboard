import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Player } from "@/lib/types";
import { Sparkles } from "lucide-react";

interface StagePlayerDisplayProps {
  player: Player | null;
  houseName?: string;
}

const FALLBACK_PHOTO =
  "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80";

export const StagePlayerDisplay = ({
  player,
  houseName,
}: StagePlayerDisplayProps) => {
  const sports = player
    ? [
        player.playsBadminton && { label: "Badminton", color: "bg-sky-100 text-sky-800" },
        player.playsCricket && { label: "Cricket", color: "bg-emerald-100 text-emerald-800" },
        player.playsFootball && { label: "Football", color: "bg-amber-100 text-amber-800" },
      ].filter(Boolean)
    : [];

  return (
    <Card className="border-none bg-white/95 p-6 shadow-2xl shadow-[#93C5FD]">
      <CardHeader className="flex flex-row items-center gap-3 p-0">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DBEAFE] text-[#1D4ED8]">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-[#94A3B8]">
            Player on the stage
          </p>
          <CardTitle className="text-3xl text-[#0F172A]">Spotlight stream</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="mt-6 grid gap-6 md:grid-cols-[1.1fr_0.9fr] p-0">
        {player ? (
          <>
            <div className="space-y-4">
              <div>
                <p className="text-2xl font-semibold text-[#0F172A]">{player.name}</p>
                <p className="text-sm text-[#64748B]">
                  {houseName ? `Currently with ${houseName}` : "Awaiting bid"}
                </p>
              </div>
              <div className="rounded-3xl bg-[#F8FAFC] p-4 text-[#0F172A]">
                <p className="text-sm text-[#94A3B8]">Self ability</p>
                <p className="text-lg font-medium">
                  {player.selfAbility ?? "Highlight not provided."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {sports.length > 0 ? (
                  sports.map((sport) => (
                    <Badge
                      key={sport?.label}
                      className={`rounded-full px-4 py-2 text-sm ${sport?.color ?? ""}`}
                    >
                      {sport?.label}
                    </Badge>
                  ))
                ) : (
                  <Badge className="rounded-full bg-gray-100 text-gray-600">
                    Awaiting sport tags
                  </Badge>
                )}
              </div>
              <p className="text-sm text-[#475467]">
                Base ₹{player.basePrice.toLocaleString()} • Status:{" "}
                <span className="font-semibold">{player.status}</span>
              </p>
            </div>
            <div className="overflow-hidden rounded-[28px] border-2 border-[#BFDBFE] bg-[#DBEAFE]">
              <img
                src={player.photoUrl ?? FALLBACK_PHOTO}
                alt={player.name}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          </>
        ) : (
          <div className="md:col-span-2 rounded-3xl border-2 border-dashed border-[#BFDBFE] p-6 text-center text-[#475467]">
            <p className="text-lg font-semibold text-[#0F172A]">Waiting for the next reveal</p>
            <p className="text-sm">Stage is clear. Admin cockpit can select a player anytime.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};