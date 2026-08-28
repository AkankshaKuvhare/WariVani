"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCurrentPalkhis } from "../../../../hooks/usePalkhis";
import { useRouteDetails } from "../../../../hooks/useRoutes";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent, CardHeader } from "../../../../components/ui/card";
import { ArrowLeft, MapPin, RefreshCw, Navigation, CheckCircle2, Circle } from "lucide-react";

// Dynamically import Leaflet map with SSR bypassed, lightMode enabled for outdoor visibility
const WariMap = dynamic(
  () => import("../../../../components/maps/WariMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[320px] bg-zinc-100 rounded-3xl flex flex-col items-center justify-center gap-3 border">
        <div className="h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-zinc-500 font-bold">नकाशा लोड होत आहे (Loading Map...)</p>
      </div>
    ),
  }
);

export default function WarkariPalkhiPage() {
  const { data: palkhis, isLoading, isError, error, refetch, isFetching } = useCurrentPalkhis();
  const [selectedPalkhiId, setSelectedPalkhiId] = useState<string | null>(null);

  // Initialize selectedPalkhiId to the first palkhi once loaded
  useEffect(() => {
    if (palkhis.length > 0 && !selectedPalkhiId) {
      setSelectedPalkhiId(palkhis[0].id);
    }
  }, [palkhis, selectedPalkhiId]);

  const activePalkhi = palkhis.find((p) => p.id === selectedPalkhiId) || palkhis[0];

  // Fetch the actual Route Stops dynamically based on selected Palkhi
  const activeRouteId = activePalkhi?.name.includes("Dnyaneshwar") ? 1 : 2;
  const { data: routeDetails } = useRouteDetails(activeRouteId, activePalkhi?.currentPlace);

  if (isLoading && palkhis.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <p className="text-sm text-zinc-550 font-bold">पालखी माहिती लोड होत आहे (Loading Palkhis...)</p>
      </div>
    );
  }

  if (isError && palkhis.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4 text-center px-4">
        <p className="text-sm font-bold text-red-600">{error || "Connection error"}</p>
        <Button onClick={() => refetch()} variant="outline" className="rounded-xl border-orange-200 text-primary hover:bg-orange-50">
          Retry Connection
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Back Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/warkari">
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-orange-50 text-secondary">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h3 className="text-lg font-black text-secondary dark:text-white leading-none">पालखी ट्रॅकिंग</h3>
            <p className="text-[10px] text-muted-foreground font-semibold mt-1">Live Palkhi Tracking</p>
          </div>
        </div>
        
        {/* Refresh button */}
        <Button 
          onClick={() => refetch()} 
          variant="outline" 
          size="icon" 
          className="h-9 w-9 rounded-xl hover:bg-orange-50"
          disabled={isFetching}
        >
          <RefreshCw className={`h-4 w-4 text-primary ${isFetching ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Palkhi Selector Tabs */}
      <div className="grid grid-cols-2 gap-2 bg-zinc-100 dark:bg-zinc-900 p-1.5 rounded-2xl border">
        {palkhis.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPalkhiId(p.id)}
            className={`py-3 px-2 text-xs font-black rounded-xl transition-all truncate ${
              selectedPalkhiId === p.id
                ? "bg-white dark:bg-zinc-800 text-primary shadow-sm"
                : "text-muted-foreground hover:text-secondary bg-transparent"
            }`}
          >
            {p.saint.split(" ")[0]} Palkhi
          </button>
        ))}
      </div>

      {/* Palkhi Info Panel */}
      {activePalkhi && (
        <Card className="border-orange-100 dark:border-zinc-800 shadow-md">
          <CardHeader className="p-5 pb-2 bg-orange-50/20">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[9px] font-black uppercase tracking-wider text-orange-600 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
                  Live Updates
                </span>
                <h4 className="text-md font-black text-secondary dark:text-white mt-2">
                  {activePalkhi.name}
                </h4>
              </div>
              <span className="text-[10px] text-zinc-500 font-mono">
                {new Date(activePalkhi.lastUpdated).toLocaleTimeString("en-IN", { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-5 space-y-4">
            
            <div className="grid grid-cols-2 gap-4 border-b pb-4">
              <div>
                <p className="text-[10px] font-bold text-zinc-450 uppercase">सध्याचे ठिकाण / Current Location</p>
                <p className="text-sm font-extrabold text-secondary dark:text-orange-500 mt-1">
                  {activePalkhi.currentPlace.split(" (")[0]}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-450 uppercase">पुढील थांबा / Next Checkpoint</p>
                <p className="text-sm font-extrabold text-secondary dark:text-zinc-200 mt-1">
                  {activePalkhi.nextHalt.split(" (")[0]}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-[10px] font-bold text-zinc-450 uppercase">वेग / Travel Speed</p>
                <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mt-1">
                  {activePalkhi.speed}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-zinc-450 uppercase">अंदाजे वेळ / Arrival Est.</p>
                <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300 mt-1">
                  2.5 Hours (approx.)
                </p>
              </div>
            </div>

          </CardContent>
        </Card>
      )}

      {/* Interactive Map Component (Light Mode) */}
      <Card className="border border-zinc-200 shadow-md overflow-hidden rounded-3xl">
        <div className="p-4 bg-zinc-50 border-b flex items-center justify-between text-xs font-bold text-secondary">
          <span>पालखीचा नकाशा (Live Map)</span>
          <span className="flex items-center gap-1.5 text-orange-600 font-extrabold">
            <Navigation className="h-3.5 w-3.5 animate-pulse" />
            <span>Pulsing location</span>
          </span>
        </div>
        <div className="h-[320px] relative">
          <WariMap
            palkhis={activePalkhi ? [activePalkhi] : []}
            facilities={[]}
            routeStops={routeDetails?.stops || []}
            lightMode={true} // Light mode enabled for daylight usability
          />
        </div>
      </Card>

      {/* Checkpoint Timeline Card */}
      <Card className="border border-zinc-200 shadow-md p-5 rounded-3xl">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400 mb-4">
          मुक्काम व मार्ग टाइमलाइन (Halts & Timeline)
        </h4>
        <div className="space-y-6 relative border-l border-zinc-200 ml-3 pl-6 py-1">
          
          {/* Previous Checkpoint */}
          <div className="relative">
            <span className="absolute -left-9 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-100 text-zinc-400 border border-zinc-200">
              <CheckCircle2 className="h-4.5 w-4.5 text-zinc-500 fill-zinc-100" />
            </span>
            <div className="space-y-0.5">
              <h5 className="font-bold text-xs text-zinc-500 uppercase">मागील थांबा / Previous Halt</h5>
              <p className="text-xs font-black text-zinc-600 dark:text-zinc-400">पुणे शहर (Pune City)</p>
              <p className="text-[10px] text-zinc-400">Completed (अंतर: २२ किमी)</p>
            </div>
          </div>

          {/* Current Checkpoint */}
          <div className="relative">
            <span className="absolute -left-9 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-orange-500 border border-orange-200">
              <MapPin className="h-4 w-4 animate-bounce" />
            </span>
            <div className="space-y-0.5">
              <h5 className="font-bold text-xs text-orange-655 uppercase">सध्याचा थांबा / Current Halt</h5>
              <p className="text-sm font-black text-secondary dark:text-white">{activePalkhi?.currentPlace.split(" (")[0]}</p>
              <p className="text-[10px] text-orange-600 font-bold">पालखी येथे पोहोचली आहे (Palkhi arrived)</p>
            </div>
          </div>

          {/* Next Checkpoint */}
          <div className="relative">
            <span className="absolute -left-9 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-zinc-55 text-zinc-300 border border-zinc-200">
              <Circle className="h-4.5 w-4.5 fill-white text-zinc-300" />
            </span>
            <div className="space-y-0.5">
              <h5 className="font-bold text-xs text-zinc-400 uppercase">पुढील थांबा / Upcoming Halt</h5>
              <p className="text-xs font-black text-zinc-700 dark:text-zinc-300">{activePalkhi?.nextHalt.split(" (")[0]}</p>
              <p className="text-[10px] text-zinc-400">अंदाजे आगमन: दुपारी ४:०० वाजता</p>
            </div>
          </div>

        </div>
      </Card>

    </div>
  );
}
