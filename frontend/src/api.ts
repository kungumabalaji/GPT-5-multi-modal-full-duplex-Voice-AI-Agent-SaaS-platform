// All calls from the dashboard to the MindSpeak backend.
import {
  agentToApi,
  toAgent,
  toBusiness,
  toCall,
  toCallDetail,
  toMember,
  type Agent,
  type ApiAgent,
  type ApiCall,
  type ApiCallDetail,
  type ApiTenant,
  type ApiUser,
} from "./data";

// Production builds must set VITE_API_BASE_URL (vite.config.ts stops the build
// if it is missing). The localhost fallback is only for `npm run dev`.
export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? "http://localhost:8000/api/v1" : "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new Error(`Can't reach the backend at ${API_BASE_URL}. Is it running?`);
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const detail =
      typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string"
        ? body.detail
        : `Request failed (HTTP ${response.status})`;
    throw new Error(detail);
  }
  return body as T;
}

const post = (path: string, body: unknown) =>
  request<unknown>(path, { method: "POST", body: JSON.stringify(body) });

export const api = {
  async tenants() {
    const rows = await request<ApiTenant[]>("/tenants");
    return rows.map(toBusiness);
  },
  async users() {
    const rows = await request<ApiUser[]>("/users");
    return rows.map(toMember);
  },
  async agents(tenantId: string) {
    const rows = await request<ApiAgent[]>(`/agents/?tenant_id=${encodeURIComponent(tenantId)}`);
    return rows.map(toAgent);
  },
  async createAgent(agent: Agent, tenantId: string, userId: string) {
    const query = `tenant_id=${encodeURIComponent(tenantId)}&created_by=${encodeURIComponent(userId)}`;
    const row = await request<ApiAgent>(`/agents/?${query}`, {
      method: "POST",
      body: JSON.stringify(agentToApi(agent)),
    });
    return toAgent(row);
  },
  async updateAgent(agent: Agent, status?: "draft" | "published") {
    const row = await request<ApiAgent>(`/agents/${agent.id}`, {
      method: "PUT",
      body: JSON.stringify({ ...agentToApi(agent), ...(status ? { status } : {}) }),
    });
    return toAgent(row);
  },
  async calls(tenantId: string) {
    const rows = await request<ApiCall[]>(`/calls/?tenant_id=${encodeURIComponent(tenantId)}`);
    return rows.map(toCall);
  },
  async call(callId: string) {
    return toCallDetail(await request<ApiCallDetail>(`/calls/${callId}`));
  },
  async startCall(agentId: string) {
    return (await post("/calls/start", { agent_id: agentId })) as ApiCall;
  },
  addTranscript(callId: string, speaker: "user" | "agent", message: string) {
    return post(`/calls/${callId}/transcripts`, { speaker, message });
  },
  async uploadRecording(callId: string, audio: Blob, durationSeconds: number) {
    // Raw audio in the body; the type (webm/mp4/ogg) goes in Content-Type
    const response = await fetch(
      `${API_BASE_URL}/calls/${callId}/recording?duration_seconds=${Math.round(durationSeconds)}`,
      { method: "POST", headers: { "Content-Type": audio.type }, body: audio },
    );
    if (!response.ok) {
      // Use the backend's own explanation when it gives one
      const body: unknown = await response.json().catch(() => null);
      const detail =
        typeof body === "object" && body !== null && "detail" in body && typeof body.detail === "string"
          ? body.detail
          : `HTTP ${response.status}`;
      throw new Error(detail);
    }
  },
  endCall(callId: string, status: "completed" | "failed", keepalive = false) {
    return request<unknown>(`/calls/${callId}/end`, {
      method: "POST",
      body: JSON.stringify({ status }),
      keepalive,
    });
  },
};
