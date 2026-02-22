export type Gender = "male" | "female";
export type PlayerStatus = "unsold" | "sold" | "accelerated" | "captain";
export type Sport = "badminton" | "cricket" | "football";
export type RoundType = "normal" | "accelerated" | "undo";

export interface Player {
  id: string;
  name: string;
  gender: Gender;
  basePrice: number;
  soldPrice?: number | null;
  houseId?: string | null;
  status: PlayerStatus;
  isCaptain?: boolean;
  playsBadminton: boolean;
  playsCricket: boolean;
  playsFootball: boolean;
  selfAbility?: string | null;
  photoUrl?: string | null;
}

export interface House {
  id: string;
  name: string;
  colorCode: string;
  totalPurse: number;
  remainingPurse: number;
  captainPlayerId?: string | null;
  penaltyPoints: number;
  playerCount?: number;
  complianceStatus?: "compliant" | "warning" | "critical";
  logoUrl?: string;
}

export interface PlayerStage {
  playerId: string;
  startedAt: string;
}

export interface AuctionTransaction {
  id: string;
  playerId: string;
  houseId: string;
  price: number;
  roundType: RoundType;
  adminId: string;
  timestamp: string;
}

export interface ComplianceSnapshot {
  houseId: string;
  totalPlayers: number;
  womenCount: number;
  menBadmintonCount: number;
  womenBadmintonCount: number;
  footballersCount: number;
  cricketersCount: number;
  isCompliant: boolean;
  complianceIssues: string[];
  lastUpdated: string;
}

export interface HouseSummary extends House {
  spent: number;
  playerCount: number;
}

export const HOUSE_DETAILS: Record<string, { name: string; color: string }>[] = [];