import api from "./api";
import { PalkhiResponse } from "../types/api/palkhi";
import { mapPalkhisList } from "./mappers/palkhiMapper";
import { PalkhiLocation } from "../types";

export const palkhiService = {
  /**
   * Fetches current telemetry positions for all active Palkhis.
   */
  async getCurrentPalkhis(): Promise<PalkhiLocation[]> {
    const response = await api.get<PalkhiResponse[]>("/palkhi/current");
    return mapPalkhisList(response.data);
  },

  // Backwards compatibility alias for existing page components
  async getPalkhis(): Promise<PalkhiLocation[]> {
    return this.getCurrentPalkhis();
  },
};
