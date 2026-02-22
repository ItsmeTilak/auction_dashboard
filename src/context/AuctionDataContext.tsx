"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { RealtimeChannel } from "@supabase/supabase-js";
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
import { CAPTAIN_ASSIGNMENTS } from "@/lib/captains";
import { HOUSE_LOGOS } from "@/lib/house-assets";
import { createAuctionChannel } from "@/lib/supabase/realtime";
import { supabase } from "@/lib/supabase/client";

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
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
    playerCount: 0,
    logoUrl: HOUSE_LOGOS.crimson,
  },
  {
    id: "cobalt",
    name: "Cobalt United",
    colorCode: "#3B82F6",
    totalPurse: 1_000_000,
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
    playerCount: 0,
    logoUrl: HOUSE_LOGOS.cobalt,
  },
  {
    id: "yellow",
    name: "Yellow Jackets",
    colorCode: "#EAB308",
    totalPurse: 1_000_000,
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
    playerCount: 0,
    logoUrl: HOUSE_LOGOS.yellow,
  },
  {
    id: "emerald",
    name: "Emerald United",
    colorCode: "#22C55E",
    totalPurse: 1_000_000,
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
    playerCount: 0,
    logoUrl: HOUSE_LOGOS.emerald,
  },
];

const cloneDefaultHouses = (): House[] => DEFAULT_HOUSES.map((house) => ({ ...house }));
const CHANNEL_NAME = "auction-sync";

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
  recentSale: SaleRecord | null;
  clearRecentSale: () => void;
  setStagePlayer: (playerId: string | null) => void;
  applyImportedPlayers: (rows: ImportedPlayerInput[]) => void;
  sellPlayer: (playerId: string, houseId: string, soldPrice: number) => void;
  undoLastSale: () => boolean;
  canUndoSale: boolean;
  resetAuction: () => void;
}

const AuctionDataContext = createContext<AuctionDataContextValue | null>(null);

interface CaptainImpact {
  spend: number;
  count: number;
}

const lockCaptains = (players: Player[]) => {
  const adjustments: Record<string, CaptainImpact> = {};
  const updatedPlayers = players.map((player) => {
    const normalized = player.name.trim().toLowerCase();
    const assignment = CAPTAIN_ASSIGNMENTS[normalized];
    if (!assignment) return { ...player, isCaptain: player.isCaptain ?? false };

    const locked = {
      ...player,
      isCaptain: true,
      status: "sold" as PlayerStatus,
      soldPrice: player.basePrice,
      houseId: assignment.houseId,
    };

    const current = adjustments[assignment.houseId] ?? { spend: 0, count: 0 };
    adjustments[assignment.houseId] = {
      spend: current.spend + player.basePrice,
      count: current.count + 1,
    };

    return locked;
  });

  return { updatedPlayers, adjustments };
};

