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
const SALE_HISTORY_STORAGE_KEY = "auction_sales";
const STAGE_PLAYER_STORAGE_KEY = "auction_stage_player";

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

interface SaleRecord {
  playerId: string;
  houseId: string;
  soldPrice: number;
  timestamp: string;
}

export interface ImportedPlayerInput {
  name: string;
  gender: Gender;
  basePrice: number;
  playsBadminton: boolean;
  playsCricket: boolean;
  playsFootball: boolean;
  selfAbility: string;
  photoUrl?: string;
}

interface AuctionDataContextValue {
  players: Player[];
  houses: House[];
  compliance: ComplianceSnapshot[];
  stagePlayerId: string | null;
  stagePlayer: Player | null;
  setStagePlayer: (playerId: string | null) => void;
  applyImportedPlayers: (rows: ImportedPlayerInput[]) => void;
  sellPlayer: (playerId: string, houseId: string, soldPrice: number) => void;
  undoLastSale: () => boolean;
  canUndoSale: boolean;
  resetAuction: () => void;
}

const AuctionDataContext = createContext<AuctionDataContextValue | null>(null);

export const AuctionDataProvider = ({ children }: { children: ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [houses, setHouses] = useState<House[]>(() => cloneDefaultHouses());
  const [saleHistory, setSaleHistory] = useState<SaleRecord[]>([]);
  const [stagePlayerId, setStagePlayerId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const cachedPlayers = localStorage.getItem(PLAYER_STORAGE_KEY);
      if (cachedPlayers) {
        setPlayers(JSON.parse(cachedPlayers) as Player[]);
      }
    } catch (error) {
      console.warn("Failed to parse cached players", error);
    }
  }, []);

  useEffect(() => {
    try {
      const cachedHouses = localStorage.getItem(HOUSE_STORAGE_KEY);
      if (cachedHouses) {
        setHouses(JSON.parse(cachedHouses) as House[]);
      }
    } catch (error) {
      console.warn("Failed to parse cached houses", error);
    }
  }, []);

  useEffect(() => {
    try {
      const cachedSales = localStorage.getItem(SALE_HISTORY_STORAGE_KEY);
      if (cachedSales) {
        setSaleHistory(JSON.parse(cachedSales) as SaleRecord[]);
      }
    } catch (error) {
      console.warn("Failed to parse cached sales", error);
    }
  }, []);

  useEffect(() => {
    try {
      const cachedStage = localStorage.getItem(STAGE_PLAYER_STORAGE_KEY);
      if (cachedStage) {
        setStagePlayerId(cachedStage);
      }
    } catch (error) {
      console.warn("Failed to parse cached stage player", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem(HOUSE_STORAGE_KEY, JSON.stringify(houses));
  }, [houses]);

  useEffect(() => {
    localStorage.setItem(SALE_HISTORY_STORAGE_KEY, JSON.stringify(saleHistory));
  }, [saleHistory]);

  useEffect(() => {
    if (stagePlayerId) {
      localStorage.setItem(STAGE_PLAYER_STORAGE_KEY, stagePlayerId);
    } else {
      localStorage.removeItem(STAGE_PLAYER_STORAGE_KEY);
    }
  }, [stagePlayerId]);

  useEffect(() => {
    if (!stagePlayerId) return;
    if (!players.some((player) => player.id === stagePlayerId)) {
      setStagePlayerId(null);
    }
  }, [players, stagePlayerId]);

  const stagePlayer = useMemo(
    () => players.find((player) => player.id === stagePlayerId) ?? null,
    [players, stagePlayerId],
  );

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
      selfAbility: row.selfAbility,
      photoUrl: row.photoUrl ?? null,
    }));

    setPlayers(mapped);
    setHouses(cloneDefaultHouses());
    setSaleHistory([]);
    setStagePlayerId(null);
    localStorage.removeItem(SALE_HISTORY_STORAGE_KEY);
    localStorage.removeItem(STAGE_PLAYER_STORAGE_KEY);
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

        return {
          ...house,
          remainingPurse: Math.max(0, house.remainingPurse - soldPrice),
          playerCount: (house.playerCount ?? 0) + 1,
        };
      }),
    );

    setSaleHistory((prevHistory) => [
      ...prevHistory,
      {
        playerId,
        houseId,
        soldPrice,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const undoLastSale = (): boolean => {
    if (saleHistory.length === 0) {
      return false;
    }

    const lastSale = saleHistory[saleHistory.length - 1];

    setPlayers((prevPlayers) =>
      prevPlayers.map((player) =>
        player.id === lastSale.playerId
          ? {
              ...player,
              status: "unsold",
              soldPrice: null,
              houseId: null,
            }
          : player,
      ),
    );

    setHouses((prevHouses) =>
      prevHouses.map((house) =>
        house.id === lastSale.houseId
          ? {
              ...house,
              remainingPurse: Math.min(
                house.totalPurse,
                house.remainingPurse + lastSale.soldPrice,
              ),
              playerCount: Math.max(0, (house.playerCount ?? 0) - 1),
            }
          : house,
      ),
    );

    setSaleHistory((prevHistory) => prevHistory.slice(0, -1));
    return true;
  };

  const resetAuction = () => {
    setPlayers((prevPlayers) =>
      prevPlayers.map((player) => ({
        ...player,
        status: "unsold",
        soldPrice: null,
        houseId: null,
      })),
    );
    setHouses(cloneDefaultHouses());
    setSaleHistory([]);
    setStagePlayerId(null);
    localStorage.removeItem(SALE_HISTORY_STORAGE_KEY);
    localStorage.removeItem(STAGE_PLAYER_STORAGE_KEY);
  };

  return (
    <AuctionDataContext.Provider
      value={{
        players,
        houses,
        compliance,
        stagePlayerId,
        stagePlayer,
        setStagePlayer: setStagePlayerId,
        applyImportedPlayers,
        sellPlayer,
        undoLastSale,
        canUndoSale: saleHistory.length > 0,
        resetAuction,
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