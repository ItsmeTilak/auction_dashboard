import { Player, House } from "./types";

const BID_THRESHOLDS = [
  { limit: 100000, increment: 10000 },
  { limit: 200000, increment: 20000 },
  { limit: Infinity, increment: 50000 },
];

export const getBidIncrement = (amount: number): number => {
  const tier = BID_THRESHOLDS.find(({ limit }) => amount <= limit);
  return tier ? tier.increment : 50000;
};

export const isValidBidIncrement = (bid: number): boolean => {
  if (bid <= 100000) return bid % 10000 === 0;
  if (bid <= 200000) return bid % 20000 === 0;
  return bid % 50000 === 0;
};

export interface BidValidationResult {
  valid: boolean;
  message?: string;
}

export const validateBid = (
  player: Player,
  house: House,
  bidAmount: number,
): BidValidationResult => {
  if (player.status === "sold") {
    return { valid: false, message: "Player already sold." };
  }

  if (bidAmount < player.basePrice) {
    return {
      valid: false,
      message: `Bid must be at least ${player.basePrice.toLocaleString()}.`,
    };
  }

  if (!isValidBidIncrement(bidAmount)) {
    return {
      valid: false,
      message: `Bid must follow increment rules.`,
    };
  }

  if (house.remainingPurse < bidAmount) {
    return {
      valid: false,
      message: `Insufficient purse for ${house.name}.`,
    };
  }

  return { valid: true };
};
