import { useQuery } from "@tanstack/react-query";
import { Player } from "@/lib/types";

const fetchPlayers = async (): Promise<Player[]> => {
  const response = await fetch("/api/players");
  if (!response.ok) throw new Error("Failed to fetch players");
  return response.json();
};

export const usePlayers = () =>
  useQuery({ queryKey: ["players"], queryFn: fetchPlayers });
