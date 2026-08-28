import api from "./api";
import { FacilityResponse } from "../types/api/facility";
import { mapFacilitiesList } from "./mappers/facilityMapper";
import { MedicalFacility } from "../types";

export const facilityService = {
  /**
   * Fetch list of all active facilities.
   */
  async getFacilities(): Promise<MedicalFacility[]> {
    const response = await api.get<FacilityResponse[]>("/facilities");
    return mapFacilitiesList(response.data);
  },

  /**
   * Fetch nearby facilities utilizing PostGIS radius queries.
   */
  async getNearbyFacilities(
    lat: number,
    lng: number,
    radiusKm: number = 5.0,
    type?: string
  ): Promise<MedicalFacility[]> {
    const params: Record<string, any> = { lat, lng, radius_km: radiusKm };
    if (type) {
      params.type = type;
    }
    const response = await api.get<FacilityResponse[]>("/facilities/nearby", { params });
    return mapFacilitiesList(response.data);
  },

  // Backwards compatibility aliases for existing page components
  async getMedicalFacilities(): Promise<MedicalFacility[]> {
    return this.getFacilities();
  },

  async getNearbyMedical(lat: number, lng: number, radiusKm: number = 5.0): Promise<MedicalFacility[]> {
    return this.getNearbyFacilities(lat, lng, radiusKm, "MedicalCamp");
  },
};
