"use client";

import { useState, useEffect, useMemo } from "react";
import CenterVoteForm from "@/components/admin/CenterVoteForm";
import type { CenterWithVotes } from "@/lib/utils";

export default function CentersPage() {
  const [centers, setCenters] = useState<CenterWithVotes[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/centers")
      .then((res) => res.json())
      .then((data) => {
        setCenters(data.centers);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filteredCenters = useMemo(() => {
    if (!search.trim()) return centers;
    const query = search.toLowerCase();
    return centers.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.position.toString().includes(query)
    );
  }, [centers, search]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400">লোড হচ্ছে...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">কেন্দ্র ভিত্তিক ভোট</h1>
        <span className="text-sm text-slate-400">
          মোট: {centers.length} কেন্দ্র
        </span>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="কেন্দ্র খুঁজুন (নাম বা নম্বর)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md px-4 py-2.5 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Centers List */}
      <div className="space-y-3">
        {filteredCenters.map((center) => (
          <CenterVoteForm key={center.id} center={center} />
        ))}
        {filteredCenters.length === 0 && (
          <div className="text-center py-8 text-slate-500">
            কোনো কেন্দ্র পাওয়া যায়নি
          </div>
        )}
      </div>
    </div>
  );
}
