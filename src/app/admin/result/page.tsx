"use client";

import { useState, useEffect } from "react";

export default function ResultPage() {
  const [resultFound, setResultFound] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((res) => res.json())
      .then((data) => {
        setResultFound(data.result_found);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ result_found: resultFound }),
      });

      if (res.ok) {
        setMessage({ type: "success", text: "সফলভাবে সংরক্ষণ করা হয়েছে!" });
      } else {
        setMessage({ type: "error", text: "সংরক্ষণ ব্যর্থ হয়েছে" });
      }
    } catch {
      setMessage({ type: "error", text: "সংরক্ষণ ব্যর্থ হয়েছে" });
    }

    setSaving(false);
    setTimeout(() => setMessage(null), 3000);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-slate-400">লোড হচ্ছে...</div>
      </div>
    );
  }

  return (
    <div className="max-w-lg">
      <h1 className="text-2xl font-bold text-white mb-6">ফলাফল আপডেট</h1>

      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <label className="block text-sm font-medium text-slate-300 mb-2">
          কতটি কেন্দ্রের ফলাফল পাওয়া গেছে?
        </label>

        <div className="flex gap-3">
          <input
            type="number"
            min={0}
            max={218}
            value={resultFound}
            onChange={(e) => setResultFound(Math.max(0, parseInt(e.target.value) || 0))}
            className="flex-1 px-4 py-3 bg-slate-900 border border-slate-600 rounded-lg text-white text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          >
            {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
          </button>
        </div>

        <p className="text-slate-500 text-xs mt-2">
          মোট কেন্দ্র: ২১৩ | ফলাফল অপ্রাপ্ত স্বয়ংক্রিয়ভাবে গণনা হবে
        </p>

        {message && (
          <div
            className={`mt-4 px-4 py-2 rounded-lg text-sm font-medium ${
              message.type === "success"
                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                : "bg-red-500/20 text-red-400 border border-red-500/30"
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}
