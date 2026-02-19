import { useQuery } from "@tanstack/react-query";
import { House } from "@/lib/types";

const fetchHouses = async (): Promise<House[]> => {
  const response = await fetch("/api/houses");
  if (!response.ok) throw new Error("Failed to fetch houses");
  return response.json();
};

export const useHouses = () =>
  useQuery({ queryKey: ["houses"], queryFn: fetchHouses });
