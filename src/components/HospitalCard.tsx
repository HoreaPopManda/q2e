
"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Phone, Clock, ExternalLink } from "lucide-react";

interface HospitalCardProps {
  hospital: {
    id: string;
    name: string;
    address?: string;
    phone?: string;
    simulatedWaitTimeMinutes?: number;
    googleMapsUrl?: string;
  };
  score: number;
}

export function HospitalCard({ hospital, score }: HospitalCardProps) {
  // Use state to handle hydration mismatches for simulated values if they aren't provided
  const [waitTime, setWaitTime] = useState<number | null>(null);

  useEffect(() => {
    // If not provided in props, generate random values only on client mount
    setWaitTime(hospital.simulatedWaitTimeMinutes ?? Math.floor(Math.random() * (120 - 15 + 1) + 15));
  }, [hospital.simulatedWaitTimeMinutes]);

  const getWaitTimeColor = (time: number) => {
    if (time < 30) return "text-emerald-600";
    if (time < 60) return "text-amber-500";
    return "text-destructive";
  };

  const mapsUrl = hospital.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hospital.name + ' ' + (hospital.address || ''))}`;

  return (
    <Card className="hover:shadow-lg transition-all border-l-4 border-l-primary group bg-card">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-2">
          <div className="space-y-1">
            <CardTitle className="text-xl group-hover:text-primary transition-colors font-headline font-bold">
              {hospital.name}
            </CardTitle>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" /> {hospital.address || "Location not available"}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-muted/30 p-3 rounded-xl flex items-center gap-3 border border-border/50 max-w-xs">
          <div className="bg-white p-2 rounded-lg shadow-sm">
            <Clock className={`h-5 w-5 ${waitTime ? getWaitTimeColor(waitTime) : 'text-muted-foreground'}`} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider leading-none mb-1">Estimated Wait</p>
            <p className={`text-lg font-black ${waitTime ? getWaitTimeColor(waitTime) : 'text-muted-foreground'}`}>
              {waitTime !== null ? `${waitTime} min` : '--'}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex gap-3 pt-2">
        <Button 
          variant="outline" 
          className="flex-1 gap-2 font-bold h-11 rounded-xl"
          asChild
        >
          <a href={`tel:${hospital.phone?.replace(/\s+/g, '')}`}>
            <Phone className="h-4 w-4" /> Call
          </a>
        </Button>
        <Button 
          className="flex-1 gap-2 bg-accent hover:bg-accent/90 text-accent-foreground font-bold h-11 rounded-xl shadow-sm"
          asChild
        >
          <a 
            href={mapsUrl} 
            target="_blank" 
            rel="noopener noreferrer"
          >
            <ExternalLink className="h-4 w-4" /> Directions
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
