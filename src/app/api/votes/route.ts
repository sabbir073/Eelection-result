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

  const totals = db
    .prepare(
      `SELECT
        candidate_id,
        SUM(vote_count) as total
      FROM votes
      GROUP BY candidate_id`
    )
    .all() as { candidate_id: number; total: number }[];

  const resultFound = db
    .prepare("SELECT value FROM settings WHERE key = 'result_found'")
    .get() as { value: string } | undefined;

  const candidate1Total = totals.find((t) => t.candidate_id === 1)?.total || 0;
  const candidate2Total = totals.find((t) => t.candidate_id === 2)?.total || 0;
  const totalCenters = centers.length;
  const found = parseInt(resultFound?.value || "0", 10);

  return NextResponse.json({
    centers,
    summary: {
      total_centers: totalCenters,
      result_found: found,
      result_not_found: totalCenters - found,
      candidate1_total: candidate1Total,
      candidate2_total: candidate2Total,
    },
  });
}
