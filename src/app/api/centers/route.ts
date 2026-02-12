import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getDb();

  const centers = db
    .prepare(
      `SELECT
        c.id,
        c.position,
        c.name,
        c.total_voter,
        COALESCE(v1.vote_count, 0) as candidate1_votes,
        COALESCE(v2.vote_count, 0) as candidate2_votes
      FROM centers c
      LEFT JOIN votes v1 ON v1.center_id = c.id AND v1.candidate_id = 1
      LEFT JOIN votes v2 ON v2.center_id = c.id AND v2.candidate_id = 2
      ORDER BY c.position ASC`
    )
    .all();

  return NextResponse.json({ centers });
}

export async function PUT(request: Request) {
  const body = await request.json();
  const { id, name, total_voter } = body;

  if (!id || !name) {
    return NextResponse.json({ error: "id and name are required" }, { status: 400 });
  }

  const db = getDb();

  db.prepare("UPDATE centers SET name = ?, total_voter = ? WHERE id = ?").run(
    name,
    total_voter ?? 0,
    id
  );

  return NextResponse.json({ success: true });
}
