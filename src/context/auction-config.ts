import { House } from "@/lib/types";
import { HOUSE_LOGOS } from "@/lib/house-assets";

export const CHANNEL_NAME = "auction-sync";
export const HOUSE_PURSE_TOTAL = 1000000;

export const STORAGE_KEYS = {
  players: "auction.players",
  houses: "auction.houses",
  sales: "auction.sales",
  stagePlayer: "auction.stage-player",
};

const BASE_HOUSES: House[] = [
  {
    id: "emerald",
    name: "Emerald United",
    colorCode: "#0ea5a7",
    totalPurse: HOUSE_PURSE_TOTAL,
    remainingPurse: HOUSE_PURSE_TOTAL,
    penaltyPoints: 0,
    playerCount: 0,
    complianceStatus: "compliant",
    logoUrl: HOUSE_LOGOS.emerald,
  },
  {
    id: "cobalt",
    name: "Cobalt United",
    colorCode: "#2563eb",
    totalPurse: HOUSE_PURSE_TOTAL,
    remainingPurse: HOUSE_PURSE_TOTAL,
    penaltyPoints: 0,
    playerCount: 0,
    complianceStatus: "compliant",
    logoUrl: HOUSE_LOGOS.cobalt,
  },
  {
    id: "crimson",
    name: "Crimson United",
    colorCode: "#dc2626",
    totalPurse: HOUSE_PURSE_TOTAL,
    remainingPurse: HOUSE_PURSE_TOTAL,
    penaltyPoints: 0,
    playerCount: 0,
    complianceStatus: "compliant",
    logoUrl: HOUSE_LOGOS.crimson,
  },
  {
    id: "yellow",
    name: "Yellow Jackets",
    colorCode: "#facc15",
    totalPurse: HOUSE_PURSE_TOTAL,
    remainingPurse: HOUSE_PURSE_TOTAL,
    penaltyPoints: 0,
    playerCount: 0,
    complianceStatus: "compliant",
    logoUrl: HOUSE_LOGOS.yellow,
  },
];

export const getDefaultHouses = (): House[] =>
  BASE_HOUSES.map((house) => ({
    ...house,
    remainingPurse: HOUSE_PURSE_TOTAL,
    playerCount: house.playerCount ?? 0,
    penaltyPoints: house.penaltyPoints ?? 0,
  }));