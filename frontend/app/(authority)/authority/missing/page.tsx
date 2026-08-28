"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useMissingReports, useUpdateMissingReportStatus } from "../../../../hooks/useMissingPersons";
import { ArrowLeft, Search, ShieldAlert, CheckCircle, RefreshCw, AlertCircle, Phone } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../../../components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../../../components/ui/table";
import { Badge } from "../../../../components/ui/badge";

export default function AuthorityMissingPage() {
  const { data: reports, isLoading, refetch, isFetching } = useMissingReports();
  const updateStatusMutation = useUpdateMissingReportStatus();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredReports = useMemo(() => {
    return reports.filter(
      (r) =>
        r.personName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        r.lastSeenLocation.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [reports, searchQuery]);

  const handleToggleStatus = async (ticketId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "Found" ? "Missing" : "Found";
    try {
      await updateStatusMutation.mutateAsync({
        ticketId,
        status: nextStatus,
        source: "ControlRoom",
      });
    } catch (error) {
      console.error("Failed to update status for ticket:", ticketId, error);
    }
  };

  if (isLoading && reports.length === 0) {
    return (
      <div className="min-h-[70vh] w-full flex flex-col items-center justify-center gap-4 text-zinc-400">
        <div className="h-12 w-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold tracking-wider font-mono">Retrieving reports registry...</p>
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
            <h3 className="text-lg font-black text-white leading-none">Search & Rescue Console (हरवलेले व्यक्ती डेटाबेस)</h3>
            <p className="text-[10px] text-zinc-400 font-semibold mt-1">Resolve and update reported pilgrim missing person tickets</p>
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

      {/* Search and Filters */}
      <Card className="border border-zinc-850 bg-zinc-900 shadow-xl">
        <CardContent className="p-5 flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full">
            <Search className="absolute left-4 top-3.5 h-4.5 w-4.5 text-zinc-550" />
            <input
              type="text"
              placeholder="Search by ticket ID, person name, or last seen stand..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-955 border border-zinc-850 rounded-2xl py-3 pl-11 pr-4 text-xs text-white placeholder-zinc-550 focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-transparent transition-all"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0 text-xs font-bold text-zinc-400">
            <span>Total cases:</span>
            <Badge variant="outline" className="bg-zinc-950 text-white border-zinc-800">
              {filteredReports.length} Active
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="border border-zinc-850 bg-zinc-900 shadow-xl overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-zinc-955/40 border-b border-zinc-850">
                <TableRow>
                  <TableHead className="text-xs uppercase text-zinc-450">Ticket ID</TableHead>
                  <TableHead className="text-xs uppercase text-zinc-450">Person Info</TableHead>
                  <TableHead className="text-xs uppercase text-zinc-450">Reporter Contacts</TableHead>
                  <TableHead className="text-xs uppercase text-zinc-450">Last Seen Location</TableHead>
                  <TableHead className="text-xs uppercase text-zinc-450">Status</TableHead>
                  <TableHead className="text-xs uppercase text-zinc-450 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReports.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-20 text-xs text-zinc-500 font-bold">
                      No reported cases matching query.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReports.map((report) => {
                    const isFound = report.status === "Found";
                    const statusVariant = isFound ? "success" : "destructive";
                    const isUpdating = updateStatusMutation.isPending && updateStatusMutation.variables?.ticketId === report.id;

                    return (
                      <TableRow key={report.id} className="hover:bg-zinc-850/20 border-b border-zinc-850 last:border-0">
                        {/* Column 1: Ticket ID */}
                        <TableCell className="font-mono text-xs text-zinc-300 font-extrabold">
                          {report.id}
                        </TableCell>
                        
                        {/* Column 2: Person Info */}
                        <TableCell className="max-w-[200px]">
                          <div className="space-y-1">
                            <strong className="text-zinc-100 text-xs font-black block">{report.personName}</strong>
                            <div className="text-[10px] text-zinc-400 font-semibold space-x-1.5">
                              <span>Age: {report.age}</span>
                              <span>•</span>
                              <span>Gender: {report.gender}</span>
                            </div>
                            <p className="text-[9px] text-zinc-500 leading-relaxed max-w-[180px] font-medium" title={report.description}>
                              {report.description}
                            </p>
                          </div>
                        </TableCell>

                        {/* Column 3: Reporter Contacts */}
                        <TableCell>
                          <div className="space-y-1 text-xs">
                            <span className="text-zinc-200 block">{report.contactPerson}</span>
                            <a href={`tel:${report.contactPhone}`} className="text-[10px] text-zinc-455 hover:text-orange-500 flex items-center gap-1 font-mono font-bold mt-1">
                              <Phone className="h-3 w-3" />
                              <span>{report.contactPhone}</span>
                            </a>
                          </div>
                        </TableCell>

                        {/* Column 4: Last Seen Location */}
                        <TableCell className="max-w-[150px]">
                          <div className="space-y-1">
                            <span className="text-xs text-zinc-300 font-bold block">{report.lastSeenLocation}</span>
                            <span className="text-[9px] text-zinc-550 block font-mono">
                              {new Date(report.reportedAt).toLocaleString()}
                            </span>
                          </div>
                        </TableCell>

                        {/* Column 5: Status Badge */}
                        <TableCell>
                          <Badge variant={statusVariant} className="text-[9px] px-2 py-0.5 font-black uppercase tracking-wider">
                            {isFound ? "RESOLVED" : "OPEN"}
                          </Badge>
                        </TableCell>

                        {/* Column 6: Action Button */}
                        <TableCell className="text-right">
                          <Button
                            onClick={() => handleToggleStatus(report.id, report.status)}
                            disabled={isUpdating}
                            variant={isFound ? "outline" : "default"}
                            className={`rounded-xl text-[10px] font-bold px-3 py-1.5 ${
                              isFound
                                ? "border-zinc-800 hover:bg-zinc-800 text-zinc-400 bg-transparent"
                                : "bg-emerald-600 hover:bg-emerald-700 text-white border-transparent"
                            }`}
                          >
                            {isUpdating ? (
                              <RefreshCw className="h-3 w-3 animate-spin" />
                            ) : isFound ? (
                              "Reopen Case"
                            ) : (
                              "Mark as Found"
                            )}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