const buildHouseState = (impact: Record<string, CaptainImpact>): House[] =>
  cloneDefaultHouses().map((house) => {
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

export const AuctionDataProvider = ({ children }: { children: ReactNode }) => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [houses, setHouses] = useState<House[]>(() => cloneDefaultHouses());
  const [saleHistory, setSaleHistory] = useState<SaleRecord[]>([]);
  const [stagePlayerId, setStagePlayerId] = useState<string | null>(null);
  const [recentSale, setRecentSale] = useState<SaleRecord | null>(null);

  const clientIdRef = useRef(
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2),
  );
  const channelRef = useRef<RealtimeChannel | null>(null);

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

  useEffect(() => {
    const channel = createAuctionChannel(CHANNEL_NAME);

    channel
      .on("broadcast", { event: "players:imported" }, ({ payload }) => {
        if (!payload || payload.clientId === clientIdRef.current) return;
        setPlayers(payload.players ?? []);
        setHouses(payload.houses ?? cloneDefaultHouses());
        setSaleHistory(payload.saleHistory ?? []);
        setStagePlayerId(payload.stagePlayerId ?? null);
        setRecentSale(null);
      })
      .on("broadcast", { event: "sale:committed" }, ({ payload }) => {
        if (!payload || payload.clientId === clientIdRef.current) return;
        const sale = payload.sale as SaleRecord | undefined;
        if (!sale) return;
        commitSale(
          sale.playerId,
          sale.houseId,
          sale.soldPrice,
          { shouldBroadcast: false, timestamp: sale.timestamp },
        );
      })
      .on("broadcast", { event: "sale:undo" }, ({ payload }) => {
        if (!payload || payload.clientId === clientIdRef.current) return;
        const sale = payload.sale as SaleRecord | undefined;
        if (!sale) return;
        revertSale(sale, false);
      })
      .on("broadcast", { event: "stage:update" }, ({ payload }) => {
        if (!payload || payload.clientId === clientIdRef.current) return;
        updateStagePlayer(payload.playerId ?? null, false);
      })
      .on("broadcast", { event: "auction:reset" }, ({ payload }) => {
        if (!payload || payload.clientId === clientIdRef.current) return;
        resetAllData(false);
      })
      .subscribe();

  channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        void supabase.removeChannel(channelRef.current);
      }
    };
  }, []);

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

  const broadcast = (event: string, payload: Record<string, unknown>) => {
    if (!channelRef.current) return;
    void channelRef.current.send({
      type: "broadcast",
      event,
      payload: {
        ...payload,
        clientId: clientIdRef.current,
      },
    });
  };

  const commitSale = (
    playerId: string,
    houseId: string,
    soldPrice: number,
    options: { shouldBroadcast?: boolean; timestamp?: string } = {},
  ) => {
    const timestamp = options.timestamp ?? new Date().toISOString();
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

    const saleRecord: SaleRecord = { playerId, houseId, soldPrice, timestamp };

    setSaleHistory((prevHistory) => [...prevHistory, saleRecord]);
    setRecentSale(saleRecord);

    if (options.shouldBroadcast !== false) {
      broadcast("sale:committed", { sale: saleRecord });
    }
  };

  const revertSale = (sale: SaleRecord, shouldBroadcast = true) => {
    setPlayers((prevPlayers) =>
      prevPlayers.map((player) =>
        player.id === sale.playerId
          ? {
              ...player,
              status: player.isCaptain ? "sold" : "unsold",
              soldPrice: player.isCaptain ? player.basePrice : null,
              houseId: player.isCaptain ? player.houseId : null,
            }
          : player,
      ),
    );

    setHouses((prevHouses) =>
      prevHouses.map((house) =>
        house.id === sale.houseId
          ? {
              ...house,
              remainingPurse: Math.min(
                house.totalPurse,
                house.remainingPurse + sale.soldPrice,
              ),
              playerCount: Math.max(0, (house.playerCount ?? 0) - 1),
            }
          : house,
      ),
    );

    setSaleHistory((prevHistory) =>
      prevHistory.filter((record) => record.timestamp !== sale.timestamp),
    );

    setRecentSale((prev) => (prev?.timestamp === sale.timestamp ? null : prev));

    if (shouldBroadcast) {
      broadcast("sale:undo", { sale });
    }
  };

  const updateStagePlayer = (playerId: string | null, shouldBroadcast = true) => {
    setStagePlayerId(playerId);
    if (shouldBroadcast) {
      broadcast("stage:update", { playerId });
    }
  };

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

    const { updatedPlayers, adjustments } = lockCaptains(mapped);
    const nextHouses = buildHouseState(adjustments);

    setPlayers(updatedPlayers);
    setHouses(nextHouses);
    setSaleHistory([]);
    setStagePlayerId(null);
    setRecentSale(null);
    localStorage.removeItem(SALE_HISTORY_STORAGE_KEY);
    localStorage.removeItem(STAGE_PLAYER_STORAGE_KEY);

    broadcast("players:imported", {
      players: updatedPlayers,
      houses: nextHouses,
      saleHistory: [],
      stagePlayerId: null,
    });
  };

  const sellPlayer = (playerId: string, houseId: string, soldPrice: number) => {
    commitSale(playerId, houseId, soldPrice);
  };

  const undoLastSale = (): boolean => {
    if (saleHistory.length === 0) {
      return false;
    }

    const lastSale = saleHistory[saleHistory.length - 1];
    revertSale(lastSale);
    return true;
  };

  const resetAllData = (shouldBroadcast = true) => {
    setPlayers((prevPlayers) => {
      const resetPlayers = prevPlayers.map((player) => ({
        ...player,
        status: "unsold",
        soldPrice: null,
        houseId: null,
      }));
      const { updatedPlayers, adjustments } = lockCaptains(resetPlayers);
      setHouses(buildHouseState(adjustments));
      return updatedPlayers;
    });
    setSaleHistory([]);
    setStagePlayerId(null);
    setRecentSale(null);
    localStorage.removeItem(SALE_HISTORY_STORAGE_KEY);
    localStorage.removeItem(STAGE_PLAYER_STORAGE_KEY);
    if (shouldBroadcast) {
      broadcast("auction:reset", {});
    }
  };

  const resetAuction = () => resetAllData(true);

  const clearRecentSale = () => setRecentSale(null);

  return (
    <AuctionDataContext.Provider
      value={{
        players,
        houses,
        compliance,
        stagePlayerId,
        stagePlayer,
        recentSale,
        clearRecentSale,
        setStagePlayer: (playerId: string | null) => updateStagePlayer(playerId, true),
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