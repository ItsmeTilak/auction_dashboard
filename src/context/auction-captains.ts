import { Player, PlayerStatus, House } from "@/lib/types";
import { CAPTAIN_ASSIGNMENTS } from "@/lib/captains";
import { getDefaultHouses } from "./auction-config";

export interface CaptainImpact {
  spend: number;
  count: number;
}

interface CaptainLockResult {
  updatedPlayers: Player[];
  adjustments: Record<string, CaptainImpact>;
}

const CAPTAIN_PRICE = 100000;

const createImpact = (): CaptainImpact => ({ spend: 0, count: 0 });

export const lockCaptains = (players: Player[]): CaptainLockResult => {
  const adjustments: Record<string, CaptainImpact> = {};

  const updatedPlayers = players.map((player) => {
    const normalized = player.name.trim().toLowerCase();
    const assignment = CAPTAIN_ASSIGNMENTS[normalized];

    if (!assignment) {
      return { ...player, isCaptain: player.isCaptain ?? false };
    }

    const lockedPlayer: Player = {
      ...player,
      isCaptain: true,
      status: "sold" as PlayerStatus,
      soldPrice: CAPTAIN_PRICE,
      houseId: assignment.houseId,
    };

    const current = adjustments[assignment.houseId] ?? createImpact();
    adjustments[assignment.houseId] = {
      spend: current.spend + CAPTAIN_PRICE,
      count: current.count + 1,
    };

    return lockedPlayer;
  });

  return { updatedPlayers, adjustments };
};

export const buildHouseState = (
  impact: Record<string, CaptainImpact>,
  baseHouses: House[] = getDefaultHouses(),
): House[] =>
  baseHouses.map((house) => {
    const data = impact[house.id];
    if (!data) {
      return {
        ...house,
        remainingPurse: house.totalPurse,
        playerCount: 0,
      };
    }

    return {
      ...house,
      remainingPurse: Math.max(0, house.totalPurse - data.spend),
      playerCount: data.count,
    };
  });