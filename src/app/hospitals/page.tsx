"use client";

import { useState } from "react";
import { useFetch } from "@/hooks/use-api-fetch";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Hospital as HospitalIcon,
  ShieldCheck,
  Loader2,
  Activity
} from "lucide-react";
import { HospitalCard } from "@/components/HospitalCard";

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

export default function HospitalsDirectory() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: hospitals, isLoading } = useFetch<Hospital[]>("/api/hospitals");

  const filteredHospitals = (hospitals || []).filter(hospital =>
    hospital.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    hospital.location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-primary/20">
            <Activity className="h-3 w-3" /> Facility Registry
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tight text-foreground">Hospital Directory</h1>
          <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed font-medium">
            Explore the complete database of emergency departments, tertiary centers, and specialized units within the network.
          </p>
        </div>
        <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 flex items-start gap-4 max-w-sm shadow-sm">
          <ShieldCheck className="h-10 w-10 text-primary shrink-0 mt-1" />
          <div>
            <p className="text-sm text-foreground font-black mb-1">Triage Optimized</p>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              Every facility listed is categorized by its &quot;Suitability Model&quot; for specific medical conditions.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
        <aside className="lg:col-span-1 space-y-10">
          <div className="space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
              <Search className="h-4 w-4" /> Filter Directory
            </h3>
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <Input
                placeholder="Name, suburb or area..."
                className="pl-10 h-12 rounded-xl border-2 shadow-sm focus-visible:ring-primary/20 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="p-6 bg-muted/40 rounded-2xl border border-border/50 space-y-4">
            <h4 className="font-bold text-sm uppercase tracking-wide">Registry Note</h4>
            <p className="text-xs text-muted-foreground leading-relaxed font-medium">
              Data is fetched from the central clinical database to reflect current facility status.
            </p>
          </div>
        </aside>

        <div className="lg:col-span-3">
          <div className="mb-6 flex justify-between items-center">
            <div className="text-sm font-black text-muted-foreground uppercase tracking-widest">
              {isLoading ? "Fetching database..." : `${filteredHospitals.length} Facilities Found`}
            </div>
            {!isLoading && (
              <Badge variant="secondary" className="bg-secondary/10 text-secondary-foreground border-secondary/20">
                Database Ready
              </Badge>
            )}
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="relative">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
              <p className="text-muted-foreground font-bold animate-pulse">Fetching facility data...</p>
            </div>
          ) : (
            <div className="grid gap-8">
              {filteredHospitals.map((hospital) => (
                <HospitalCard
                  key={hospital.id}
                  hospital={{
                    ...hospital,
                    address: hospital.location,
                    phone: hospital.phoneNumber || "No contact info"
                  }}
                  score={hospital.overallRating ? Math.round(hospital.overallRating * 20) : 75}
                />
              ))}

              {filteredHospitals.length === 0 && (
                <div className="py-24 text-center space-y-6 bg-muted/20 rounded-3xl border-2 border-dashed border-border/50">
                  <div className="bg-white p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto shadow-sm">
                    <HospitalIcon className="h-12 w-12 text-muted-foreground/30" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-black text-foreground">No hospitals found</p>
                    <p className="text-muted-foreground font-medium max-w-xs mx-auto">
                      Try adjusting your search terms or checking the Admin Portal for missing facilities.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
