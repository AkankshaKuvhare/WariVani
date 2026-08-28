import api from "./api";
import { MissingPersonCreate, MissingPersonUpdate, MissingPersonResponse } from "../types/api/missingPerson";
import { mapMissingResponseToUI, mapMissingReportsList } from "./mappers/missingMapper";
import { MissingReport } from "../types";

export const missingPersonService = {
  /**
   * Fetch all missing person reports.
   */
  async getMissingReports(): Promise<MissingReport[]> {
    const response = await api.get<MissingPersonResponse[]>("/missing-person");
    return mapMissingReportsList(response.data);
  },

  /**
   * Fetch a specific missing report by ticket ID.
   */
  async getMissingReportByTicket(ticketId: string): Promise<MissingReport> {
    const response = await api.get<MissingPersonResponse>(`/missing-person/${ticketId}`);
    return mapMissingResponseToUI(response.data);
  },

  /**
   * Register a new missing person report, sending channel tags.
   */
  async createMissingReport(data: MissingPersonCreate, sourceChannel: string = "Web"): Promise<MissingReport> {
    const response = await api.post<MissingPersonResponse>("/missing-person", data, {
      headers: {
        "X-Source-Channel": sourceChannel,
      },
    });
    return mapMissingResponseToUI(response.data);
  },

  /**
   * Transition status flags (e.g. Found) for a missing report.
   */
  async updateMissingReportStatus(
    ticketId: string,
    status: "Missing" | "Found" | "In Progress",
    sourceChannel: string = "Web"
  ): Promise<MissingReport> {
    const data: MissingPersonUpdate = { status };
    const response = await api.patch<MissingPersonResponse>(`/missing-person/${ticketId}`, data, {
      headers: {
        "X-Source-Channel": sourceChannel,
      },
    });
    return mapMissingResponseToUI(response.data);
  },
};
