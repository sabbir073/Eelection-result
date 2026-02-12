"use client";

import { useEffect, useRef, useState } from "react";
import { toBanglaNumber } from "@/lib/utils";

interface DigitFlipProps {
  value: number;
  padLength?: number;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "default" | "teal" | "dark";
}

function SingleDigit({
  digit,
  prevDigit,
  size,
  variant = "default",
}: {
  digit: string;
  prevDigit: string;
  size: string;
  variant?: string;
}) {
  const [isFlipping, setIsFlipping] = useState(false);
  const [displayDigit, setDisplayDigit] = useState(digit);
  const [oldDigit, setOldDigit] = useState(digit);

  useEffect(() => {
    if (digit !== prevDigit) {
      setOldDigit(prevDigit);
      setIsFlipping(true);
      const timer = setTimeout(() => {
        setDisplayDigit(digit);
        setIsFlipping(false);
      }, 450);
      return () => clearTimeout(timer);
    } else {
      setDisplayDigit(digit);
    }
  }, [digit, prevDigit]);

  const sizes: Record<string, { w: number; h: number; fs: number }> = {
    sm: { w: 26, h: 38, fs: 20 },
    md: { w: 34, h: 48, fs: 26 },
    lg: { w: 40, h: 58, fs: 32 },
    xl: { w: 48, h: 68, fs: 40 },
  };

  const s = sizes[size] || sizes.md;

  return (
    <div className={`flip-digit${variant === "teal" ? " flip-teal" : variant === "dark" ? " flip-dark" : ""}`} style={{ width: s.w, height: s.h, fontSize: s.fs }}>
      <div className="digit-top">
        <span>{isFlipping ? oldDigit : displayDigit}</span>
      </div>
      <div className="digit-bottom">
        <span>{displayDigit}</span>
      </div>
      {isFlipping && (
        <>
          <div className="flip-card flip-card-top" key={`t-${digit}-${Date.now()}`}>
            <span><span>{oldDigit}</span></span>
          </div>
          <div className="flip-card flip-card-bottom" key={`b-${digit}-${Date.now()}`}>
            <span><span>{digit}</span></span>
          </div>
        </>
      )}
    </div>
  );
}

export default function DigitFlip({
  value,
  padLength = 5,
  size = "md",
  variant = "default",
}: DigitFlipProps) {
  const prevValueRef = useRef(value);
  const [prevValue, setPrevValue] = useState(value);

  useEffect(() => {
    setPrevValue(prevValueRef.current);
    prevValueRef.current = value;
  }, [value]);

  const digits = toBanglaNumber(value).padStart(padLength, "০");
  const prevDigits = toBanglaNumber(prevValue).padStart(padLength, "০");

  return (
    <div className="flip-digit-wrapper">
      {digits.split("").map((digit, i) => (
        <SingleDigit
          key={i}
          digit={digit}
          prevDigit={prevDigits[i] || digit}
          size={size}
          variant={variant}
        />
      ))}
    </div>
  );
}
