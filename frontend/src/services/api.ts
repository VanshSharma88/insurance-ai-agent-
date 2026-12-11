import axios from "axios";
import type {
  BackendHealth,
  ClaimHistoryRecord,
  ClaimResponse,
  DashboardData,
  UploadPolicyResponse,
} from "../types/dashboard";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
});

export async function fetchHealth(): Promise<BackendHealth> {
  const { data } = await api.get<BackendHealth>("/");
  return data;
}

export async function fetchDashboard(userId: string): Promise<DashboardData> {
  const { data } = await api.get<DashboardData>("/dashboard", {
    headers: { "X-User-Id": userId },
  });
  return data;
}

export async function fetchHistory(userId: string): Promise<ClaimHistoryRecord[]> {
  const { data } = await api.get<ClaimHistoryRecord[]>("/claims/history", {
    headers: { "X-User-Id": userId },
  });
  return data;
}

export async function adjudicateClaim(
  claim: string,
  userId: string
): Promise<ClaimResponse> {
  const { data } = await api.post<ClaimResponse>(
    "/claim",
    { claim },
    {
      headers: { "X-User-Id": userId },
    }
  );
  return data;
}

export async function uploadPolicyFile(
  file: File,
  userId: string,
  onProgress?: (percent: number) => void
): Promise<UploadPolicyResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await api.post<UploadPolicyResponse>("/upload-policy", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      "X-User-Id": userId,
    },
    onUploadProgress(progressEvent) {
      if (!progressEvent.total || !onProgress) return;
      const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      onProgress(percent);
    },
  });

  return data;
}

export default api;
