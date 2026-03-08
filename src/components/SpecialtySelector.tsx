"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Loader2 } from "lucide-react";
import { useFetch } from "@/hooks/use-api-fetch";

interface Category {
  id: string;
  name: string;
  clickCount: number;
  showOnHomepage: boolean;
}

export function SpecialtySelector() {
  const router = useRouter();
  const { data: categories, isLoading } = useFetch<Category[]>("/api/categories/popular");

  const handleCategoryClick = (categoryId: string) => {
    fetch(`/api/categories/${categoryId}/increment`, { method: "POST" });
    router.push(`/results?categoryId=${categoryId}`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin text-primary/40" />
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-center gap-2.5 mt-8 max-w-2xl mx-auto">
      {(categories || []).map((cat, index) => {
        const isTrending = index < 3 && (cat.clickCount || 0) > 10;
        return (
          <Badge
            key={cat.id}
            variant={isTrending ? "default" : "secondary"}
            className={`
              px-4 py-2 cursor-pointer transition-all text-sm font-bold flex items-center gap-2 group
              ${isTrending ? "shadow-md scale-105" : "hover:bg-secondary/80"}
            `}
            onClick={() => handleCategoryClick(cat.id)}
          >
            {isTrending && (
              <TrendingUp className="h-3.5 w-3.5 text-primary-foreground group-hover:scale-110 transition-transform" />
            )}
            {cat.name}
          </Badge>
        );
      })}
    </div>
  );
}
