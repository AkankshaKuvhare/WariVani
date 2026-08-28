"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCurrentPalkhis } from "../../../../hooks/usePalkhis";
import { useRouteDetails } from "../../../../hooks/useRoutes";
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { ArrowLeft, Flag, Compass, Landmark } from "lucide-react";
import { RouteTimeline } from "../../../../components/RouteTimeline";

// Dynamically import Leaflet map
const WariMap = dynamic(
  () => import("../../../../components/maps/WariMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[320px] bg-zinc-100 rounded-3xl flex flex-col items-center justify-center gap-3 border">
        <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-zinc-500 font-bold">मार्ग नकाशा लोड होत आहे...</p>
      </div>
    ),
  }
);

export default function WarkariRoutePage() {
  const { data: palkhis, isLoading, isError, error } = useCurrentPalkhis();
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

  // Calculate dynamic covered and remaining distance
  const totalDistance = activeRouteId === 1 ? 224 : 216;
  const currentCheckpointStop = routeDetails?.stops.find((s) =>
    activePalkhi?.currentPlace
      ? s.name.toLowerCase().includes(activePalkhi.currentPlace.split(" (")[0].toLowerCase())
      : false
  );
  const coveredDistance = currentCheckpointStop ? currentCheckpointStop.distanceFromStart : 0;
  const remainingDistance = Math.max(0, totalDistance - coveredDistance);

  if (isLoading && palkhis.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm text-zinc-550 font-bold">मार्ग माहिती लोड होत आहे (Loading Route...)</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Back Header */}
      <div className="flex items-center gap-3">
        <Link href="/warkari">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-orange-50 text-secondary">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h3 className="text-lg font-black text-secondary dark:text-white leading-none">वारी मार्ग व मुक्काम</h3>
          <p className="text-[10px] text-muted-foreground font-semibold mt-1">Route Maps & Mukams</p>
        </div>
      </div>

      {/* Palkhi selector button tabs */}
      <div className="grid grid-cols-2 gap-2 bg-zinc-100 dark:bg-zinc-900 p-1.5 rounded-2xl border">
        {palkhis.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPalkhiId(p.id)}
            className={`py-2 px-2 text-xs font-black rounded-xl transition-all truncate ${
              selectedPalkhiId === p.id
                ? "bg-white dark:bg-zinc-800 text-primary shadow-sm"
                : "text-muted-foreground hover:text-secondary bg-transparent"
            }`}
          >
            {p.saint.split(" ")[0]} Route
          </button>
        ))}
      </div>

      {/* Primary Route Info Cards */}
      <div className="grid grid-cols-3 gap-3">
        
        {/* Card 1: Next Mukam */}
        <Card className="border border-zinc-200 shadow-sm p-4 text-center flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-orange-50/20">
          <Flag className="h-5 w-5 text-primary" />
          <div>
            <span className="block text-[8px] font-bold text-zinc-400 uppercase">पुढील मुक्काम</span>
            <strong className="text-xs font-black text-secondary truncate max-w-[85px] block mt-0.5" title={activePalkhi?.nextHalt.split(" (")[0]}>
              {activePalkhi?.nextHalt.split(" (")[0]}
            </strong>
          </div>
        </Card>

        {/* Card 2: Distance Remaining */}
        <Card className="border border-zinc-200 shadow-sm p-4 text-center flex flex-col items-center justify-center gap-1.5 rounded-2xl">
          <Compass className="h-5 w-5 text-blue-600" />
          <div>
            <span className="block text-[8px] font-bold text-zinc-400 uppercase">उर्वरित अंतर</span>
            <strong className="text-xs font-black text-secondary block mt-0.5">
              {remainingDistance} KM
            </strong>
          </div>
        </Card>

        {/* Card 3: Est. Arrival */}
        <Card className="border border-zinc-200 shadow-sm p-4 text-center flex flex-col items-center justify-center gap-1.5 rounded-2xl">
          <Landmark className="h-5 w-5 text-emerald-600" />
          <div>
            <span className="block text-[8px] font-bold text-zinc-400 uppercase">पंढरपूर आगमन</span>
            <strong className="text-[10px] font-black text-secondary block mt-0.5 leading-none">
              आषाढी एकादशी
            </strong>
          </div>
        </Card>

      </div>

      {/* Interactive Map Card (Light mode) */}
      <Card className="border border-zinc-250 shadow-md overflow-hidden rounded-3xl">
        <div className="p-4 bg-zinc-50 border-b flex items-center justify-between text-xs font-bold text-secondary">
          <span>आळंदी - देहू ते पंढरपूर संपूर्ण मार्ग</span>
          <span className="text-[10px] text-muted-foreground font-semibold">
            {routeDetails?.stops.length || 0} Checkpoints
          </span>
        </div>
        <div className="h-[320px] relative">
          <WariMap
            palkhis={activePalkhi ? [activePalkhi] : []}
            facilities={[]}
            routeStops={routeDetails?.stops || []}
            lightMode={true}
          />
        </div>
      </Card>

      {/* Stops Milestones Timeline Panel (Feature 4) */}
      <Card className="border border-zinc-200 shadow-md p-5 rounded-3xl">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-zinc-400 mb-5 flex items-center justify-between">
          <span>पालखी प्रवास टाइमलाइन / Route Timeline</span>
          <span className="text-[10px] text-zinc-500 font-mono">Total Route: {totalDistance} KM</span>
        </h4>
        
        <RouteTimeline
          stops={routeDetails?.stops || []}
          currentHaltName={activePalkhi?.currentPlace}
          totalDistance={totalDistance}
        />
      </Card>

    </div>
  );
}
