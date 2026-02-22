import { ComplianceSnapshot, Player } from "./types";

export interface ComplianceStats {
  totalPlayers: number;
  womenCount: number;
  menBadmintonCount: number;
  womenBadmintonCount: number;
  footballersCount: number;
  cricketersCount: number;
}

const getGenderKey = (gender: Player["gender"]): string => {
  if (typeof gender === "string") {
    return gender.toLowerCase();
  }
  return gender;
};

export const computeComplianceStats = (players: Player[]): ComplianceStats => {
  const totals: ComplianceStats = {
    totalPlayers: players.length,
    womenCount: players.filter(
      (player) => getGenderKey(player.gender) === "female",
    ).length,
    menBadmintonCount: players.filter(
      (player) =>
        getGenderKey(player.gender) === "male" && Boolean(player.playsBadminton),
    ).length,
    womenBadmintonCount: players.filter(
      (player) =>
        getGenderKey(player.gender) === "female" && Boolean(player.playsBadminton),
    ).length,
    footballersCount: players.filter((player) => Boolean(player.playsFootball)).length,
    cricketersCount: players.filter((player) => Boolean(player.playsCricket)).length,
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