// Types used by the dashboard, and converters from the backend's format.
// There is no sample data in this file: everything comes from the API.

export type Business = {
  id: string;
  name: string;
  initials: string;
  tone: string;
};

export type AgentType = "Voice" | "Text chat" | "Text-to-SQL";
export type AgentStatus = "Published" | "Draft" | "Archived";

export type Agent = {
  /** Empty string for an agent that has not been saved yet */
  id: string;
  businessId: string;
  name: string;
  description: string;
  type: AgentType;
  status: AgentStatus;
  language: string;
  version: number;
  model: string;
  voice: string;
  instructions: string;
};

export type CallRecord = {
  id: string;
  agentId: string;
  agent: string;
  caller: string;
  initials: string;
  startedAt: Date | null;
  time: string;
  durationSeconds: number | null;
  duration: string;
  direction: "Inbound" | "Outbound";
  status: "Completed" | "In progress" | "Failed";
  messageCount: number;
};

export type TranscriptLine = {
  id: string;
  speaker: "user" | "agent";
  message: string;
  createdAt: Date;
};

export type CallDetail = CallRecord & {
  transcripts: TranscriptLine[];
  summary: { summary: string; outcome: string | null; sentiment: string | null } | null;
  recording: { recording_url: string; format: string | null } | null;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  initials: string;
};

export const languages = [
  { code: "en-GB", label: "English (UK)" },
  { code: "en-US", label: "English (US)" },
  { code: "es-ES", label: "Spanish" },
  { code: "fr-FR", label: "French" },
  { code: "de-DE", label: "German" },
];

export function languageLabel(code: string): string {
  return languages.find((item) => item.code === code)?.label ?? code;
}

// ---------- Converters ----------

const tones = ["mint", "blue", "purple"];

export function initialsOf(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return (words.slice(0, 2).map((word) => word[0]).join("") || "?").toUpperCase();
}

export type ApiTenant = { id: string; name: string; slug: string };
export type ApiUser = { id: string; email: string; full_name: string };
export type ApiAgent = {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  agent_type: "voice" | "text_chat" | "text_to_sql";
  model: string;
  voice: string | null;
  system_prompt: string;
  language: string;
  status: "draft" | "published" | "archived";
  version: number;
};
export type ApiCall = {
  id: string;
  agent_id: string;
  agent_name: string | null;
  direction: string;
  caller_number: string | null;
  status: string;
  started_at: string | null;
  duration_seconds: number | null;
  message_count: number;
  created_at: string;
};
export type ApiCallDetail = ApiCall & {
  transcripts: { id: string; speaker: string; message: string; created_at: string }[];
  summary: CallDetail["summary"];
  recording: CallDetail["recording"];
};

export function toBusiness(tenant: ApiTenant, index: number): Business {
  return { id: tenant.id, name: tenant.name, initials: initialsOf(tenant.name), tone: tones[index % tones.length] };
}

export function toMember(user: ApiUser): TeamMember {
  return { id: user.id, name: user.full_name, email: user.email, initials: initialsOf(user.full_name) };
}

const typeFromApi: Record<ApiAgent["agent_type"], AgentType> = {
  voice: "Voice",
  text_chat: "Text chat",
  text_to_sql: "Text-to-SQL",
};
const typeToApi: Record<AgentType, ApiAgent["agent_type"]> = {
  Voice: "voice",
  "Text chat": "text_chat",
  "Text-to-SQL": "text_to_sql",
};
const statusFromApi: Record<ApiAgent["status"], AgentStatus> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export function toAgent(agent: ApiAgent): Agent {
  return {
    id: agent.id,
    businessId: agent.tenant_id,
    name: agent.name,
    description: agent.description ?? "",
    type: typeFromApi[agent.agent_type] ?? "Voice",
    status: statusFromApi[agent.status] ?? "Draft",
    language: agent.language,
    version: agent.version,
    model: agent.model,
    voice: agent.voice ?? "marin",
    instructions: agent.system_prompt,
  };
}

export function agentToApi(agent: Agent) {
  return {
    name: agent.name.trim(),
    description: agent.description.trim() || null,
    agent_type: typeToApi[agent.type],
    model: agent.model,
    voice: agent.type === "Voice" ? agent.voice : null,
    system_prompt: agent.instructions,
    language: agent.language,
  };
}

export function formatDuration(seconds: number | null): string {
  if (seconds === null || seconds === undefined) return "—";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export function formatTime(date: Date | null): string {
  if (!date) return "—";
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const clock = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (date.toDateString() === today.toDateString()) return `Today, ${clock}`;
  if (date.toDateString() === yesterday.toDateString()) return `Yesterday, ${clock}`;
  return `${date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}, ${clock}`;
}

function callStatus(status: string): CallRecord["status"] {
  if (status === "completed") return "Completed";
  if (status === "failed") return "Failed";
  return "In progress";
}

export function toCall(call: ApiCall): CallRecord {
  const startedAt = call.started_at ? new Date(call.started_at) : new Date(call.created_at);
  const caller = call.caller_number || "Web caller";
  return {
    id: call.id,
    agentId: call.agent_id,
    agent: call.agent_name ?? "Deleted agent",
    caller,
    initials: call.caller_number ? "#" : "WC",
    startedAt,
    time: formatTime(startedAt),
    durationSeconds: call.duration_seconds,
    duration: formatDuration(call.duration_seconds),
    direction: call.direction === "outbound" ? "Outbound" : "Inbound",
    status: callStatus(call.status),
    messageCount: call.message_count,
  };
}

export function toCallDetail(call: ApiCallDetail): CallDetail {
  return {
    ...toCall(call),
    transcripts: call.transcripts.map((line) => ({
      id: line.id,
      speaker: line.speaker === "agent" ? "agent" : "user",
      message: line.message,
      createdAt: new Date(line.created_at),
    })),
    summary: call.summary,
    recording: call.recording,
  };
}
