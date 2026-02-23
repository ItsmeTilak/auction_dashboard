import { Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { House } from "@/lib/types";

interface HousePurseOverviewProps {
  houses: House[];
}

const getAccent = (color?: string) => color || "#38bdf8";

export const HousePurseOverview = ({ houses }: HousePurseOverviewProps) => {
  return (
    <Card className="rounded-[28px] border border-white/10 bg-white/5 text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Wallet className="h-5 w-5 text-amber-300" />
          House purse tracker
        </CardTitle>
        <p className="text-sm text-white/60">
          Each house begins with ₹10,00,000 — track the burn rate in real time.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {houses.map((house) => {
          const spent = house.totalPurse - house.remainingPurse;
          const percent = house.totalPurse
            ? Math.round((spent / house.totalPurse) * 100)
            : 0;
          const accent = getAccent(house.colorCode);

          return (
            <div
              key={house.id}
              className="rounded-2xl border border-white/10 bg-[#050c1d] p-4"
            >
              <div className="flex items-center justify-between">
                <p className="font-semibold">{house.name}</p>
                <span className="text-sm text-white/70">
                  ₹{(house.remainingPurse / 1000).toFixed(0)}K left
                </span>
              </div>
              <p className="text-xs uppercase tracking-[0.35em] text-white/40">
                Total purse ₹10,00,000
              </p>
              <p className="mt-1 text-sm text-white/60">
                Spent ₹{(spent / 1000).toFixed(0)}K
              </p>
              <div className="mt-3 h-2 rounded-full bg-white/10">
                <span
                  className="block h-full rounded-full transition-all"
                  style={{ width: `${percent}%`, backgroundColor: accent }}
                />
              </div>
              <p className="mt-2 text-xs uppercase tracking-[0.3em] text-white/50">
                {percent}% purse used
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};