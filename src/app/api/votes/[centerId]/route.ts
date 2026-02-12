import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

declare global {
  // eslint-disable-next-line no-var
  var __broadcast: ((data: object) => void) | undefined;
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ centerId: string }> }
) {
  const { centerId } = await params;
  const body = await request.json();
  const { candidate1_votes, candidate2_votes } = body;

  if (candidate1_votes == null || candidate2_votes == null) {
    return NextResponse.json(
      { error: "Both candidate vote counts are required" },
      { status: 400 }
    );
  }

  const db = getDb();
  const centerIdNum = parseInt(centerId, 10);

  const center = db
    .prepare("SELECT id FROM centers WHERE id = ?")
    .get(centerIdNum);

  if (!center) {
    return NextResponse.json({ error: "Center not found" }, { status: 404 });
  }

  const updateVotes = db.transaction(() => {
    db.prepare(
      `INSERT INTO votes (center_id, candidate_id, vote_count) VALUES (?, 1, ?)
       ON CONFLICT(center_id, candidate_id) DO UPDATE SET vote_count = excluded.vote_count`
    ).run(centerIdNum, candidate1_votes);

    db.prepare(
      `INSERT INTO votes (center_id, candidate_id, vote_count) VALUES (?, 2, ?)
       ON CONFLICT(center_id, candidate_id) DO UPDATE SET vote_count = excluded.vote_count`
    ).run(centerIdNum, candidate2_votes);
  });

  updateVotes();

  if (globalThis.__broadcast) {
    globalThis.__broadcast({
      type: "vote_update",
      centerId: centerIdNum,
      candidate1_votes,
      candidate2_votes,
    });
  }

  return NextResponse.json({ success: true });
}
