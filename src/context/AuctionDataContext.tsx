import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ComplianceSnapshot,
  Gender,
  House,
  Player,
} from "@/lib/types";
import {
  computeComplianceStats,
  evaluateCompliance,
} from "@/lib/compliance-engine";

const STORAGE_KEY = "auction_players";

const DEFAULT_HOUSES: House[] = [
  {
    id: "crimson",
    name: "Crimson United",
    colorCode: "#EF4444",
    totalPurse: 1_000_000,
    remainingPurse: 900_000,
    penaltyPoints: 0,
  },
  {
    id: "cobalt",
    name: "Cobalt United",
    colorCode: "#3B82F6",
    totalPurse: 1_000_000,
    remainingPurse: 900_000,
    penaltyPoints: 0,
  },
  {
    id: "yellow",
    name: "Yellow Jackets",
    colorCode: "#EAB308",
    totalPurse: 1_000_000,
    remainingPurse: 900_000,
    penaltyPoints: 0,
  },
  {
    id: "emerald",
    name: "Emerald United",
    colorCode: "#22C55E",
    totalPurse: 1_000_000,
    remainingPurse: 900_000,
    penaltyPoints: 0,
  },
];

export interface ImportedPlayerInput {
  name: string;
  gender: Gender;
  basePrice: number;
  playsBadminton: boolean;
  playsCricket: boolean;
  playsFootball: boolean;
}

interface AuctionDataContextValue {
  players: Player[];
  houses: House[];
  compliance: ComplianceSnapshot[];
  applyImportedPlayers: (rows: ImportedPlayerInput[]) => void;
}

const AuctionDataContext = createContext<AuctionDataContextValue | null>(null);

export const AuctionDataProvider = ({ children }: { children: ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);

  useEffect(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (!cached) return;
      const parsed = JSON.parse(cached) as Player[];
      setPlayers(parsed);
    } catch (error) {
      console.warn("Failed to parse cached players", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
  }, [players]);

  const compliance = useMemo(() => {
    const snapshots: ComplianceSnapshot[] = DEFAULT_HOUSES.map((house) => {
      const housePlayers = players.filter((player) => player.houseId === house.id);
      const stats = computeComplianceStats(housePlayers);
      const evaluation = evaluateCompliance(stats);
      return {
        houseId: house.id,
        totalPlayers: stats.totalPlayers,
        womenCount: stats.womenCount,
        menBadmintonCount: stats.menBadmintonCount,
        womenBadmintonCount: stats.womenBadmintonCount,
        footballersCount: stats.footballersCount,
        cricketersCount: stats.cricketersCount,
        isCompliant: evaluation.isCompliant,
        complianceIssues: evaluation.complianceIssues,
        lastUpdated: new Date().toISOString(),
      };
    });
    return snapshots;
  }, [players]);

  const applyImportedPlayers = (rows: ImportedPlayerInput[]) => {
    const mapped: Player[] = rows.map((row, index) => ({
      id: `csv-${index}-${row.name}`,
      name: row.name,
      gender: row.gender,
      basePrice: row.basePrice,
      soldPrice: null,
      houseId: null,
      status: "unsold",
      isCaptain: false,
      playsBadminton: row.playsBadminton,
      playsCricket: row.playsCricket,
      playsFootball: row.playsFootball,
    }));
    setPlayers(mapped);
  };

  return (
    <AuctionDataContext.Provider
      value={{ players, houses: DEFAULT_HOUSES, compliance, applyImportedPlayers }}
    >
      {children}
    </AuctionDataContext.Provider>
  );
};

export const useAuctionData = () => {
  const context = useContext(AuctionDataContext);
  if (!context) {
    throw new Error("useAuctionData must be used within AuctionDataProvider");
  }
  return context;
};
