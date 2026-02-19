import { ComplianceSnapshot, Player } from "./types";

export interface ComplianceStats {
  totalPlayers: number;
  womenCount: number;
  menBadmintonCount: number;
  womenBadmintonCount: number;
  footballersCount: number;
  cricketersCount: number;
}

export const computeComplianceStats = (players: Player[]): ComplianceStats => {
  const totals: ComplianceStats = {
    totalPlayers: players.length,
    womenCount: players.filter((p) => p.gender === "female").length,
    menBadmintonCount: players.filter(
      (p) => p.gender === "male" && p.playsBadminton,
    ).length,
    womenBadmintonCount: players.filter(
      (p) => p.gender === "female" && p.playsBadminton,
    ).length,
    footballersCount: players.filter((p) => p.playsFootball).length,
    cricketersCount: players.filter((p) => p.playsCricket).length,
  };

  return totals;
};

export const evaluateCompliance = (
  stats: ComplianceStats,
): Pick<ComplianceSnapshot, "isCompliant" | "complianceIssues"> => {
  const issues: string[] = [];

  if (stats.totalPlayers < 11) issues.push("Need minimum 11 players");
  if (stats.womenBadmintonCount < 5)
    issues.push("Need 5 women badminton players");
  if (stats.menBadmintonCount < 5)
    issues.push("Need 5 men badminton players");
  if (stats.footballersCount < 7) issues.push("Need 7 footballers");
  if (stats.cricketersCount < 8) issues.push("Need 8 cricketers");

  return {
    isCompliant: issues.length === 0,
    complianceIssues: issues,
  };
};
