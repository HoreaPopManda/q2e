
"use client";

import { useState, useEffect } from "react";
import { mockExamplePairs } from "@/lib/db";

export function RotatingExamples() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % mockExamplePairs.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const current = mockExamplePairs[index];

  return (
    <div className="h-6 flex items-center justify-center overflow-hidden">
      <p className="text-sm text-muted-foreground animate-fade-in-out">
        Try searching for: <span className="font-semibold text-primary">{current.specialty}</span> at <span className="font-semibold">{current.hospital}</span>
      </p>
    </div>
  );
}
