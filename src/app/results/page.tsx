"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useFetch } from "@/hooks/use-api-fetch";
import { HospitalCard } from "@/components/HospitalCard";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Filter, AlertTriangle, Info, Loader2 } from "lucide-react";
import { Suspense, useMemo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface Hospital {
  id: string;
  name: string;
  phoneNumber: string;
  location: string;
  overallRating: number;
  simulatedWaitTimeMinutes: number;
  isMajorCenter: boolean;
  googleMapsUrl: string;
}

interface Performance {
  id: string;
  hospitalId: string;
  categoryId: string;
  score: number;
  reasoning: string;
}

interface Category {
  id: string;
  name: string;
  parentId: string | null;
  showOnHomepage: boolean;
  clickCount: number;
}

function ResultsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const categoryId = searchParams.get("categoryId");
  const searchQuery = searchParams.get("q");

  const { data: currentCategory, isLoading: isCatLoading } = useFetch<Category>(
    categoryId ? `/api/categories/${categoryId}` : null
  );
  const { data: performances, isLoading: isPerfLoading } = useFetch<Performance[]>(
    categoryId ? `/api/performances?categoryId=${categoryId}` : null
  );
  const { data: allHospitals, isLoading: isHospLoading } = useFetch<Hospital[]>("/api/hospitals");

  const rankedHospitals = useMemo(() => {
    if (!allHospitals) return [];

    return allHospitals.map(h => {
      const perf = performances?.find(p => p.hospitalId === h.id);

      let score = h.overallRating ? h.overallRating * 20 : 60;
      let matchType = "General Emergency";

      if (perf) {
        score = perf.score;
        matchType = perf.score >= 90 ? "Specialist Center" : "Advanced Unit";
      } else if (h.isMajorCenter) {
        matchType = "Major Tertiary Support";
        score = Math.max(score, 75);
      }

      return {
        ...h,
        currentScore: score,
        matchType,
        reasoning: perf?.reasoning,
        address: h.location,
        phone: h.phoneNumber,
      };
    }).sort((a, b) => b.currentScore - a.currentScore);
  }, [allHospitals, performances]);

  const isLoading = isCatLoading || isPerfLoading || isHospLoading;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 mb-2 text-muted-foreground hover:text-primary transition-colors font-bold"
            onClick={() => router.push("/")}
          >
            <ArrowLeft className="h-4 w-4 mr-1" /> Back to search
          </Button>
          <h1 className="text-3xl md:text-4xl font-black font-headline tracking-tight text-foreground">
            {currentCategory ? `${currentCategory.name} Care Options` : "Emergency Search Results"}
          </h1>
          <p className="text-muted-foreground text-lg">
            {searchQuery ? `Optimizing hospital rankings for "${searchQuery}"` : "Ranked emergency departments by specialized suitability"}
          </p>
        </div>
        <div className="flex gap-2">
          <div className="bg-primary/10 text-primary px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 border border-primary/20 shadow-sm">
            <Filter className="h-4 w-4" /> Suitability Ranked
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-6">
          <div className="relative">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-2 w-2 bg-primary rounded-full animate-ping" />
            </div>
          </div>
          <p className="text-muted-foreground font-bold text-lg animate-pulse">Analyzing specialized facility performance...</p>
        </div>
      ) : (
        <div className="space-y-8">
          {currentCategory && (
            <Alert className="bg-primary/5 border-primary/20 rounded-2xl p-6 shadow-sm">
              <Info className="h-5 w-5 text-primary" />
              <AlertTitle className="text-primary font-black text-lg mb-1 uppercase tracking-tight">Clinical Insight</AlertTitle>
              <AlertDescription className="text-foreground/80 leading-relaxed font-medium">
                Our algorithm has identified <strong>{currentCategory.name}</strong> as the most relevant care pathway.
                Facilities below are ranked by their dedicated specialist units, staff training, and specialized equipment for this specific condition.
              </AlertDescription>
            </Alert>
          )}

          {!categoryId && (
            <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-4 text-amber-900 shadow-sm">
              <div className="bg-amber-100 p-2 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0" />
              </div>
              <p className="font-semibold">
                Universal Search Mode: Showing rankings based on general emergency department capabilities and major tertiary center resources.
              </p>
            </div>
          )}

          <div className="grid gap-6">
            {rankedHospitals.map((hospital) => (
              <div key={hospital.id} className="relative group">
                <HospitalCard hospital={hospital} score={hospital.currentScore} />
                <div className="absolute top-4 right-20 hidden md:block">
                  <span className="text-[10px] font-black uppercase tracking-widest text-primary/70 bg-primary/5 border border-primary/10 px-3 py-1 rounded-full shadow-xs">
                    {hospital.matchType}
                  </span>
                </div>
                {hospital.reasoning && (
                  <div className="mt-3 ml-4 text-xs text-muted-foreground font-medium flex items-center gap-2 italic bg-muted/50 p-2 rounded-lg border border-border/50 max-w-2xl">
                    <Info className="h-3.5 w-3.5 text-primary shrink-0" /> &quot;{hospital.reasoning}&quot;
                  </div>
                )}
              </div>
            ))}
          </div>

          {rankedHospitals.length === 0 && (
            <div className="text-center py-20 space-y-4">
              <div className="bg-muted rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Filter className="h-10 w-10 text-muted-foreground/40" />
              </div>
              <p className="text-2xl font-bold text-muted-foreground">No matching facilities found.</p>
              <Button
                variant="link"
                className="text-primary font-bold text-lg"
                onClick={() => router.push("/")}
              >
                Return to Search
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="container mx-auto p-12 text-center font-bold text-lg animate-pulse">Loading specialized care options...</div>}>
      <ResultsContent />
    </Suspense>
  );
}
