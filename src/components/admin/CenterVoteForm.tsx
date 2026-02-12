"use client";

import { useState } from "react";
import Image from "next/image";
import type { CenterWithVotes } from "@/lib/utils";

interface CenterVoteFormProps {
  center: CenterWithVotes;
}

export default function CenterVoteForm({ center }: CenterVoteFormProps) {
  const [centerName, setCenterName] = useState(center.name);
  const [totalVoter, setTotalVoter] = useState(center.total_voter);
  const [c1Votes, setC1Votes] = useState(center.candidate1_votes);
  const [c2Votes, setC2Votes] = useState(center.candidate2_votes);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);

    try {
      // Save center details (name, total_voter)
      await fetch("/api/centers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: center.id,
          name: centerName,
          total_voter: totalVoter,
        }),
      });

      // Save vote counts
      const res = await fetch(`/api/votes/${center.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          candidate1_votes: c1Votes,
          candidate2_votes: c2Votes,
        }),
      });

      if (res.ok) {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch {
      // silently handle
    }

    setSaving(false);
  };

  return (
    <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1">
          <span className="text-xs text-slate-500 font-mono">#{center.position}</span>
          <input
            type="text"
            value={centerName}
            onChange={(e) => setCenterName(e.target.value)}
            className="w-full px-2 py-1 bg-slate-900 border border-slate-600 rounded text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 mt-0.5"
          />
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-slate-400">মোট ভোটার:</span>
            <input
              type="number"
              min={0}
              value={totalVoter}
              onChange={(e) => setTotalVoter(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-24 px-2 py-0.5 bg-slate-900 border border-slate-600 rounded text-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
            />
          </div>
        </div>
        {saved && (
          <span className="text-green-400 text-xs font-medium px-2 py-1 bg-green-500/10 rounded">
            সংরক্ষিত
          </span>
        )}
      </div>

      <div className="flex items-end gap-3">
        {/* Candidate 1 */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <Image
              src="/symbols/dhaner-sish.png"
              alt="ধানের শীষ"
              width={20}
              height={20}
              className="rounded"
            />
            <span className="text-xs text-amber-400 font-medium">ধানের শীষ</span>
          </div>
          <input
            type="number"
            min={0}
            value={c1Votes}
            onChange={(e) => setC1Votes(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-amber-400 font-semibold focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
          />
        </div>

        {/* Candidate 2 */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1.5">
            <Image
              src="/symbols/shapla_koli.png"
              alt="শাপলা কলি"
              width={20}
              height={20}
              className="rounded"
            />
            <span className="text-xs text-cyan-400 font-medium">শাপলা কলি</span>
          </div>
          <input
            type="number"
            min={0}
            value={c2Votes}
            onChange={(e) => setC2Votes(Math.max(0, parseInt(e.target.value) || 0))}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-600 rounded-lg text-cyan-400 font-semibold focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500"
          />
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
        >
          {saving ? "..." : "সংরক্ষণ"}
        </button>
      </div>
    </div>
  );
}
