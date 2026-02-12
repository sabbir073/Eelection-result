"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useWebSocket } from "@/lib/websocket";
import { toBanglaNumber } from "@/lib/utils";
import type { CenterWithVotes, WsMessage } from "@/lib/utils";
import DigitFlip from "./DigitFlip";

interface ScrollingTableProps {
  initialData: CenterWithVotes[];
}

const ROW_HEIGHT = 56;
const SCROLL_SPEED = 0.5;
const GRID = "70px 1fr 120px 170px 170px";

export default function ScrollingTable({ initialData }: ScrollingTableProps) {
  const [allCenters, setAllCenters] = useState<CenterWithVotes[]>(initialData);
  const scrollRef = useRef(0);
  const innerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  // Only show centers that have at least one vote
  const centers = allCenters.filter(
    (c) => c.candidate1_votes > 0 || c.candidate2_votes > 0
  );

  const total = centers.length;
  const totalH = total * ROW_HEIGHT;

  const handleWs = useCallback((msg: WsMessage) => {
    if (msg.type === "vote_update") {
      setAllCenters((prev) =>
        prev.map((c) => {
          if (c.id !== msg.centerId) return c;
          return { ...c, candidate1_votes: msg.candidate1_votes, candidate2_votes: msg.candidate2_votes };
        })
      );
    }
  }, []);

  useWebSocket(handleWs);

  useEffect(() => {
    if (!total) return;
    scrollRef.current = 0;
    const tick = () => {
      scrollRef.current += SCROLL_SPEED;
      if (scrollRef.current >= totalH) scrollRef.current -= totalH;
      if (innerRef.current) innerRef.current.style.transform = `translateY(-${scrollRef.current}px)`;
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [totalH, total]);

  const doubled = [...centers, ...centers];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Column Header */}
      <div
        className="grid items-center flex-shrink-0 gradient-border-tb bg-white mx-1 rounded"
        style={{
          gridTemplateColumns: GRID,
          boxShadow: "0 2px 8px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.06)",
        }}
      >
        <div className="text-center text-[#1B2838] font-extrabold text-xl py-2">ক্রমিক</div>
        <div className="text-center text-[#1B2838] font-extrabold text-xl py-2">ভোট কেন্দ্রের নাম</div>
        <div className="text-center text-[#1B2838] font-extrabold text-xl py-2">মোট ভোটার</div>
        <div className="flex justify-center py-1">
          <img src="/symbols/dhaner-sish.png" alt="ধানের শীষ" width={48} height={48} />
        </div>
        <div className="flex justify-center py-1">
          <img src="/symbols/shapla_koli.png" alt="শাপলা কলি" width={48} height={48} />
        </div>
      </div>

      {/* Scrolling rows */}
      <div className="flex-1 overflow-hidden relative min-h-0 bg-[#ECEFF1]">
        {total === 0 && (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-400 text-xl font-semibold">ফলাফল পাওয়া যায়নি</div>
          </div>
        )}
        <div className="h-[10px] flex-shrink-0" />
        <div className="overflow-hidden flex-1" style={{ height: "calc(100% - 10px)" }}>
          <div ref={innerRef} className="will-change-transform">
            {doubled.map((c, idx) => (
              <div
                key={`${c.id}-${idx}`}
                className="grid items-center mx-1 rounded"
                style={{
                  gridTemplateColumns: GRID,
                  height: ROW_HEIGHT,
                  marginBottom: 2,
                  background: idx % 2 === 0
                    ? "linear-gradient(135deg, #EDE7F6 0%, #E8EAF6 50%, #E3F2FD 100%)"
                    : "linear-gradient(135deg, #FFFDE7 0%, #FFF8E1 50%, #FFF3E0 100%)",
                  boxShadow: "0 3px 6px rgba(0,0,0,0.12), 0 1px 3px rgba(0,0,0,0.08)",
                }}
              >
                <div className="text-center text-[#1B2838] font-bold text-xl">
                  {toBanglaNumber(c.position)}
                </div>
                <div className="text-[#212121] text-lg font-semibold truncate pl-3 pr-3" title={c.name}>
                  {c.name}
                </div>
                <div className="text-center text-[#1B2838] text-xl font-bold">
                  {toBanglaNumber(c.total_voter)}
                </div>
                <div className="flex justify-center">
                  <DigitFlip value={c.candidate1_votes} padLength={4} size="sm" variant="default" />
                </div>
                <div className="flex justify-center">
                  <DigitFlip value={c.candidate2_votes} padLength={4} size="sm" variant="teal" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
