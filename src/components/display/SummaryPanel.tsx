"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { useWebSocket } from "@/lib/websocket";
import { toBanglaNumber } from "@/lib/utils";
import type { Summary, WsMessage, CenterWithVotes } from "@/lib/utils";
import DigitFlip from "./DigitFlip";

interface SummaryPanelProps {
  initialSummary: Summary;
  initialCenters: CenterWithVotes[];
}

export default function SummaryPanel({ initialSummary, initialCenters }: SummaryPanelProps) {
  const [summary, setSummary] = useState<Summary>(initialSummary);
  const [centers, setCenters] = useState<CenterWithVotes[]>(initialCenters);

  const handleWs = useCallback((msg: WsMessage) => {
    if (msg.type === "settings_update") {
      setSummary((p) => ({ ...p, result_found: msg.result_found, result_not_found: p.total_centers - msg.result_found }));
    } else if (msg.type === "vote_update") {
      setCenters((prev) => {
        const updated = prev.map((c) =>
          c.id === msg.centerId ? { ...c, candidate1_votes: msg.candidate1_votes, candidate2_votes: msg.candidate2_votes } : c
        );
        const c1 = updated.reduce((s, c) => s + c.candidate1_votes, 0);
        const c2 = updated.reduce((s, c) => s + c.candidate2_votes, 0);
        setSummary((p) => ({ ...p, candidate1_total: c1, candidate2_total: c2 }));
        return updated;
      });
    }
  }, []);

  useWebSocket(handleWs);

  return (
    <div className="flex flex-col h-full gap-3">

      {/* LIVE Badge */}
      <div className="flex justify-center">
        <div className="flex items-center gap-2 bg-[#D32F2F] text-white text-sm font-bold px-5 py-1.5 rounded-full shadow-md">
          <span className="w-2 h-2 bg-white rounded-full live-dot" />
          লাইভ আপডেট
        </div>
      </div>

      {/* Result Summary Card */}
      {/* Result Summary - Single Row Cards */}
      <div className="grid grid-cols-3 gap-2">
        {/* Total Centers */}
        <div className="bg-white rounded-lg shadow-sm p-3 flex flex-col items-center justify-center border border-gray-200">
          <span className="text-[#546E7A] text-xs font-bold mb-1">মোট কেন্দ্র</span>
          <span className="text-[#263238] text-2xl font-extrabold">{toBanglaNumber(summary.total_centers)}</span>
        </div>

        {/* Found Results */}
        <div className="bg-white rounded-lg shadow-sm p-3 flex flex-col items-center justify-center border border-gray-200">
          <span className="text-[#2E7D32] text-xs font-bold mb-1">প্রাপ্ত কেন্দ্র</span>
          <span className="text-[#2E7D32] text-2xl font-extrabold">{toBanglaNumber(summary.result_found)}</span>
        </div>

        {/* Not Found Results */}
        <div className="bg-white rounded-lg shadow-sm p-3 flex flex-col items-center justify-center border border-gray-200">
          <span className="text-[#C62828] text-xs font-bold mb-1">অপ্রাপ্ত কেন্দ্র</span>
          <span className="text-[#C62828] text-2xl font-extrabold">{toBanglaNumber(summary.result_not_found)}</span>
        </div>
      </div>

      {/* Candidate Cards Container */}
      <div className="flex-1 flex flex-col gap-3 min-h-0">

        {/* Candidate 1 Card - Dhaner Shish */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-3 flex flex-col justify-between">
          {/* Header: Symbol & Name */}
          <div className="flex flex-col items-center border-b border-gray-100 pb-1.5 mb-1.5">
            <div className="text-[#E65100] font-bold text-sm">ধানের শীষ</div>
            <div className="text-[#212121] font-extrabold text-base">এস এম জাহাঙ্গীর হোসেন</div>
          </div>

          {/* Body: Image & Count */}
          <div className="flex items-center justify-between px-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-2 border border-gray-100 shadow-sm flex-shrink-0">
              <Image src="/symbols/dhaner-sish.png" alt="ধানের শীষ" width={64} height={64} className="object-contain" />
            </div>
            <div className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 shadow-inner flex-shrink-0">
              <DigitFlip value={summary.candidate1_total} padLength={6} size="md" variant="default" />
            </div>
          </div>
        </div>

        {/* Candidate 2 Card - Shapla Koli */}
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-3 flex flex-col justify-between">
          {/* Header: Symbol & Name */}
          <div className="flex flex-col items-center border-b border-gray-100 pb-1.5 mb-1.5">
            <div className="text-[#00838F] font-bold text-sm">শাপলা কলি</div>
            <div className="text-[#212121] font-extrabold text-base">আরিফুল ইসলাম</div>
          </div>

          {/* Body: Image & Count */}
          <div className="flex items-center justify-between px-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-2 border border-gray-100 shadow-sm flex-shrink-0">
              <Image src="/symbols/shapla_koli.png" alt="শাপলা কলি" width={64} height={64} className="object-contain" />
            </div>
            <div className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-200 shadow-inner flex-shrink-0">
              <DigitFlip value={summary.candidate2_total} padLength={6} size="md" variant="teal" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
