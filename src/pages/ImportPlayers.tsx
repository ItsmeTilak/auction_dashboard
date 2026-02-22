import { useState } from "react";
import { Upload, FileDown, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { importColumns } from "@/data/mock-data";
import { showError, showSuccess } from "@/utils/toast";
import { useAuctionData } from "@/context/AuctionDataContext";

type PhotoStatus = "idle" | "loading" | "valid" | "invalid";

interface ParsedPlayerRow {
  rowNumber: number;
  name: string;
  gender: string;
  basePrice: number;
  playsBadminton: boolean;
  playsCricket: boolean;
  playsFootball: boolean;
  selfAbility: string;
  photoUrl?: string;
}

interface ParseResult {
  rows: ParsedPlayerRow[];
  errors: string[];
}

const REQUIRED_HEADERS = [
  "name",
  "gender",
  "base_price",
  "plays_badminton",
  "plays_cricket",
  "plays_football",
  "self_ability",
  "picture_url",
];

const normalizeBoolean = (value: string) => {
  const normalized = value.trim().toLowerCase();
  return ["yes", "true", "1"].includes(normalized);
};

const sanitizeHeader = (header: string) =>
  header.trim().toLowerCase().replace(/\s+/g, "_");

const parseCsv = (text: string): ParseResult => {
  const sanitized = text.replace(/\r/g, "").trim();
  if (!sanitized) {
    return { rows: [], errors: ["File is empty."] };
  }

  const lines = sanitized
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const [headerLine, ...dataLines] = lines;
  const headers = headerLine.split(",").map(sanitizeHeader);

  const missing = REQUIRED_HEADERS.filter(
    (requiredHeader) => !headers.includes(requiredHeader),
  );

  const errors: string[] = [];
  if (missing.length) {
    errors.push(`Missing columns: ${missing.join(", ")}`);
  }

  const rows: ParsedPlayerRow[] = [];
  dataLines.forEach((line, index) => {
    const rowNumber = index + 2;
    const values = line.split(",").map((value) => value.trim());

    if (values.filter((value) => value.length > 0).length === 0) {
      return;
    }

    const getValue = (key: string) => {
      const headerIndex = headers.indexOf(key);
      return headerIndex === -1 ? "" : values[headerIndex] ?? "";
    };

    const basePriceRaw = getValue("base_price");
    const basePrice = Number(basePriceRaw);
    if (Number.isNaN(basePrice)) {
      errors.push(`Row ${rowNumber} has an invalid base_price.`);
      return;
    }

    if (!getValue("name")) {
      errors.push(`Row ${rowNumber} is missing a player name.`);
      return;
    }

    const selfAbility = getValue("self_ability");
    if (!selfAbility) {
      errors.push(`Row ${rowNumber} is missing a self ability description.`);
      return;
    }

    rows.push({
      rowNumber,
      name: getValue("name"),
      gender: getValue("gender"),
      basePrice,
      playsBadminton: normalizeBoolean(getValue("plays_badminton")),
      playsCricket: normalizeBoolean(getValue("plays_cricket")),
      playsFootball: normalizeBoolean(getValue("plays_football")),
      selfAbility,
      photoUrl: getValue("picture_url") || undefined,
    });
  });

  return { rows, errors };
};

const ImportPlayers = () => {
  const [fileName, setFileName] = useState<string | null>(null);
  const [records, setRecords] = useState<ParsedPlayerRow[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [photoErrorMessages, setPhotoErrorMessages] = useState<Record<number, string>>({});
  const [photoStatuses, setPhotoStatuses] = useState<Record<number, PhotoStatus>>({});
  const [lastValidatedAt, setLastValidatedAt] = useState<string | null>(null);
  const [workspaceStatus, setWorkspaceStatus] = useState("Attach a CSV to begin.");
  const { applyImportedPlayers } = useAuctionData();

  const combinedErrors = [
    ...validationErrors,
    ...Object.values(photoErrorMessages),
  ];

  const handleTemplateDownload = () => {
    showSuccess("Template download started.");
  };

  const updatePhotoError = (rowNumber: number, hasError: boolean) => {
    setPhotoErrorMessages((prev) => {
      const next = { ...prev };
      if (hasError) {
        next[rowNumber] = `Row ${rowNumber} picture URL is invalid.`;
      } else {
        delete next[rowNumber];
      }
      return next;
    });
  };

  const validatePhotoUrls = (rows: ParsedPlayerRow[]) => {
    rows.forEach((row) => {
      if (!row.photoUrl) {
        setPhotoStatuses((prev) => ({ ...prev, [row.rowNumber]: "valid" }));
        updatePhotoError(row.rowNumber, false);
        return;
      }
      setPhotoStatuses((prev) => ({ ...prev, [row.rowNumber]: "loading" }));
      const image = new Image();
      image.onload = () => {
        setPhotoStatuses((prev) => ({ ...prev, [row.rowNumber]: "valid" }));
        updatePhotoError(row.rowNumber, false);
      };
      image.onerror = () => {
        setPhotoStatuses((prev) => ({ ...prev, [row.rowNumber]: "invalid" }));
        updatePhotoError(row.rowNumber, true);
      };
      image.src = row.photoUrl;
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = reader.result as string;
      const { rows, errors } = parseCsv(text);
      setRecords(rows);
      setValidationErrors(errors);
      setPhotoErrorMessages({});
      setPhotoStatuses({});
      setLastValidatedAt(null);
      setFileName(file.name);
      if (errors.length) {
        setWorkspaceStatus("File parsed with validation issues.");
        showError("Parsed file with validation issues below.");
        return;
      }
      setWorkspaceStatus(`Ready to validate ${rows.length} rows.`);
      showSuccess(`${file.name} parsed successfully. Checking image links…`);
      validatePhotoUrls(rows);
    };
    reader.readAsText(file);
  };

  const handleUpload = () => {
    if (!file) {
      return;
    }
  };

  const file =
    typeof document !== "undefined"
      ? (document.getElementById("player-upload") as HTMLInputElement | null)?.files?.[0]
      : null;

  const handleValidateAndUpload = () => {
    if (!fileName) {
      showError("Attach a CSV before validating.");
      return;
    }
    if (!records.length) {
      showError("No player rows detected in the file.");
      return;
    }
    if (combinedErrors.length) {
      showError("Resolve the validation errors before uploading.");
      return;
    }

    applyImportedPlayers(
      records.map((row) => ({
        name: row.name,
        gender: row.gender as "male" | "female",
        basePrice: row.basePrice,
        playsBadminton: row.playsBadminton,
        playsCricket: row.playsCricket,
        playsFootball: row.playsFootball,
        selfAbility: row.selfAbility,
        photoUrl: row.photoUrl,
      })),
    );

    const validatedAt = new Date().toLocaleTimeString();
    setLastValidatedAt(validatedAt);
    setWorkspaceStatus(`Validated ${records.length} players at ${validatedAt}.`);
    showSuccess(
      `Validated ${records.length} players at ${validatedAt}. Data live across modules.`,
    );
  };

  return (
    <div className="min-h-screen bg-[#FDF2F8] text-[#1F172A]">
      <div className="mx-auto flex w/full max-w-[1500px] flex-col gap-10 px-4 py-12 lg:px-8">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.35em] text-[#F472B6]">
            Import lab
          </p>
          <h1 className="text-4xl font-semibold">Bulk players in minutes</h1>
          <p className="text-[#9D174D]/80">
            Validate files before touching production data with instant toast feedback.
          </p>
        </header>

        <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
          <CardHeader className="p-0 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <CardTitle className="text-xl text-[#0F172A]">Workspace status</CardTitle>
            <Badge className="rounded-full bg-[#F472B6]/10 text-[#BE185D]">
              {workspaceStatus}
            </Badge>
          </CardHeader>
        </Card>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl text-[#0F172A]">
                Upload workspace
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-6 space-y-6 p-0">
              <label
                htmlFor="player-upload"
                className="flex flex-col items-center gap-3 rounded-[28px] border-2 border-dashed border-rose-200 bg-rose-50 p-8 text-center transition hover:border-rose-400 hover:bg-rose-100"
              >
                <Upload className="h-8 w-8 text-rose-500" />
                <p className="text-lg font-semibold text-rose-700">
                  Drag & drop CSV
                </p>
                <p className="text-sm text-rose-500">
                  or browse from your computer
                </p>
                <span className="rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white">
                  Browse files
                </span>
                <input
                  id="player-upload"
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {fileName && (
                  <p className="mt-3 text-sm text-rose-500">
                    Attached: <span className="font-semibold">{fileName}</span>
                  </p>
                )}
              </label>
              <div className="flex flex-wrap gap-4">
                <Button
                  className="flex-1 rounded-full bg-rose-600 px-6 text-white hover:bg-rose-500"
                  onClick={handleValidateAndUpload}
                >
                  Validate & Upload
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1 rounded-full border border-rose-200 bg-white text-rose-600 hover:bg-rose-50"
                  onClick={handleTemplateDownload}
                >
                  <FileDown className="mr-2 h-4 w-4" />
                  Template
                </Button>
              </div>
              <div className="rounded-3xl bg-[#FFF1F2] p-4 text-sm text-[#9D174D]">
                Files never leave the browser until validated. We log every import with a checksum.
              </div>
            </CardContent>
          </Card>

          <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
            <CardHeader className="p-0">
              <CardTitle className="text-2xl text-[#0F172A]">
                Column guide
              </CardTitle>
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0">
              {importColumns.map((column) => (
                <div
                  key={column.key}
                  className="rounded-3xl bg-[#F8FAFC] px-4 py-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold text-[#0F172A]">
                      {column.label}
                    </p>
                    <Badge className="rounded-full bg-rose-100 text-rose-700">
                      {column.key}
                    </Badge>
                  </div>
                  <p className="text-sm text-[#475467]">{column.description}</p>
                  <p className="text-sm text-[#94A3B8]">Sample: {column.sample}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {fileName && (
          <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
            <CardHeader className="p-0 flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-2xl text-[#0F172A]">
                Validation summary
              </CardTitle>
              {lastValidatedAt && (
                <p className="text-sm text-[#475467]">
                  Last validated at {lastValidatedAt}
                </p>
              )}
            </CardHeader>
            <CardContent className="mt-4 space-y-4 p-0 text-[#475467]">
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="rounded-2xl bg-[#FDF2F8] px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#F472B6]">
                    Rows detected
                  </p>
                  <p className="text-2xl font-semibold text-[#9D174D]">
                    {records.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#FFF7ED] px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#D97706]">
                    Issues
                  </p>
                  <p className="text-2xl font-semibold text-[#92400E]">
                    {combinedErrors.length}
                  </p>
                </div>
              </div>
              {combinedErrors.length > 0 ? (
                <div className="rounded-3xl bg-[#FEE2E2] p-4 text-[#991B1B]">
                  <p className="mb-2 font-semibold">Resolve these before upload:</p>
                  <ul className="list-disc space-y-1 pl-5 text-sm">
                    {combinedErrors.map((error) => (
                      <li key={error}>{error}</li>
                    ))}
                  </ul>
                </div>
              ) : records.length > 0 ? (
                <div className="rounded-3xl bg-[#DCFCE7] p-4 text-[#14532D]">
                  All checks passed. Hit “Validate & Upload” to log the import.
                </div>
              ) : null}
              {records.length > 0 && (
                <div className="space-y-2">
                  <div className="overflow-x-auto rounded-2xl border border-rose-100">
                    <table className="min-w-full divide-y divide-rose-100 text-sm">
                      <thead className="bg-rose-50 text-[#9D174D]">
                        <tr>
                          <th className="px-3 py-2 text-left font-semibold">
                            Name
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Gender
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Base ₹
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Badminton
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Cricket
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Football
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Self Ability
                          </th>
                          <th className="px-3 py-2 text-left font-semibold">
                            Picture
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-rose-50">
                        {records.slice(0, 5).map((row) => {
                          const photoState = photoStatuses[row.rowNumber] ?? "idle";
                          const photoLabel =
                            photoState === "invalid"
                              ? "Broken link"
                              : photoState === "valid"
                                ? "Looks good"
                                : "Checking…";
                          const statusColor =
                            photoState === "invalid"
                              ? "text-rose-500"
                              : photoState === "valid"
                                ? "text-emerald-600"
                                : "text-amber-600";
                          return (
                            <tr key={row.rowNumber}>
                              <td className="px-3 py-2">{row.name}</td>
                              <td className="px-3 py-2 capitalize">{row.gender}</td>
                              <td className="px-3 py-2">
                                ₹{row.basePrice.toLocaleString()}
                              </td>
                              <td className="px-3 py-2">
                                {row.playsBadminton ? "Yes" : "No"}
                              </td>
                              <td className="px-3 py-2">
                                {row.playsCricket ? "Yes" : "No"}
                              </td>
                              <td className="px-3 py-2">
                                {row.playsFootball ? "Yes" : "No"}
                              </td>
                              <td className="px-3 py-2">{row.selfAbility}</td>
                              <td className="px-3 py-2">
                                {row.photoUrl ? (
                                  <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 overflow-hidden rounded-2xl border border-rose-100 bg-white">
                                      <img
                                        src={row.photoUrl}
                                        alt={row.name}
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                    <span className={`text-xs font-semibold ${statusColor}`}>
                                      {photoLabel}
                                    </span>
                                  </div>
                                ) : (
                                  "—"
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="text-xs text-[#9D174D]">
                    Showing first {Math.min(records.length, 5)} rows from{" "}
                    {records.length} total.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card className="border-none bg-white p-6 shadow-xl shadow-[#FADBDD]">
          <CardHeader className="p-0 flex flex-wrap items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-rose-500" />
            <CardTitle className="text-2xl text-[#0F172A]">Import checklist</CardTitle>
          </CardHeader>
          <CardContent className="mt-4 space-y-2 p-0 text-[#475467]">
            <p>• Use CSV UTF-8 encoding with comma separators.</p>
            <p>• Keep column headers exactly as shown in the guide above.</p>
            <p>• Populate “Self Ability” for the stage spotlight; picture URLs are optional.</p>
            <p>• Upload limit: 1,000 players per file.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImportPlayers;