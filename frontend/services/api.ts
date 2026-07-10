import axios from "axios";

import type {
  ActionItem,
  ActionItemCreatePayload,
  ActionItemUpdatePayload,
  MeetingCreatePayload,
  MeetingDetail,
  MeetingFilters,
  MeetingListItem,
  MeetingUpdatePayload,
  Summary,
  TranscriptSegment,
} from "@/types/meeting";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8001";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await apiClient.get<{ status: string }>("/health");
    return response.data.status === "ok";
  } catch {
    return false;
  }
}

export async function getMeetings(
  filters: MeetingFilters = {}
): Promise<MeetingListItem[]> {
  const response = await apiClient.get<MeetingListItem[]>("/meetings", {
    params: filters,
  });
  return response.data;
}

export async function getMeeting(id: number): Promise<MeetingDetail> {
  const response = await apiClient.get<MeetingDetail>(`/meetings/${id}`);
  return response.data;
}

export async function createMeeting(
  payload: MeetingCreatePayload
): Promise<MeetingDetail> {
  const response = await apiClient.post<MeetingDetail>("/meetings", payload);
  return response.data;
}

export async function updateMeeting(
  id: number,
  payload: MeetingUpdatePayload
): Promise<MeetingDetail> {
  const response = await apiClient.put<MeetingDetail>(`/meetings/${id}`, payload);
  return response.data;
}

export async function deleteMeeting(id: number): Promise<void> {
  await apiClient.delete(`/meetings/${id}`);
}

export async function getTranscript(
  meetingId: number
): Promise<TranscriptSegment[]> {
  const response = await apiClient.get<TranscriptSegment[]>(
    `/meetings/${meetingId}/transcript`
  );
  return response.data;
}

export async function getSummary(meetingId: number): Promise<Summary> {
  const response = await apiClient.get<Summary>(
    `/meetings/${meetingId}/summary`
  );
  return response.data;
}

export async function createActionItem(
  meetingId: number,
  payload: ActionItemCreatePayload
): Promise<ActionItem> {
  const response = await apiClient.post<ActionItem>(
    `/meetings/${meetingId}/action-items`,
    payload
  );
  return response.data;
}

export async function updateActionItem(
  actionItemId: number,
  payload: ActionItemUpdatePayload
): Promise<ActionItem> {
  const response = await apiClient.put<ActionItem>(
    `/action-items/${actionItemId}`,
    payload
  );
  return response.data;
}

export async function deleteActionItem(actionItemId: number): Promise<void> {
  await apiClient.delete(`/action-items/${actionItemId}`);
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (error.response?.status === 404) {
      return "The requested resource was not found.";
    }
    if (!error.response) {
      return "Unable to reach the server. Please ensure the backend is running.";
    }
    return "Something went wrong while communicating with the server.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "An unexpected error occurred.";
}
