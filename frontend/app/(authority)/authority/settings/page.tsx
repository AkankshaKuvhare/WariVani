"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Settings } from "lucide-react";
import { Button } from "../../../../components/ui/button";

export default function AuthoritySettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/authority">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-zinc-400 hover:text-zinc-100 rounded-full hover:bg-zinc-800">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h3 className="text-lg font-bold text-zinc-100">Control Room Configuration (नियंत्रण कक्ष सेटिंग्ज)</h3>
      </div>

      <div className="bg-zinc-900 border border-zinc-850 rounded-3xl p-8 flex flex-col items-center justify-center text-center py-20 gap-4">
        <div className="h-16 w-16 bg-zinc-800 text-zinc-400 rounded-full flex items-center justify-center animate-pulse">
          <Settings className="h-8 w-8" />
        </div>
        <div>
          <h4 className="font-extrabold text-zinc-100 text-md">Configuration Panel Loading...</h4>
          <p className="text-xs text-zinc-400 mt-2 max-w-sm mx-auto">
            Config panel to adjust geofencing thresholds, emergency broadcast configurations, and PWA system updates will be fully functional in Phase 2.
          </p>
        </div>
      </div>
    </div>
  );
}
