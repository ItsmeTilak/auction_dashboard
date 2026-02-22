import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Player, House } from "@/lib/types";
import { showError } from "@/utils/toast";

interface QuickSellDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  players: Player[];
  houses: House[];
  selectedPlayerId?: string | null;
  onConfirm: (payload: {
    playerId: string;
    houseId: string;
    soldPrice: number;
  }) => void;
}

const isTransferable = (player: Player) =>
  player.status === "unsold" || player.status === "accelerated";

export const QuickSellDialog = ({
  open,
  onOpenChange,
  players,
  houses,
  selectedPlayerId,
  onConfirm,
}: QuickSellDialogProps) => {
  const [playerId, setPlayerId] = useState("");
  const [houseId, setHouseId] = useState("");
  const [amount, setAmount] = useState("");

  const availablePlayers = useMemo(
    () => players.filter(isTransferable),
    [players],
  );
  const lockedCount = players.length - availablePlayers.length;

  useEffect(() => {
    if (selectedPlayerId && selectedPlayerId !== playerId && isTransferable(
        players.find((player) => player.id === selectedPlayerId) ?? { status: "unsold" } as Player,
      )) {
      setPlayerId(selectedPlayerId);
    }
  }, [selectedPlayerId, playerId, players]);

  const resetForm = () => {
    setPlayerId("");
    setHouseId("");
    setAmount("");
  };

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetForm();
    }
    onOpenChange(nextOpen);
  };

  const handleConfirm = () => {
    if (!playerId) {
      showError("Select a player to sell.");
      return;
    }
    if (!houseId) {
      showError("Select a destination house.");
      return;
    }
    const soldPrice = Number(amount);
    if (!Number.isFinite(soldPrice) || soldPrice <= 0) {
      showError("Enter a valid sale amount.");
      return;
    }
    const house = houses.find((entry) => entry.id === houseId);
    if (!house) {
      showError("Selected house is unavailable.");
      return;
    }
    if (soldPrice > house.remainingPurse) {
      showError(`${house.name} does not have enough purse.`);
      return;
    }

    onConfirm({ playerId, houseId, soldPrice });
    resetForm();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md rounded-3xl bg-white p-6">
        <DialogHeader>
          <DialogTitle>Record quick sale</DialogTitle>
          <DialogDescription>
            Assign a player to a house with the winning bid. Rosters and purses update instantly.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="sell-player">Player</Label>
            <Select
              value={playerId}
              onValueChange={setPlayerId}
              disabled={availablePlayers.length === 0}
            >
              <SelectTrigger id="sell-player" className="rounded-2xl">
                <SelectValue placeholder="Select player" />
              </SelectTrigger>
              <SelectContent>
                {availablePlayers.map((player) => (
                  <SelectItem key={player.id} value={player.id}>
                    {player.name} · ₹{player.basePrice.toLocaleString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {availablePlayers.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Import players or reset statuses to start selling.
              </p>
            )}
            {lockedCount > 0 && (
              <p className="text-xs text-amber-600">
                {lockedCount} rostered players (captains or sold) stay locked until reset.
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="sell-house">House</Label>
            <Select value={houseId} onValueChange={setHouseId}>
              <SelectTrigger id="sell-house" className="rounded-2xl">
                <SelectValue placeholder="Select house" />
              </SelectTrigger>
              <SelectContent>
                {houses.map((house) => (
                  <SelectItem key={house.id} value={house.id}>
                    {house.name} · ₹{(house.remainingPurse / 1000).toFixed(0)}K left
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="sell-amount">Winning bid (₹)</Label>
            <Input
              id="sell-amount"
              type="number"
              min={0}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="rounded-2xl"
              placeholder="Enter sale amount"
            />
          </div>
        </div>

        <DialogFooter className="mt-6 flex gap-3">
          <Button
            variant="ghost"
            className="flex-1 rounded-full border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            onClick={() => handleClose(false)}
          >
            Cancel
          </Button>
          <Button
            className="flex-1 rounded-full bg-[#F97316] text-white hover:bg-[#ea6b12]"
            onClick={handleConfirm}
            disabled={availablePlayers.length === 0}
          >
            Confirm sale
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};