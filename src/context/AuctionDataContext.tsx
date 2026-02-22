import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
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
import { createAuctionChannel } from "@/lib/supabase/realtime";

const PLAYER_STORAGE_KEY = "auction_players";
const HOUSE_STORAGE_KEY = "auction_houses";
const SALE_HISTORY_STORAGE_KEY = "auction_sales";
const STAGE_PLAYER_STORAGE_KEY = "auction_stage_player";
const BROADCAST_CHANNEL = "auction-sync";

const CAPTAIN_ASSIGNMENTS: Record<string, { houseId: House["id"] }> = {
  "jackson bowie": { houseId: "emerald" },
  "sagar binu": { houseId: "cobalt" },
  "deepsikha deb": { houseId: "crimson" },
  "giselle aranha": { houseId: "yellow" },
};

const encodeAssetPath = (fileName: string) => encodeURI(`/${fileName}`);

const DEFAULT_HOUSES: House[] = [
  {
    id: "crimson",
    name: "Crimson United",
    colorCode: "#EF4444",
    logoUrl: encodeAssetPath("Crimson_United.png"),
    totalPurse: 1_000_000,
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
  },
  {
    id: "cobalt",
    name: "Cobalt United",
    colorCode: "#3B82F6",
    logoUrl: encodeAssetPath("Cobalt United.png"),
    totalPurse: 1_000_000,
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
  },
  {
    id: "yellow",
    name: "Yellow Jackets",
    colorCode: "#EAB308",
    logoUrl: encodeAssetPath("Yellow_Jackets.png"),
    totalPurse: 1_000_000,
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
  },
  {
    id: "emerald",
    name: "Emerald United",
    colorCode: "#22C55E",
    logoUrl: encodeAssetPath("Emerald_United.png"),
    totalPurse: 1_000_000,
    remainingPurse: 1_000_000,
    penaltyPoints: 0,
  },
];

const cloneDefaultHouses = (): House[] =>
  DEFAULT_HOUSES.map((house) => ({ ...house }));

const mergeHouseLogos = (stored: House[]): House[] => {
  const defaults = cloneDefaultHouses();
  return stored.map((house) => {
    const fallback = defaults.find((item) => item.id === house.id);
    return {
      ...house,
      logoUrl: house.logoUrl ?? fallback?.logoUrl,
      totalPurse: house.totalPurse ?? fallback?.totalPurse ?? 1_000_000,
    };
  });
};

const assignCaptains = (players: Player[]): Player[] =>
  players.map((player) => {
    const assignment = CAPTAIN_ASSIGNMENTS[player.name.trim().toLowerCase()];
    if (!assignment) {
      return player;
    }
    return {
      ...player,
      isCaptain: true,
      status: "captain",
      houseId: assignment.houseId,
      soldPrice: player.basePrice,
    };
  });

const deriveHousesFromPlayers = (players: Player[]): House[] => {
  const template = cloneDefaultHouses();
  return template.map((house) => {
    const roster = players.filter(
      (player) =>
        (player.status === "sold" || player.status === "captain") &&
        player.houseId === house.id,
    );
    const spent = roster.reduce(
      (sum, player) => sum + (player.soldPrice ?? player.basePrice),
      0,
    );
    return {
      ...house,
      remainingPurse: Math.max(0, house.totalPurse - spent),
      playerCount: roster.length,
      captainPlayerId: roster.find((player) => player.isCaptain)?.id ?? null,
    };
  });
};

interface SaleRecord {
  playerId: string;
  houseId: string;
  soldPrice: number;
  timestamp: string;
}

