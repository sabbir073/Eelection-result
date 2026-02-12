"use client";

import { useState, useEffect } from "react";
import ScrollingTable from "./ScrollingTable";
import SummaryPanel from "./SummaryPanel";
import type { CenterWithVotes, Summary, VoteData } from "@/lib/utils";

export default function DisplayContent() {
  const [centers, setCenters] = useState<CenterWithVotes[] | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    fetch("/api/votes")
      .then((res) => res.json())
      .then((data: VoteData) => {
        setCenters(data.centers);
        setSummary(data.summary);
      });
  }, []);

  if (!centers || !summary) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-0">
        <div className="text-gray-500 text-xl font-semibold">লোড হচ্ছে...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 min-h-0 pt-1 pb-3 pl-[1px] pr-3 gap-3">
      <div className="w-[72%] flex flex-col overflow-hidden shadow-lg bg-white">
        <ScrollingTable initialData={centers} />
      </div>
      <div className="w-[28%] flex flex-col min-h-0">
        <SummaryPanel initialSummary={summary} initialCenters={centers} />
      </div>
    </div>
  );
}
