"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Activity, ArrowRight, Loader2 } from "lucide-react";
import { RotatingExamples } from "@/components/RotatingExamples";
import { SpecialtySelector } from "@/components/SpecialtySelector";
import { useToast } from "@/hooks/use-toast";
import { aiConditionToSpecialtyMapping } from "@/ai/flows/ai-condition-to-specialty-mapping";

export default function Home() {
  const [queryText, setQueryText] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const term = queryText.trim();
    if (!term) return;

    setLoading(true);
    try {
      // 1. Search condition keywords
      const kwRes = await fetch(`/api/condition-keywords?term=${encodeURIComponent(term)}`);
      const kwData = await kwRes.json();

      if (kwData.length > 0) {
        const { categoryId } = kwData[0];
        fetch(`/api/categories/${categoryId}/increment`, { method: "POST" });
        router.push(`/results?categoryId=${categoryId}&q=${encodeURIComponent(term)}`);
        return;
      }

      // 2. Try direct category name match
      const catRes = await fetch(`/api/categories?name=${encodeURIComponent(term)}`);
      const catData = await catRes.json();

      if (catData.length > 0) {
        const catId = catData[0].id;
        fetch(`/api/categories/${catId}/increment`, { method: "POST" });
        router.push(`/results?categoryId=${catId}&q=${encodeURIComponent(term)}`);
        return;
      }

      // 3. Genkit AI fallback
      const aiResult = await aiConditionToSpecialtyMapping({ condition: term });

      if (aiResult.specialties && aiResult.specialties.length > 0) {
        const suggestedName = aiResult.specialties[0];
        const aiCatRes = await fetch(`/api/categories?name=${encodeURIComponent(suggestedName)}`);
        const aiCatData = await aiCatRes.json();

        if (aiCatData.length > 0) {
          const catId = aiCatData[0].id;
          fetch(`/api/categories/${catId}/increment`, { method: "POST" });
          router.push(`/results?categoryId=${catId}&q=${encodeURIComponent(term)}`);
          return;
        }
      }

      // 4. Log as unresolved (fire-and-forget)
      fetch("/api/unresolved-searches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ queryText: term }),
      });

      router.push(`/results?q=${encodeURIComponent(term)}`);
    } catch (error) {
      console.error("Search Flow Error:", error);
      toast({
        variant: "destructive",
        title: "Search Service Offline",
        description: "Check your connection or try again later.",
      });
      router.push(`/results?q=${encodeURIComponent(term)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-12 px-4">
      <div className="w-full max-w-2xl mx-auto text-center space-y-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-semibold mb-2">
            <Activity className="h-4 w-4" />
            Live Medical Triage System
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground font-headline tracking-tight leading-tight">
            Find the right <span className="text-primary italic">emergency</span> care, now.
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Connected to real-time clinical data. We map your symptoms to hospitals with the best specialized care units.
          </p>
        </div>

        <form onSubmit={handleSearch} className="relative group">
          <div className="relative flex items-center">
            <Search className="absolute left-4 h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <Input
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="e.g., Hand, Pregnancy, Chest Pain..."
              className="h-16 pl-12 pr-32 text-lg shadow-xl border-2 focus-visible:ring-primary/20 rounded-2xl"
              disabled={loading}
            />
            <Button
              type="submit"
              className="absolute right-2 h-12 px-6 rounded-xl font-bold gap-2 text-base"
              disabled={loading || !queryText.trim()}
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <>Find Care <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </div>
        </form>

        <div className="space-y-6">
          <RotatingExamples />
          <div className="pt-4">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Quick Select Specialty</p>
            <SpecialtySelector />
          </div>
        </div>
      </div>
    </div>
  );
}
