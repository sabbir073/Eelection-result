import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

declare global {
  // eslint-disable-next-line no-var
  var __broadcast: ((data: object) => void) | undefined;
}

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();
  const row = db
    .prepare("SELECT value FROM settings WHERE key = 'result_found'")
    .get() as { value: string } | undefined;

  return NextResponse.json({
    result_found: parseInt(row?.value || "0", 10),
  });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const { result_found } = body;

  if (result_found == null || result_found < 0) {
    return NextResponse.json(
      { error: "Valid result_found value is required" },
      { status: 400 }
    );
  }

  const db = getDb();
  db.prepare(
    "INSERT INTO settings (key, value) VALUES ('result_found', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  ).run(String(result_found));

  if (globalThis.__broadcast) {
    globalThis.__broadcast({
      type: "settings_update",
      result_found: result_found,
    });
  }

  return NextResponse.json({ success: true });
}
