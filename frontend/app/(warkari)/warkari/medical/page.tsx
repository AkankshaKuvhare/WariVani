"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useGeolocation } from "../../../../hooks/useGeolocation";
import { useNearbyFacilities, useFacilities } from "../../../../hooks/useFacilities";
import { Button } from "../../../../components/ui/button";
import { Card, CardContent } from "../../../../components/ui/card";
import { Badge } from "../../../../components/ui/badge";
import { ArrowLeft, Search, Hospital, Phone, MapPin } from "lucide-react";

// Dynamically import Leaflet map
const WariMap = dynamic(
  () => import("../../../../components/maps/WariMap"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[250px] bg-zinc-100 rounded-3xl flex flex-col items-center justify-center gap-3 border">
        <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-zinc-500 font-bold">वैद्यकीय नकाशा लोड होत आहे...</p>
      </div>
    ),
  }
);

export default function WarkariMedicalPage() {
  const [searchQuery, setSearchQuery] = useState("");

  // Use browser geolocation
  const { coords, loading: geoLoading, denied } = useGeolocation();

  // If geolocation permission is denied, fall back to fetching ALL clinics, otherwise fetch nearby
  const showAll = denied;
  const latVal = coords ? coords.lat : (showAll ? null : 18.512); // Hadapsar fallback coordinates
  const lngVal = coords ? coords.lng : (showAll ? null : 73.930);

  const { data: nearbyClinics, isLoading: nearbyLoading } = useNearbyFacilities(
    latVal,
    lngVal,
    5.0,
    "MedicalCamp"
  );

  const { data: allClinics, isLoading: allLoading } = useFacilities();

  // Merge datasets depending on permission fallback
  const clinics = showAll
    ? allClinics.filter((f) => f.type === "FirstAidCamp" || f.type === "Hospital" || f.type === "Ambulance")
    : nearbyClinics;

  const isLoading = showAll ? allLoading : (nearbyLoading || geoLoading);

  // Filter clinics based on query
  const filteredClinics = useMemo(() => {
    return clinics.filter(
      (c) =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [clinics, searchQuery]);

  const handleViewOnMap = (lat: number, lng: number) => {
    console.log("Navigating map center to clinic coordinates:", lat, lng);
    // Smooth scroll down to the map element
    const mapElement = document.getElementById("medical-map-section");
    if (mapElement) {
      mapElement.scrollIntoView({ behavior: "smooth" });
    }
  };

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
          <h3 className="text-lg font-black text-secondary dark:text-white leading-none">वैद्यकीय सेवा केंद्र</h3>
          <p className="text-[10px] text-muted-foreground font-semibold mt-1">Medical Centers & Camps</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 h-4.5 w-4.5 text-zinc-400" />
        <input
          type="text"
          placeholder="गाव, सेवा किंवा शिबिर शोधा (Search clinic or landmark)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-white dark:bg-zinc-900 border-2 border-zinc-200 dark:border-zinc-800 rounded-2xl py-3 pl-11 pr-4 text-xs text-secondary placeholder-zinc-450 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm"
        />
      </div>

      {/* Clinics list */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground px-1 flex items-center justify-between">
          <span>जवळचे वैद्यकीय मदत कक्ष / Clinics Nearby</span>
          <span className="text-[10px] text-primary">{filteredClinics.length} Centers</span>
        </h4>

        {isLoading ? (
          <div className="text-center py-10 text-zinc-400 text-xs font-bold">
            शोधत आहे (Locating nearby medical centers)...
          </div>
        ) : filteredClinics.length === 0 ? (
          <div className="text-center py-10 bg-white dark:bg-zinc-900 rounded-3xl border text-muted-foreground text-xs font-medium">
            मदत केंद्र सापडले नाही (No centers matching your search).
          </div>
        ) : (
          <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
            {filteredClinics.map((clinic) => {
              const statusVariant = clinic.status === "Active" ? "success" : clinic.status === "Busy" ? "warning" : "default";
              
              return (
                <Card key={clinic.id} className="border border-zinc-150 dark:border-zinc-800 shadow-sm relative overflow-hidden group">
                  <div className="absolute top-0 left-0 w-1 bg-red-650 h-full"></div>
                  <CardContent className="p-5 flex flex-col justify-between gap-3">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-3">
                        <div className="p-2 bg-red-50 text-red-600 rounded-xl h-10 w-10 flex items-center justify-center shrink-0">
                          <Hospital className="h-5 w-5" />
                        </div>
                        <div>
                          <h5 className="font-extrabold text-secondary dark:text-white text-xs">
                            {clinic.name}
                          </h5>
                          <p className="text-[10px] text-muted-foreground mt-0.5 font-semibold">
                            {clinic.type === "FirstAidCamp" ? "प्रथम उपचार शिबिर" : "ग्रामीण रुग्णालय"}
                          </p>
                        </div>
                      </div>
                      
                      {/* Distance tag */}
                      <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-450 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {clinic.distance} KM
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 py-2 border-y text-[10px] text-zinc-550">
                      <div>
                        <span className="block text-zinc-400 font-medium">Beds Avail</span>
                        <strong className="text-secondary dark:text-zinc-200 text-xs font-black">{clinic.bedsAvailable} Beds</strong>
                      </div>
                      <div>
                        <span className="block text-zinc-400 font-medium">Doctors</span>
                        <strong className="text-secondary dark:text-zinc-200 text-xs font-black">{clinic.doctorsAvailable} Docs</strong>
                      </div>
                      <div>
                        <span className="block text-zinc-400 font-medium">Status</span>
                        <Badge variant={statusVariant} className="text-[8px] px-1.5 py-0.2 tracking-wider font-extrabold mt-0.5">
                          {clinic.status}
                        </Badge>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center justify-between gap-3 mt-1">
                      <a
                        href={`tel:${clinic.contactNo}`}
                        className="flex items-center gap-1.5 text-xs text-zinc-550 hover:text-primary font-bold"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        <span>Call Support</span>
                      </a>
                      
                      <Button
                        onClick={() => handleViewOnMap(clinic.lat, clinic.lng)}
                        variant="outline"
                        size="sm"
                        className="rounded-xl border-primary text-primary hover:bg-orange-50 font-bold text-[11px]"
                      >
                        <MapPin className="h-3.5 w-3.5 mr-1" />
                        <span>View on Map</span>
                      </Button>
                    </div>

                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Map display at bottom */}
      <Card id="medical-map-section" className="border border-zinc-250 shadow-md overflow-hidden rounded-3xl">
        <div className="p-4 bg-zinc-50 border-b flex items-center justify-between text-xs font-bold text-secondary">
          <span>वैद्यकीय नकाशा (Medical Clinic Markers)</span>
          <span className="text-[10px] text-muted-foreground font-semibold">Center: Hadapsar Area</span>
        </div>
        <div className="h-[260px] relative">
          <WariMap
            palkhis={[]}
            facilities={clinics}
            routeStops={[]}
            lightMode={true}
          />
        </div>
      </Card>

    </div>
  );
}
