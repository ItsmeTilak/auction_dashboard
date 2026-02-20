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

const PLAYER_STORAGE_KEY = "auction_players";
const HOUSE_STORAGE_KEY = "auction_houses";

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

const cloneDefaultHouses = (): House[] =>
  DEFAULT_HOUSES.map((house) => ({ ...house }));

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
  sellPlayer: (playerId: string, houseId: string, soldPrice: number) => void;
}

const AuctionDataContext = createContext<AuctionDataContextValue | null>(null);

export const AuctionDataProvider = ({ children }: { children: ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [houses, setHouses] = useState<House[]>(() => cloneDefaultHouses());

  useEffect(() => {
    try {
      const cachedPlayers = localStorage.getItem(PLAYER_STORAGE_KEY);
      if (cachedPlayers) {
        const parsedPlayers = JSON.parse(cachedPlayers) as Player[];
        setPlayers(parsedPlayers);
      }
    } catch (error) {
      console.warn("Failed to parse cached players", error);
    }
  }, []);

  useEffect(() => {
    try {
      const cachedHouses = localStorage.getItem(HOUSE_STORAGE_KEY);
      if (cachedHouses) {
        const parsedHouses = JSON.parse(cachedHouses) as House[];
        setHouses(parsedHouses);
      }
    } catch (error) {
      console.warn("Failed to parse cached houses", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem(HOUSE_STORAGE_KEY, JSON.stringify(houses));
  }, [houses]);

  const compliance = useMemo(() => {
    return houses.map((house) => {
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
  }, [houses, players]);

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
    setHouses(cloneDefaultHouses());
  };

  const sellPlayer = (playerId: string, houseId: string, soldPrice: number) => {
    setPlayers((prevPlayers) =>
      prevPlayers.map((player) =>
        player.id === playerId
          ? {
              ...player,
              status: "sold",
              soldPrice,
              houseId,
            }
          : player,
      ),
    );

    setHouses((prevHouses) =>
      prevHouses.map((house) => {
        if (house.id !== houseId) return house;

        const updatedRemaining = Math.max(0, house.remainingPurse - soldPrice);
        return {
          ...house,
          remainingPurse: updatedRemaining,
          playerCount: (house.playerCount ?? 0) + 1,
        };
      }),
    );
  };

  return (
    <AuctionDataContext.Provider
      value={{
        players,
        houses,
        compliance,
        applyImportedPlayers,
        sellPlayer,
      }}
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