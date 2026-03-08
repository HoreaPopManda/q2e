
"use client";

import { AlertCircle } from "lucide-react";

export function SafetyBanner() {
  return (
    <div className="sticky top-0 z-50 w-full bg-destructive text-destructive-foreground py-2 px-4 shadow-md">
      <div className="container mx-auto flex items-center justify-center gap-2 text-center font-bold">
        <AlertCircle className="h-5 w-5 animate-pulse" />
        <p className="text-sm md:text-base font-headline">
          🚨 EMERGENCY: If this is a life-threatening condition, call 000 immediately.
        </p>
      </div>
    </div>
  );
}