type AuctionSyncMessage =
  | { originId: string; type: "SELL_PLAYER"; payload: SaleRecord }
  | { originId: string; type: "UNDO_LAST_SALE"; payload: SaleRecord | null }
  | {
      originId: string;
      type: "APPLY_PLAYERS";
      payload: { players: Player[]; houses: House[] };
    }
  | { originId: string; type: "RESET_AUCTION" }
  | {
      originId: string;
      type: "SET_STAGE_PLAYER";
      payload: { playerId: string | null };
    };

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
  setStagePlayer: (playerId: string | null) => void;
  clearRecentSale: () => void;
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
  const [recentSale, setRecentSale] = useState<SaleRecord | null>(null);

  const broadcastRef = useRef<BroadcastChannel | null>(null);
  const supabaseChannelRef = useRef<RealtimeChannel | null>(null);
  const clientIdRef = useRef<string>("");

  if (!clientIdRef.current) {
    clientIdRef.current =
      (typeof crypto !== "undefined" &&
        "randomUUID" in crypto &&
        crypto.randomUUID()) ||
      Math.random().toString(36).slice(2);
  }

  const sendSyncMessage = useCallback(
    (message: Omit<AuctionSyncMessage, "originId">) => {
      const payload = { ...message, originId: clientIdRef.current };
      if (broadcastRef.current) {
        broadcastRef.current.postMessage(payload);
      }
      if (supabaseChannelRef.current) {
        void supabaseChannelRef.current
          .send({
            type: "broadcast",
            event: "auction-update",
            payload,
          })
          .catch(() => {});
      }
    },
    [],
  );

  const applySaleRecord = useCallback(
    (sale: SaleRecord, options?: { broadcast?: boolean }) => {
      setPlayers((prevPlayers) =>
        prevPlayers.map((player) =>
          player.id === sale.playerId
            ? {
                ...player,
                status: "sold",
                soldPrice: sale.soldPrice,
                houseId: sale.houseId,
              }
            : player,
        ),
      );
      setHouses((prevHouses) =>
        prevHouses.map((house) =>
          house.id === sale.houseId
            ? {
                ...house,
                remainingPurse: Math.max(0, house.remainingPurse - sale.soldPrice),
                playerCount: (house.playerCount ?? 0) + 1,
              }
            : house,
        ),
      );
      setSaleHistory((prevHistory) => [...prevHistory, sale]);
      setRecentSale(sale);
      if (options?.broadcast !== false) {
        sendSyncMessage({ type: "SELL_PLAYER", payload: sale });
      }
    },
    [sendSyncMessage],
  );

  const revertSaleRecord = useCallback(
    (sale: SaleRecord, options?: { broadcast?: boolean }) => {
      setPlayers((prevPlayers) =>
        prevPlayers.map((player) =>
          player.id === sale.playerId
            ? {
                ...player,
                status: player.isCaptain ? "captain" : "unsold",
                soldPrice: player.isCaptain ? player.soldPrice ?? player.basePrice : null,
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
                playerCount: Math.max(0, (house.playerCount ?? 1) - 1),
              }
            : house,
        ),
      );
      setSaleHistory((prevHistory) => prevHistory.slice(0, -1));
      setRecentSale(null);
      if (options?.broadcast !== false) {
        sendSyncMessage({ type: "UNDO_LAST_SALE", payload: sale });
      }
    },
    [sendSyncMessage],
  );

  const applyImportedState = useCallback(
    (
      nextPlayers: Player[],
      nextHouses: House[],
      options?: { broadcast?: boolean },
    ) => {
      setPlayers(nextPlayers);
      setHouses(nextHouses);
      setSaleHistory([]);
      setStagePlayerId(null);
      setRecentSale(null);
      if (options?.broadcast !== false) {
        sendSyncMessage({
          type: "APPLY_PLAYERS",
          payload: { players: nextPlayers, houses: nextHouses },
        });
      }
    },
    [sendSyncMessage],
  );

  const handleStageSelection = useCallback(
    (playerId: string | null, options?: { broadcast?: boolean }) => {
      setStagePlayerId(playerId);
      if (options?.broadcast !== false) {
        sendSyncMessage({ type: "SET_STAGE_PLAYER", payload: { playerId } });
      }
    },
    [sendSyncMessage],
  );

  const internalReset = useCallback(
    (shouldBroadcast = true) => {
      setPlayers((prevPlayers) => {
        const resetPlayers = prevPlayers.map((player) =>
          player.isCaptain
            ? {
                ...player,
                status: "captain",
                soldPrice: player.soldPrice ?? player.basePrice,
              }
            : {
                ...player,
                status: "unsold",
                soldPrice: null,
                houseId: null,
              },
        );
        setHouses(deriveHousesFromPlayers(resetPlayers));
        return resetPlayers;
      });
      setSaleHistory([]);
      setRecentSale(null);
      handleStageSelection(null, { broadcast: false });
      if (shouldBroadcast) {
        sendSyncMessage({ type: "RESET_AUCTION" });
      }
      localStorage.removeItem(SALE_HISTORY_STORAGE_KEY);
      localStorage.removeItem(STAGE_PLAYER_STORAGE_KEY);
    },
    [handleStageSelection, sendSyncMessage],
  );

  const handleSyncMessage = useCallback(
    (message: AuctionSyncMessage) => {
      switch (message.type) {
        case "SELL_PLAYER":
          applySaleRecord(message.payload, { broadcast: false });
          break;
        case "UNDO_LAST_SALE":
          if (message.payload) {
            revertSaleRecord(message.payload, { broadcast: false });
          }
          break;
        case "RESET_AUCTION":
          internalReset(false);
          break;
        case "APPLY_PLAYERS":
          applyImportedState(message.payload.players, message.payload.houses, {
            broadcast: false,
          });
          break;
        case "SET_STAGE_PLAYER":
          handleStageSelection(message.payload.playerId, { broadcast: false });
          break;
        default:
          break;
      }
    },
    [
      applySaleRecord,
      revertSaleRecord,
      internalReset,
      applyImportedState,
      handleStageSelection,
    ],
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") {
      return;
    }
    const channel = new BroadcastChannel(BROADCAST_CHANNEL);
    broadcastRef.current = channel;
    channel.onmessage = (event) => {
      const message = event.data as AuctionSyncMessage;
      if (!message || message.originId === clientIdRef.current) return;
      handleSyncMessage(message);
    };
    return () => {
      channel.close();
      broadcastRef.current = null;
    };
  }, [handleSyncMessage]);

  useEffect(() => {
    let channel: RealtimeChannel | null = null;
    try {
      channel = createAuctionChannel();
      supabaseChannelRef.current = channel;
      channel
        .on("broadcast", { event: "auction-update" }, ({ payload }) => {
          const message = payload as AuctionSyncMessage;
          if (!message || message.originId === clientIdRef.current) return;
          handleSyncMessage(message);
        })
        .subscribe();
    } catch {
      supabaseChannelRef.current = null;
    }
    return () => {
      if (channel) {
        void channel.unsubscribe();
        supabaseChannelRef.current = null;
      }
    };
  }, [handleSyncMessage]);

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
        const parsed = JSON.parse(cachedHouses) as House[];
        setHouses(mergeHouseLogos(parsed));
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

    const playersWithCaptains = assignCaptains(mapped);
    const nextHouses = deriveHousesFromPlayers(playersWithCaptains);
    applyImportedState(playersWithCaptains, nextHouses);
  };

  const sellPlayer = (playerId: string, houseId: string, soldPrice: number) => {
    const player = players.find((entry) => entry.id === playerId);
    if (!player || player.status === "sold" || player.status === "captain") {
      return;
    }
    const sale: SaleRecord = {
      playerId,
      houseId,
      soldPrice,
      timestamp: new Date().toISOString(),
    };
    applySaleRecord(sale);
  };

  const undoLastSale = (): boolean => {
    if (saleHistory.length === 0) {
      return false;
    }
    const lastSale = saleHistory[saleHistory.length - 1];
    revertSaleRecord(lastSale);
    return true;
  };

  const resetAuction = () => {
    internalReset(true);
  };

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
        setStagePlayer: (playerId) => handleStageSelection(playerId),
        clearRecentSale,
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