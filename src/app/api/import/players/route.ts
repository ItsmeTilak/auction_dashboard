import { NextResponse } from "next/server";
import Papa from "papaparse";

const REQUIRED_COLUMNS = [
  "name",
  "gender",
  "base_price",
  "plays_badminton",
  "plays_cricket",
  "plays_football",
  "self_ability",
  "picture_url",
];

interface ImportedPlayerInputPayload {
  name: string;
  gender: "male" | "female";
  basePrice: number;
  playsBadminton: boolean;
  playsCricket: boolean;
  playsFootball: boolean;
  selfAbility: string;
  photoUrl?: string;
}

const normalizeBoolean = (value?: string) => {
  if (!value) return false;
  return ["true", "1", "yes", "y"].includes(value.trim().toLowerCase());
};

const pickValue = (row: Record<string, string>, key: string) => {
  const entry = Object.entries(row).find(
    ([column]) => column.trim().toLowerCase() === key,
  );
  return entry ? entry[1] : undefined;
};

export async function POST(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Upload a CSV file to continue." },
      { status: 400 },
    );
  }

  const text = await file.text();
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
  });

  if (parsed.errors.length > 0) {
    return NextResponse.json(
      { error: "CSV parsing failed. Please verify the data." },
      { status: 400 },
    );
  }

  const fields = parsed.meta.fields?.map((field) => field.trim().toLowerCase()) ?? [];
  const missingColumns = REQUIRED_COLUMNS.filter(
    (column) => !fields.includes(column),
  );

  if (missingColumns.length > 0) {
    return NextResponse.json(
      { error: `Missing required columns: ${missingColumns.join(", ")}` },
      { status: 400 },
    );
  }

  const players = parsed.data
    .map((row, index) => {
      const name = pickValue(row, "name");
      const gender = pickValue(row, "gender");
      const basePriceValue = pickValue(row, "base_price");

      if (!name || !gender || !basePriceValue) {
        return null;
      }

      const normalizedGender = gender.trim().toLowerCase();
      if (normalizedGender !== "male" && normalizedGender !== "female") {
        return null;
      }

      const basePrice = Number(basePriceValue);
      if (!Number.isFinite(basePrice) || basePrice <= 0) {
        return null;
      }

      const payload: ImportedPlayerInputPayload = {
        name: name.trim(),
        gender: normalizedGender as "male" | "female",
        basePrice,
        playsBadminton: normalizeBoolean(pickValue(row, "plays_badminton")),
        playsCricket: normalizeBoolean(pickValue(row, "plays_cricket")),
        playsFootball: normalizeBoolean(pickValue(row, "plays_football")),
        selfAbility: pickValue(row, "self_ability")?.trim() ?? "",
        photoUrl: pickValue(row, "picture_url")?.trim() ?? undefined,
      };

      return { ...payload, id: `preview-${index}-${payload.name}` };
    })
    .filter(
      (entry): entry is ImportedPlayerInputPayload & { id: string } => Boolean(entry),
    )
    .map(({ id, ...rest }) => rest);

  if (players.length === 0) {
    return NextResponse.json(
      { error: "No valid player rows found. Please check the CSV values." },
      { status: 400 },
    );
  }

  return NextResponse.json({ players });
}