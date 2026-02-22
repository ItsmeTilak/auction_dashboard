"use client";

import { useRef, useState } from "react";
import { UploadCloud, CheckCircle2, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  showError,
  showSuccess,
  showLoading,
  dismissToast,
} from "@/utils/toast";
import type { ImportedPlayerInput } from "@/context/AuctionDataContext";

interface ImportWidgetProps {
  onApply: (rows: ImportedPlayerInput[]) => void;
}

export const ImportWidget = ({ onApply }: ImportWidgetProps) => {
  const [previewRows, setPreviewRows] = useState<ImportedPlayerInput[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = async (file: File) => {
    setIsUploading(true);
    const toastId = showLoading("Parsing CSV data...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/import/players", {
        method: "POST",
        body: formData,
      });
      const payload = await response.json();

      if (!response.ok) {
        showError(payload.error ?? "Upload failed. Verify the CSV columns.");
        return;
      }

      setPreviewRows(payload.players as ImportedPlayerInput[]);
      setFileName(file.name);
      showSuccess("Preview ready — review before syncing.");
    } catch {
      showError("Network error while uploading. Please retry.");
    } finally {
      dismissToast(toastId);
      setIsUploading(false);
    }
  };

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const pushToAuction = () => {
    onApply(previewRows);
    setPreviewRows([]);
    setFileName(null);
    showSuccess("Players imported into the control room.");
  };

  const renderSports = (player: ImportedPlayerInput) => {
    const sports: string[] = [];
    if (player.playsBadminton) sports.push("Badminton");
    if (player.playsCricket) sports.push("Cricket");
    if (player.playsFootball) sports.push("Football");
    return sports.length ? sports.join(" · ") : "Multi-role";
  };

  return (
    <Card className="rounded-[28px] border border-white/10 bg-[#0b1424] text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UploadCloud className="h-5 w-5 text-cyan-300" />
          Import roster CSV
        </CardTitle>
        <p className="text-sm text-white/60">
          Drop the federation sheet to sync fresh players across every dashboard.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <div
          className="cursor-pointer rounded-3xl border-2 border-dashed border-white/20 bg-white/5 p-6 text-center transition hover:border-cyan-300/60"
          onClick={() => fileInputRef.current?.click()}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            handleFiles(event.dataTransfer.files);
          }}
        >
          <p className="text-base font-semibold text-white">
            {fileName ? fileName : "Drag & drop your CSV here"}
          </p>
          <p className="mt-2 text-sm text-white/60">
            Columns required: name, gender, base_price, plays_badminton,
            plays_cricket, plays_football, self_ability, picture_url.
          </p>
          {isUploading && (
            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-white/70">
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </div>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          className="hidden"
          onChange={(event) => {
            handleFiles(event.target.files);
            if (event.target.value) {
              event.target.value = "";
            }
          }}
        />

        {previewRows.length > 0 ? (
          <>
            <div className="max-h-64 space-y-3 overflow-y-auto rounded-3xl border border-white/10 bg-white/5 p-4">
              {previewRows.slice(0, 6).map((player, index) => (
                <div
                  key={`${player.name}-${index}`}
                  className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{player.name}</p>
                    <p className="text-xs text-white/60">
                      Base ₹{player.basePrice.toLocaleString()} · {player.gender}
                    </p>
                  </div>
                  <Badge className="rounded-full bg-white/20 text-xs text-white">
                    {renderSports(player)}
                  </Badge>
                </div>
              ))}
              {previewRows.length > 6 && (
                <p className="text-center text-xs text-white/60">
                  +{previewRows.length - 6} more players queued
                </p>
              )}
            </div>
            <Button
              onClick={pushToAuction}
              className="w-full rounded-full bg-cyan-500 text-white hover:bg-cyan-400"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Push to auction data
            </Button>
          </>
        ) : (
          <p className="text-sm text-white/60">
            No preview yet. Drop a CSV above to validate the rows before committing.
          </p>
        )}
      </CardContent>
    </Card>
  );
};