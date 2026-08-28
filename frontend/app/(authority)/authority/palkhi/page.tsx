"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCurrentPalkhis } from "../../../../hooks/usePalkhis";
import { useRouteDetails } from "../../../../hooks/useRoutes";
import { ArrowLeft, MapPin, RefreshCw, Navigation } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../../components/ui/card";

// Dynamically import Leaflet map
const WariMap = dynamic(
  () => import("../../../../components/maps/WariMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[400px] bg-zinc-900 border border-zinc-850 rounded-2xl flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-zinc-400 font-bold">Interactive telemetry map compiling...</p>
      </div>
    ),
  }
);

export default function AuthorityPalkhiPage() {
  const { data: palkhis, isLoading, refetch, isFetching } = useCurrentPalkhis();
  const [selectedPalkhiId, setSelectedPalkhiId] = useState<string | null>(null);

  // Initialize selection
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
      <div className="min-h-[70vh] w-full flex flex-col items-center justify-center gap-4 text-zinc-400">
        <div className="h-12 w-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold tracking-wider font-mono">Retrieving active Palkhi positions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-zinc-150">
      {/* Back Header */}
      <div className="flex items-center justify-between border-b border-zinc-850 pb-4">
        <div className="flex items-center gap-3">
          <Link href="/authority">
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full hover:bg-zinc-800 text-zinc-300">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h3 className="text-lg font-black text-white leading-none">Palkhi Telemetry Console (पालखी अपडेट्स)</h3>
            <p className="text-[10px] text-zinc-400 font-semibold mt-1">Command Control telemetry and checkpoint logs</p>
          </div>
        </div>

        {/* Refresh button */}
        <Button 
          onClick={() => refetch()} 
          variant="outline" 
          size="icon" 
          className="h-9 w-9 rounded-xl border-zinc-800 hover:bg-zinc-800 bg-transparent text-primary"
          disabled={isFetching}
        >
          <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Map details split layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: list and detailed stats cards */}
        <div className="space-y-6">
          <Card className="border border-zinc-850 bg-zinc-900 shadow-xl">
            <CardHeader className="p-5 pb-3">
              <CardTitle className="text-xs font-black uppercase text-zinc-350 tracking-wider">Active Trackers</CardTitle>
              <CardDescription className="text-[9px] text-zinc-550">Select a tracker to isolate telemetry logs</CardDescription>
            </CardHeader>
            <CardContent className="p-5 pt-0 space-y-2">
              {palkhis.map((p) => {
                const isActive = selectedPalkhiId === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPalkhiId(p.id)}
                    className={`w-full p-4 text-left rounded-2xl border transition-all flex items-center justify-between ${
                      isActive
                        ? "bg-orange-500/10 border-orange-500/50 text-white shadow-lg shadow-orange-500/5"
                        : "border-zinc-850 bg-zinc-950/40 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <div>
                      <h4 className="font-extrabold text-xs">{p.saint.split(" ")[0]} Maharaj</h4>
                      <p className="text-[9px] text-zinc-500 mt-1 font-semibold truncate max-w-[150px]">
                        At: {p.currentPlace.split(" (")[0]}
                      </p>
                    </div>
                    <span className={`h-2.5 w-2.5 rounded-full ${isActive ? "bg-orange-500 animate-pulse" : "bg-zinc-700"}`}></span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {activePalkhi && (
            <Card className="border border-zinc-850 bg-zinc-900 shadow-xl">
              <CardHeader className="p-5 pb-2">
                <CardTitle className="text-xs font-black uppercase text-zinc-350 tracking-wider">Tracker Payload Details</CardTitle>
              </CardHeader>
              <CardContent className="p-5 space-y-4 text-xs font-bold text-zinc-300">
                <div className="border-b border-zinc-850 pb-3 space-y-1">
                  <span className="text-[8px] text-zinc-500 block uppercase">Saint</span>
                  <span className="text-zinc-100">{activePalkhi.saint}</span>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b border-zinc-850 pb-3">
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 block uppercase">Current Halt</span>
                    <span className="text-orange-500">{activePalkhi.currentPlace.split(" (")[0]}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 block uppercase">Next Halt</span>
                    <span className="text-zinc-100">{activePalkhi.nextHalt.split(" (")[0]}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b border-zinc-850 pb-3">
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 block uppercase">Travel Speed</span>
                    <span className="text-zinc-100">{activePalkhi.speed}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 block uppercase">Pilgrims Registry</span>
                    <span className="text-zinc-100">{activePalkhi.warkariCount.toLocaleString()}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 block uppercase">Latitude</span>
                    <span className="font-mono text-zinc-100">{activePalkhi.lat.toFixed(6)}</span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[8px] text-zinc-500 block uppercase">Longitude</span>
                    <span className="font-mono text-zinc-100">{activePalkhi.lng.toFixed(6)}</span>
                  </div>
                </div>

                <div className="text-zinc-550 text-[9px] font-mono border-t border-zinc-850 pt-3">
                  Last updated: {new Date(activePalkhi.lastUpdated).toLocaleString("en-IN")}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right columns: live spatial tracking view */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border border-zinc-850 bg-zinc-900 shadow-xl overflow-hidden h-[540px]">
            <CardHeader className="border-b border-zinc-850 p-5 bg-zinc-900/50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-black uppercase text-white tracking-widest">Selected Segment Geo Path</CardTitle>
                <CardDescription className="text-[10px] text-zinc-500">Live plotting of checkpoints and geometry coordinates</CardDescription>
              </div>
              <span className="text-[9px] bg-orange-500/15 border border-orange-500/30 text-orange-400 px-2 py-0.5 rounded font-black tracking-wider flex items-center gap-1.5 uppercase font-mono">
                <Navigation className="h-3 w-3 animate-pulse" />
                <span>Consoling</span>
              </span>
            </CardHeader>
            <CardContent className="p-0 h-[450px] relative">
              <WariMap
                palkhis={activePalkhi ? [activePalkhi] : []}
                facilities={[]}
                routeStops={routeDetails?.stops || []}
              />
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
