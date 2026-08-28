"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useCurrentPalkhis } from "../../../hooks/usePalkhis";
import { useFacilities } from "../../../hooks/useFacilities";
import { useMissingReports } from "../../../hooks/useMissingPersons";
import { useRouteDetails } from "../../../hooks/useRoutes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";
import { motion } from "framer-motion";
import { MapPin, ShieldAlert, Hospital, AlertOctagon, Radio, Clock, Bell, Signal } from "lucide-react";
import { missingPersonService } from "../../../services/missingPersonService";

// Dynamically import Leaflet map with SSR bypassed
const WariMap = dynamic(
  () => import("../../../components/maps/WariMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[450px] bg-zinc-900 border border-zinc-850 rounded-2xl flex flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-zinc-400 font-bold">Interactive telemetry map compiling...</p>
      </div>
    ),
  }
);

export default function AuthorityDashboard() {
  // Use live query hooks
  const { data: palkhis, isLoading: palkhisLoading } = useCurrentPalkhis();
  const { data: facilities, isLoading: facilitiesLoading } = useFacilities();
  const { data: reports, isLoading: reportsLoading } = useMissingReports();
  const { data: routeDetails1 } = useRouteDetails(1);

  // Ticket Search State (Feature 6)
  const [searchTicket, setSearchTicket] = React.useState("");
  const [searchedReport, setSearchedReport] = React.useState<any>(null);
  const [searchError, setSearchError] = React.useState<string | null>(null);
  const [isSearching, setIsSearching] = React.useState(false);

  const handleTicketSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTicket.trim()) return;
    setIsSearching(true);
    setSearchError(null);
    setSearchedReport(null);
    try {
      const result = await missingPersonService.getMissingReportByTicket(searchTicket.trim());
      setSearchedReport(result);
    } catch (err) {
      setSearchError(`No search ticket record found for '${searchTicket}'`);
    } finally {
      setIsSearching(false);
    }
  };

  // Calculate metrics (Feature 3)
  const activePalkhiCount = palkhis.length;
  const openMissingCount = reports.filter((r) => r.status === "Missing").length;
  const resolvedMissingCount = reports.filter((r) => r.status === "Found").length;
  const medicalCampsCount = facilities.filter((f) => f.type === "MedicalCamp" || f.type === "FirstAidCamp" || f.type === "Hospital").length;
  const totalCallsCount = 142; // Simulated incoming voice helpline calls

  const isLoading = palkhisLoading || facilitiesLoading || reportsLoading;

  if (isLoading) {
    return (
      <div className="min-h-[70vh] w-full flex flex-col items-center justify-center gap-4 text-zinc-400">
        <div className="h-12 w-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold tracking-wider">Retrieving real-time telemetry from Wari path...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-zinc-150">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-850 pb-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <Radio className="h-6 w-6 text-orange-500 animate-pulse" />
            <span>COMMAND CONTROLLER OVERVIEW</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Real-time status board tracking pilgrim groups, health logistics, and reported search grids.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono bg-zinc-900 border border-zinc-800 px-3 py-1.5 rounded-xl text-zinc-400">
          <Clock className="h-4 w-4 text-orange-500" />
          <span>Session Refreshed: Auto 60s</span>
        </div>
      </div>

      {/* Top 5 Stats Cards Grid (Feature 3) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1: Helpline Calls Received */}
        <motion.div whileHover={{ y: -3 }} className="transition-all">
          <Card className="border border-zinc-850 bg-zinc-900 shadow-lg relative overflow-hidden group">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                Calls Received
              </CardDescription>
              <CardTitle className="text-2xl font-black text-white mt-1">
                {totalCallsCount} <span className="text-xs font-bold text-orange-400 ml-1">Today</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-[10px] text-zinc-500 font-bold mt-1">
                Voice Agent 1905 Helpline
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 2: Active Palkhi */}
        <motion.div whileHover={{ y: -3 }} className="transition-all">
          <Card className="border border-zinc-850 bg-zinc-900 shadow-lg relative overflow-hidden group">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                Active Palkhis
              </CardDescription>
              <CardTitle className="text-2xl font-black text-white mt-1">
                {activePalkhiCount} <span className="text-xs font-bold text-emerald-400 ml-1">Live</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-[10px] text-zinc-500 font-bold mt-1">
                Dnyaneshwar & Tukaram
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 3: Open Missing Reports */}
        <motion.div whileHover={{ y: -3 }} className="transition-all">
          <Card className="border border-zinc-850 bg-zinc-900 shadow-lg relative overflow-hidden group">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                Missing Reports
              </CardDescription>
              <CardTitle className="text-2xl font-black text-white mt-1">
                {openMissingCount} <span className="text-xs font-bold text-amber-400 ml-1">Active</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-[10px] text-zinc-500 font-bold mt-1">
                Registry search active
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 4: Resolved Missing Reports */}
        <motion.div whileHover={{ y: -3 }} className="transition-all">
          <Card className="border border-zinc-850 bg-zinc-900 shadow-lg relative overflow-hidden group">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                Resolved Cases
              </CardDescription>
              <CardTitle className="text-2xl font-black text-white mt-1">
                {resolvedMissingCount} <span className="text-xs font-bold text-emerald-400 ml-1">Found</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-[10px] text-zinc-500 font-bold mt-1">
                Reunited with families
              </p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Card 5: Medical Clinics */}
        <motion.div whileHover={{ y: -3 }} className="transition-all">
          <Card className="border border-zinc-850 bg-zinc-900 shadow-lg relative overflow-hidden group">
            <CardHeader className="p-4 pb-2">
              <CardDescription className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                Medical Request
              </CardDescription>
              <CardTitle className="text-2xl font-black text-white mt-1">
                {medicalCampsCount} <span className="text-xs font-bold text-blue-400 ml-1">Active</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-[10px] text-zinc-500 font-bold mt-1">
                Mobile clinics & tents
              </p>
            </CardContent>
          </Card>
        </motion.div>

      </div>

      {/* Main Grid: Left Map + Table, Right Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Map and Missing Table */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Large Live Map Card */}
          <Card className="border border-zinc-850 bg-zinc-900 shadow-xl overflow-hidden">
            <CardHeader className="border-b border-zinc-850 p-5 bg-zinc-900/50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-black uppercase text-white tracking-widest">
                  Live Wari Path Telemetry Map
                </CardTitle>
                <CardDescription className="text-[10px] text-zinc-500">
                  Tracking active Palkhi milestones and logistics clinics.
                </CardDescription>
              </div>
              <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-[9px] font-bold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Map Live</span>
              </div>
            </CardHeader>
            <CardContent className="p-0 h-[450px]">
              {/* Load dynamically imported Map */}
              <WariMap
                palkhis={palkhis}
                facilities={facilities}
                routeStops={routeDetails1?.stops || []}
              />
            </CardContent>
          </Card>

          {/* Recent Missing Persons Table with Search Ticket Feature (Feature 6) */}
          <Card className="border border-zinc-850 bg-zinc-900 shadow-xl overflow-hidden">
            <CardHeader className="border-b border-zinc-850 p-5 bg-zinc-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-sm font-black uppercase text-white tracking-widest">
                  Search & Rescue Registry (हरवलेले व्यक्ती नोंदणी)
                </CardTitle>
                <CardDescription className="text-[10px] text-zinc-500">
                  Search ticket ID or view recent missing reports.
                </CardDescription>
              </div>

              {/* Ticket Search Form (Feature 6) */}
              <form onSubmit={handleTicketSearch} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Search Ticket (e.g. WR-28431)..."
                  value={searchTicket}
                  onChange={(e) => setSearchTicket(e.target.value)}
                  className="bg-zinc-950 border border-zinc-700 text-xs px-3 py-1.5 rounded-lg text-zinc-200 focus:outline-none focus:border-orange-500 w-52"
                />
                <button
                  type="submit"
                  disabled={isSearching}
                  className="bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition"
                >
                  {isSearching ? "Searching..." : "Lookup"}
                </button>
              </form>
            </CardHeader>

            {/* Searched Ticket Result Card */}
            {searchedReport && (
              <div className="p-4 bg-orange-950/20 border-b border-orange-900/40 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-orange-400 font-mono text-sm">{searchedReport.id}</span>
                    <Badge variant={searchedReport.status === "Missing" ? "destructive" : "success"} className="text-[9px]">
                      {searchedReport.status}
                    </Badge>
                  </div>
                  <p className="font-semibold text-zinc-200 mt-1">
                    {searchedReport.personName} ({searchedReport.age} yrs, {searchedReport.gender})
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Last Seen: {searchedReport.lastSeenLocation} ({searchedReport.lastSeenTime}) • Contact: {searchedReport.contactPerson} ({searchedReport.contactPhone})
                  </p>
                </div>
                <button
                  onClick={() => setSearchedReport(null)}
                  className="text-[10px] text-zinc-400 hover:text-zinc-200 underline"
                >
                  Clear Result
                </button>
              </div>
            )}

            {searchError && (
              <div className="p-3 bg-red-950/20 border-b border-red-900/40 text-xs text-red-300 flex justify-between items-center">
                <span>{searchError}</span>
                <button onClick={() => setSearchError(null)} className="text-[10px] text-red-400 hover:underline">Dismiss</button>
              </div>
            )}
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs uppercase text-zinc-400">Ticket ID</TableHead>
                      <TableHead className="text-xs uppercase text-zinc-400">Name</TableHead>
                      <TableHead className="text-xs uppercase text-zinc-400">Age</TableHead>
                      <TableHead className="text-xs uppercase text-zinc-400">Status</TableHead>
                      <TableHead className="text-xs uppercase text-zinc-400">Last Seen</TableHead>
                      <TableHead className="text-xs uppercase text-zinc-400">Created</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reports.map((report) => {
                      // Map state to colors
                      // Missing -> OPEN, Found -> RESOLVED
                      const displayStatus = report.status === "Missing" ? "OPEN" : "RESOLVED";
                      const statusVariant = report.status === "Missing" ? "destructive" : "success";
                      
                      return (
                        <TableRow key={report.id} className="hover:bg-zinc-850/40">
                          <TableCell className="font-mono text-xs font-semibold text-zinc-300">
                            {report.id}
                          </TableCell>
                          <TableCell className="font-semibold text-zinc-100 text-xs">
                            {report.personName.split(" (")[0]}
                          </TableCell>
                          <TableCell className="text-zinc-300 text-xs">{report.age}</TableCell>
                          <TableCell>
                            <Badge variant={statusVariant} className="text-[9px] px-2 py-0.5 tracking-wider font-extrabold">
                              {displayStatus}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-zinc-400 text-xs truncate max-w-[150px]" title={report.lastSeenLocation}>
                            {report.lastSeenLocation}
                          </TableCell>
                          <TableCell className="text-zinc-500 text-[10px] font-mono">
                            {new Date(report.reportedAt).toLocaleTimeString("en-US", { hour12: false, hour: '2-digit', minute: '2-digit' })}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Right Column: Panels */}
        <div className="space-y-6">
          
          {/* Section 1: Recent Emergency Distress Reports */}
          <Card className="border border-zinc-850 bg-zinc-900 shadow-xl overflow-hidden">
            <CardHeader className="border-b border-zinc-850 p-5 bg-zinc-900/50 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertOctagon className="h-4 w-4 text-red-500 animate-pulse" />
                <CardTitle className="text-xs font-black uppercase text-white tracking-widest">
                  Distress Broadcasts
                </CardTitle>
              </div>
              <span className="text-[9px] font-extrabold text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">
                1 Alert
              </span>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              
              <div className="p-4 bg-red-950/20 border border-red-900/40 rounded-xl space-y-2 relative overflow-hidden group">
                <div className="absolute right-0 top-0 h-1 bg-red-500 w-full"></div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black uppercase text-red-400 tracking-wider">
                    Medical Distress Beacon
                  </span>
                  <span className="text-[9px] font-mono text-zinc-500">2m ago</span>
                </div>
                <p className="text-xs text-zinc-200 leading-normal">
                  Warkari pilgrim reported severe heat exhaustion near Hadapsar halt segment. Coordinating with Ambulance #12.
                </p>
                <div className="flex items-center gap-2 pt-2 border-t border-red-950/30 justify-between">
                  <span className="text-[10px] text-zinc-500 font-bold">Location: HADAPSAR SECTOR 3</span>
                  <button className="text-[9px] font-bold text-red-400 hover:text-red-300 hover:underline">
                    Dispatch Team &rarr;
                  </button>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* Section 2: Command Center System Logs */}
          <Card className="border border-zinc-850 bg-zinc-900 shadow-xl overflow-hidden">
            <CardHeader className="border-b border-zinc-850 p-5 bg-zinc-900/50 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-orange-500" />
                <CardTitle className="text-xs font-black uppercase text-white tracking-widest">
                  Operational Logs
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-5 space-y-4 max-h-[300px] overflow-y-auto">
              {[
                { time: "13:42", msg: "Amb-12 status set to ACTIVE after patient transfer.", type: "system" },
                { time: "13:30", msg: "Sant Tukaram Palkhi GPS sync successfully validated.", type: "gps" },
                { time: "12:15", msg: "New Missing person report Datatraya Chopade created.", type: "missing" },
                { time: "11:04", msg: "Distress resolved: Dnyaneshwar Babar marked as FOUND.", type: "resolve" },
              ].map((log, idx) => (
                <div key={idx} className="flex gap-3 text-xs leading-normal border-b border-zinc-850 pb-3 last:border-0 last:pb-0">
                  <span className="text-[10px] font-mono text-zinc-500 font-bold mt-0.5">{log.time}</span>
                  <div>
                    <p className="text-zinc-300 text-xs">{log.msg}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Section 3: Subsystems Connectivity */}
          <Card className="border border-zinc-850 bg-zinc-900 shadow-xl overflow-hidden">
            <CardHeader className="border-b border-zinc-850 p-5 bg-zinc-900/50">
              <CardTitle className="text-xs font-black uppercase text-white tracking-widest flex items-center gap-2">
                <Signal className="h-4 w-4 text-blue-400" />
                <span>Gateways & Subsystems</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-5 space-y-3">
              {[
                { name: "Live GPS Streams", status: "Nominal", variant: "success" },
                { name: "FastAPI Sync Gateway", status: "Nominal", variant: "success" },
                { name: "TTS/STT Voice Agent", status: "Nominal", variant: "success" },
                { name: "PWA Offline Caches", status: "Synced", variant: "info" }
              ].map((sub, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs py-1">
                  <span className="text-zinc-400 font-medium">{sub.name}</span>
                  <Badge variant={sub.variant as "success" | "info"} className="text-[9px] font-extrabold uppercase px-2 py-0.5">
                    {sub.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

        </div>

      </div>

    </div>
  );
}
