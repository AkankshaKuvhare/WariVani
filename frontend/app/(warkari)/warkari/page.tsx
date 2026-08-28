"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, HeartHandshake, UserRoundSearch, Map, ArrowRight } from "lucide-react";

export default function WarkariDashboard() {
  const cards = [
    {
      name: "📍 पालखी ट्रॅकिंग",
      label: "Track Palkhi",
      description: "पालखी कुठे आहे ते पहा (Track live location of Palkhis)",
      path: "/warkari/palkhi",
      icon: MapPin,
      borderColor: "border-orange-200 hover:border-orange-500",
      bgColor: "bg-orange-50/50 dark:bg-orange-950/20",
      iconColor: "text-orange-600 dark:text-orange-450",
    },
    {
      name: "🏥 आरोग्य सेवा केंद्र",
      label: "Find Medical Camp",
      description: "जवळचे डॉक्टर आणि रुग्णवाहिका (Find nearest clinics & ambulances)",
      path: "/warkari/medical",
      icon: HeartHandshake,
      borderColor: "border-red-100 hover:border-red-500",
      bgColor: "bg-red-50/30 dark:bg-red-950/10",
      iconColor: "text-red-600 dark:text-red-400",
    },
    {
      name: "👤 हरवलेले व्यक्ती नोंदणी",
      label: "Report Missing Person",
      description: "हरवलेल्या नातेवाईकांची माहिती द्या (Report and search missing relatives)",
      path: "/warkari/report-missing",
      icon: UserRoundSearch,
      borderColor: "border-blue-150 hover:border-blue-500",
      bgColor: "bg-blue-50/30 dark:bg-blue-950/15",
      iconColor: "text-blue-600 dark:text-blue-450",
    },
    {
      name: "🗺️ वारी मार्ग व विसावा",
      label: "View Wari Route",
      description: "पुढील मुक्काम आणि विसावा ठिकाणे (View route plan and halts)",
      path: "/warkari/route",
      icon: Map,
      borderColor: "border-emerald-200 hover:border-emerald-500",
      bgColor: "bg-emerald-50/30 dark:bg-emerald-950/10",
      iconColor: "text-emerald-600 dark:text-emerald-450",
    },
  ];

  return (
    <div className="space-y-8 select-none">
      
      {/* Devotional Greeting Header */}
      <div className="text-center py-6 px-4 bg-gradient-to-br from-orange-500 to-amber-500 rounded-3xl text-white shadow-xl border border-orange-400">
        <motion.h2 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="text-3xl font-black tracking-wide"
        >
          राम कृष्ण हरी 🙏
        </motion.h2>
        <p className="text-sm font-extrabold mt-1 tracking-wide uppercase opacity-95">
          Welcome to WariVaani
        </p>
        <p className="text-xs text-orange-50 mt-3 max-w-xs mx-auto leading-relaxed font-semibold">
          वारीतील भाविकांच्या माहिती आणि सुरक्षेसाठी सेवा. खालील बटणावर स्पर्श करा.
        </p>
      </div>

      {/* Large Touch Target Action Cards */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1">
          मुख्य सेवा / Choose Service
        </h3>
        
        <div className="grid grid-cols-1 gap-4">
          {cards.map((card, idx) => {
            const Icon = card.icon;
            
            return (
              <motion.div
                key={card.path}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1, duration: 0.3 }}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                <Link
                  href={card.path}
                  className={`flex items-center justify-between p-6 bg-white dark:bg-zinc-900 border-2 rounded-3xl transition-all shadow-sm active:shadow-md ${card.borderColor} ${card.bgColor} cursor-pointer min-h-[105px]`}
                >
                  <div className="flex items-center gap-5">
                    {/* Giant touch icon for elder usability */}
                    <div className={`p-4 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm ${card.iconColor}`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-black text-secondary dark:text-white text-md tracking-tight">
                        {card.name}
                      </h4>
                      <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">
                        {card.description}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground/60 shrink-0" />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quick Helpline Support */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 rounded-3xl p-5 flex items-center justify-between shadow-sm">
        <div>
          <h5 className="font-bold text-xs text-zinc-500">Emergency Helpline</h5>
          <p className="text-md font-black text-red-650 mt-1 dark:text-red-405">+91 20 26123456</p>
        </div>
        <a 
          href="tel:+912026123456" 
          className="px-4 py-2.5 bg-red-600 text-white rounded-2xl text-xs font-black hover:bg-red-500 transition-colors"
        >
          Call Emergency
        </a>
      </div>

    </div>
  );
}
