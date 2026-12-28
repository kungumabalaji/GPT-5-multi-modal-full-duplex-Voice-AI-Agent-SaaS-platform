import { useEffect, useState, type ReactNode } from "react";
import { api } from "./api";
import {
  formatDuration,
  languageLabel,
  languages,
  type Agent,
  type CallDetail,
  type CallRecord,
  type TeamMember,
} from "./data";
import { useVoiceSession } from "./useVoiceSession";

type IconName =
  | "overview"
  | "agents"
  | "knowledge"
  | "phone"
  | "campaigns"
  | "calls"
  | "analytics"
  | "quality"
  | "settings"
  | "search"
  | "bell"
  | "plus"
  | "chevron"
  | "arrow"
  | "calendar"
  | "clock"
  | "filter"
  | "upload"
  | "globe"
  | "file"
  | "database"
  | "check"
  | "close"
  | "play"
  | "pause"
  | "mic"
  | "send"
  | "back"
  | "download"
  | "shield"
  | "more"
  | "users"
  | "link"
  | "spark"
  | "eye"
  | "refresh";

const iconContent: Record<IconName, ReactNode> = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="11" width="7" height="10" rx="1.5" /><rect x="3" y="13" width="7" height="8" rx="1.5" /></>,
  agents: <><path d="M12 3a3 3 0 0 0-3 3v1a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" /><path d="M5 19v-1a7 7 0 0 1 14 0v1a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" /><path d="M5 11h2M17 11h2" /></>,
  knowledge: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16a2.5 2.5 0 0 1 2.5-2.5H20M8 7h8M8 10h6" /></>,
  phone: <><path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" /><path d="M10 17h4" /></>,
  campaigns: <><path d="m3 11 18-8-7 18-3-7-8-3Z" /><path d="m11 14 4-4" /></>,
  calls: <><path d="M5 4h3l2 5-2 1.5a15 15 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2C10 20 4 14 3 6a2 2 0 0 1 2-2Z" /></>,
  analytics: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /></>,
  quality: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z" transform="translate(-1 -1)" /></>,
  search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
  bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  chevron: <><path d="m7 10 5 5 5-5" /></>,
  arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  filter: <><path d="M4 6h16M7 12h10m-7 6h4" /></>,
  upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  file: <><path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" /><path d="M13 3v7h7M8 14h8m-8 4h8" /></>,
  database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" /></>,
  check: <><path d="m5 12 4 4L19 6" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  play: <><path d="m8 5 11 7-11 7z" /></>,
  pause: <><path d="M8 5h3v14H8zM15 5h3v14h-3z" /></>,
  mic: <><rect x="9" y="3" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" /></>,
  send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
  back: <><path d="m15 18-6-6 6-6M9 12h12" /></>,
  download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M4 17v4h16v-4" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.9m-1-12a4 4 0 0 1 0 7.8" /></>,
  link: <><path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" /></>,
  spark: <><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Zm7 12 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.5 9a7 7 0 0 1 11.6-2L20 12M4 12l2.9 5a7 7 0 0 0 11.6-2" /></>,
};

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconContent[name]}
    </svg>
  );
}

export function StatusPill({ children }: { children: string }) {
  const tone = children.toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill status-${tone}`}>{children}</span>;
}

// ---------- Shared pieces ----------

function NotSetUp({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel not-set-up-panel">
      <div className="empty-state">
        <strong>{title}</strong>
        <p>{children}</p>
      </div>
    </section>
  );
}

function MetricCard({ label, value, icon, note }: { label: string; value: string; icon: IconName; note: string }) {
  return (
    <section className="metric-card">
      <div className="metric-top"><span className="metric-icon"><Icon name={icon} size={17} /></span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      <div className="metric-note">{note}</div>
    </section>
  );
}

function totalSeconds(calls: CallRecord[]) {
  return calls.reduce((sum, call) => sum + (call.durationSeconds ?? 0), 0);
}

function averageDuration(calls: CallRecord[]) {
  const finished = calls.filter((call) => call.durationSeconds !== null);
  return finished.length ? Math.round(totalSeconds(finished) / finished.length) : null;
}

function readableDuration(seconds: number | null) {
  if (seconds === null) return "—";
  if (seconds < 60) return `${seconds}s`;
  return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

/** Number of calls on each of the last `days` days (oldest first). */
function callsPerDay(calls: CallRecord[], days: number) {
  const buckets: { label: string; count: number }[] = [];
  const today = new Date();
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - offset);
    const key = day.toDateString();
    buckets.push({
      label: day.toLocaleDateString([], { month: "short", day: "numeric" }),
      count: calls.filter((call) => call.startedAt?.toDateString() === key).length,
    });
  }
  return buckets;
}

const NO_CALLS = "No calls yet. Open a voice agent and start a voice test to record your first call.";

// ---------- Overview ----------

export function OverviewScreen({
  agents,
  calls,
  onSelectCall,
  onNavigate,
}: {
  agents: Agent[];
  calls: CallRecord[];
  onSelectCall: (call: CallRecord) => void;
  onNavigate: (screen: string) => void;
}) {
  const today = new Date().toDateString();
  const callsToday = calls.filter((call) => call.startedAt?.toDateString() === today).length;
  const completed = calls.filter((call) => call.status === "Completed").length;
  const days = callsPerDay(calls, 14);
  const busiest = Math.max(1, ...days.map((day) => day.count));
  const published = agents.filter((agent) => agent.status === "Published").length;
  return (
    <div className="screen-stack">
      <div className="metric-grid">
        <MetricCard label="Total calls" value={calls.length.toLocaleString()} icon="calls" note={`${callsToday} today`} />
        <MetricCard label="Call minutes" value={Math.round(totalSeconds(calls) / 60).toLocaleString()} icon="clock" note={`Average ${readableDuration(averageDuration(calls))} per call`} />
        <MetricCard label="Completed calls" value={completed.toLocaleString()} icon="check" note={calls.length ? `${Math.round((completed / calls.length) * 100)}% of all calls` : "No calls yet"} />
        <MetricCard label="AI agents" value={agents.length.toLocaleString()} icon="agents" note={`${published} published`} />
      </div>
      <div className="overview-grid">
        <section className="panel call-volume-panel">
          <div className="panel-heading">
            <div>
              <h2>Call volume</h2>
              <p>Calls per day · last 14 days</p>
            </div>
          </div>
          <div className="chart-summary"><strong>{days.reduce((sum, day) => sum + day.count, 0)}</strong><span>calls in the last 14 days</span></div>
          <div className="bar-chart" aria-label="Call volume chart">
            {days.map((day, index) => (
              <div className="bar-group" key={day.label} title={`${day.label}: ${day.count} calls`}>
                <span className="bar-value" style={{ height: `${Math.max(2, (day.count / busiest) * 100)}%` }} />
                <span className="bar-label">{index % 2 === 0 ? day.label : ""}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="panel alert-panel">
          <div className="panel-heading">
            <div><h2>Your agents</h2><p>Agents saved for this business</p></div>
            <span className="alert-count">{agents.length}</span>
          </div>
          {agents.slice(0, 4).map((agent) => (
            <button className="alert-item" type="button" key={agent.id} onClick={() => onNavigate("agents")}>
              <span className="alert-icon alert-icon-amber"><Icon name={agent.type === "Voice" ? "mic" : agent.type === "Text chat" ? "agents" : "database"} size={17} /></span>
              <span className="alert-copy"><strong>{agent.name}</strong><small>{agent.type} · {agent.status} · v{agent.version}</small></span>
              <Icon name="chevron" size={15} />
            </button>
          ))}
          {agents.length === 0 && <div className="empty-state">No agents yet.</div>}
          <button className="text-link alert-link" type="button" onClick={() => onNavigate("agents")}>Manage agents <span>→</span></button>
        </section>
      </div>
      <section className="panel table-panel">
        <div className="panel-heading">
          <div><h2>Recent calls</h2><p>Latest conversations</p></div>
          <button className="text-link" type="button" onClick={() => onNavigate("calls")}>View call history <span>→</span></button>
        </div>
        <CallTable calls={calls.slice(0, 5)} onSelectCall={onSelectCall} emptyText={NO_CALLS} />
      </section>
    </div>
  );
}

export function CallTable({
  calls,
  onSelectCall,
  emptyText = "No calls match these filters.",
}: {
  calls: CallRecord[];
  onSelectCall: (call: CallRecord) => void;
  emptyText?: string;
}) {
  return (
    <div className="table-scroll">
      <table className="data-table call-table">
        <thead><tr><th>Caller</th><th>Agent</th><th>Direction</th><th>Duration</th><th>Status</th><th>Messages</th><th /></tr></thead>
        <tbody>
          {calls.map((call) => (
            <tr key={call.id} onClick={() => onSelectCall(call)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") onSelectCall(call); }}>
              <td><div className="person-cell"><span className="avatar avatar-soft">{call.initials}</span><span><strong>{call.caller}</strong><small>{call.time}</small></span></div></td>
              <td>{call.agent}</td>
              <td><span className={`direction direction-${call.direction.toLowerCase()}`}>{call.direction === "Inbound" ? "↓" : "↑"} {call.direction}</span></td>
              <td>{call.duration}</td>
              <td><StatusPill>{call.status}</StatusPill></td>
              <td>{call.messageCount}</td>
              <td><Icon name="chevron" size={15} /></td>
            </tr>
          ))}
          {calls.length === 0 && <tr><td className="empty-row" colSpan={7}>{emptyText}</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

// ---------- Agents ----------

export function AgentsScreen({
  agents,
  onOpenAgent,
  onCreate,
}: {
  agents: Agent[];
  onOpenAgent: (agent: Agent) => void;
  onCreate: () => void;
}) {
  const [filter, setFilter] = useState("All agents");
  const filtered = agents.filter((agent) => filter === "All agents" || agent.type === filter);
  return (
    <div className="screen-stack">
      <div className="screen-toolbar">
        <div className="filter-tabs">
          {["All agents", "Voice", "Text chat", "Text-to-SQL"].map((item) => <button className={filter === item ? "filter-tab active" : "filter-tab"} onClick={() => setFilter(item)} type="button" key={item}>{item}</button>)}
        </div>
      </div>
      <section className="panel agent-list-panel">
        <div className="panel-heading">
          <div><h2>Your agents <span className="count-bubble">{agents.length}</span></h2><p>Build, test, and manage your AI workforce.</p></div>
          <button className="primary-button" type="button" onClick={onCreate}><Icon name="plus" size={17} />Create agent</button>
        </div>
        <div className="agent-grid">
          {filtered.map((agent) => <button className="agent-card" key={agent.id} type="button" onClick={() => onOpenAgent(agent)}>
            <div className="agent-card-top"><span className={`agent-avatar agent-avatar-${agent.type === "Voice" ? "voice" : agent.type === "Text chat" ? "chat" : "sql"}`}><Icon name={agent.type === "Voice" ? "mic" : agent.type === "Text chat" ? "agents" : "database"} size={19} /></span><StatusPill>{agent.status}</StatusPill></div>
            <h3>{agent.name}</h3><p className="agent-description">{agent.description || "No description yet."}</p>
            <div className="agent-card-meta"><span>{agent.type}</span><span>{languageLabel(agent.language)}</span><span>v{agent.version}</span></div>
          </button>)}
        </div>
        {filtered.length === 0 && <div className="empty-state">{agents.length ? "No agents of this type." : "No agents yet. Click “Create agent” to make your first one."}</div>}
      </section>
    </div>
  );
}

// ---------- Screens without a backend yet ----------

export function KnowledgeScreen() {
  return <NotSetUp title="Knowledge base is not set up yet">Uploading documents and websites for your agents needs a knowledge API in the backend. Nothing is stored yet.</NotSetUp>;
}

export function PhoneNumbersScreen() {
  return <NotSetUp title="No phone numbers connected">Phone numbers need a telephony provider (for example Twilio) connected to the backend. Until then, calls happen in the browser from the agent editor.</NotSetUp>;
}

export function CampaignsScreen() {
  return <NotSetUp title="Campaigns are not set up yet">Outbound campaigns need phone numbers, contact lists and consent records in the backend. Nothing is stored yet.</NotSetUp>;
}

export function QualityScreen() {
  return <NotSetUp title="Quality scoring is not set up yet">Calls are not scored yet. Once call summaries and scoring are added to the backend, flagged calls will appear here.</NotSetUp>;
}

// ---------- Call history ----------

export function CallsScreen({
  calls,
  agents,
  initialSearch,
  onSelectCall,
  onRefresh,
}: {
  calls: CallRecord[];
  agents: Agent[];
  initialSearch: string;
  onSelectCall: (call: CallRecord) => void;
  onRefresh: () => void;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [direction, setDirection] = useState("All directions");
  const [status, setStatus] = useState("All statuses");
  const [agent, setAgent] = useState("All agents");
  useEffect(() => setSearch(initialSearch), [initialSearch]);
  const filtered = calls.filter((call) =>
    (!search || `${call.caller} ${call.agent}`.toLowerCase().includes(search.toLowerCase())) &&
    (direction === "All directions" || call.direction === direction) &&
    (status === "All statuses" || call.status === status) &&
    (agent === "All agents" || call.agentId === agent),
  );
  return (
    <div className="screen-stack">
      <div className="call-history-summary"><span><strong>{calls.length}</strong> calls saved</span><button className="secondary-button compact" type="button" onClick={onRefresh}><Icon name="refresh" size={15} />Refresh</button></div>
      <section className="panel table-panel">
        <div className="filter-toolbar">
          <label className="filter-search"><Icon name="search" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search caller or agent" /></label>
          <select value={agent} onChange={(event) => setAgent(event.target.value)} aria-label="Filter by agent"><option value="All agents">All agents</option>{agents.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          <select value={direction} onChange={(event) => setDirection(event.target.value)} aria-label="Filter by direction"><option>All directions</option><option>Inbound</option><option>Outbound</option></select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status"><option>All statuses</option><option>Completed</option><option>In progress</option><option>Failed</option></select>
        </div>
        <CallTable calls={filtered} onSelectCall={onSelectCall} emptyText={calls.length ? "No calls match these filters." : NO_CALLS} />
        <div className="table-footer"><span>Showing {filtered.length} of {calls.length} calls</span></div>
      </section>
    </div>
  );
}

// ---------- Analytics ----------

export function AnalyticsScreen({ agents, calls }: { agents: Agent[]; calls: CallRecord[] }) {
  const days = callsPerDay(calls, 30);
  const top = Math.max(1, ...days.map((day) => day.count));
  const points = days.map((day, index) => `${index === 0 ? "M" : "L"}${index * (900 / (days.length - 1))},${220 - (day.count / top) * 200}`).join(" ");
  const completed = calls.filter((call) => call.status === "Completed").length;
  const messages = calls.reduce((sum, call) => sum + call.messageCount, 0);
  const perAgent = agents
    .map((agent) => ({ agent, count: calls.filter((call) => call.agentId === agent.id).length }))
    .sort((a, b) => b.count - a.count);
  return (
    <div className="screen-stack">
      <div className="metric-grid">
        <MetricCard label="Total call volume" value={calls.length.toLocaleString()} icon="calls" note="All saved calls" />
        <MetricCard label="Average duration" value={readableDuration(averageDuration(calls))} icon="clock" note="Per finished call" />
        <MetricCard label="Completion rate" value={calls.length ? `${Math.round((completed / calls.length) * 100)}%` : "—"} icon="check" note="Calls that ended normally" />
        <MetricCard label="Messages per call" value={calls.length ? (messages / calls.length).toFixed(1) : "—"} icon="analytics" note="Caller and agent lines" />
      </div>
      <section className="panel analytics-chart-panel">
        <div className="panel-heading"><div><h2>Call volume</h2><p>Calls per day · last 30 days</p></div></div>
        <div className="analytics-graph"><div className="graph-y-labels"><span>{top}</span><span>{Math.round(top / 2)}</span><span>0</span></div><svg viewBox="0 0 900 240" preserveAspectRatio="none" role="img" aria-label="Calls per day chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#30bba7" stopOpacity=".22" /><stop offset="100%" stopColor="#30bba7" stopOpacity="0" /></linearGradient></defs><path d={`${points} L900,240 L0,240 Z`} fill="url(#chartFill)" /><path d={points} fill="none" stroke="#24ab99" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg></div>
        <div className="graph-x-labels">{days.filter((_, index) => index % 5 === 0 || index === days.length - 1).map((day) => <span key={day.label}>{day.label}</span>)}</div>
      </section>
      <section className="panel table-panel"><div className="panel-heading"><div><h2>Calls by agent</h2><p>How many saved calls each agent has handled.</p></div></div><div className="comparison-list">{perAgent.map(({ agent, count }) => <div className="comparison-row" key={agent.id}><span className="agent-avatar agent-avatar-voice"><Icon name={agent.type === "Voice" ? "mic" : agent.type === "Text chat" ? "agents" : "database"} size={17} /></span><strong>{agent.name}</strong><span className="comparison-calls">{count} calls</span><div className="comparison-track"><span style={{ width: `${calls.length ? (count / calls.length) * 100 : 0}%` }} /></div><b>{calls.length ? Math.round((count / calls.length) * 100) : 0}%</b></div>)}{perAgent.length === 0 && <div className="empty-state">No agents yet.</div>}</div></section>
    </div>
  );
}

// ---------- Settings ----------

export function SettingsScreen({ members }: { members: TeamMember[] }) {
  return (
    <div className="settings-layout">
      <section className="panel settings-content">
        <div className="panel-heading"><div><h2>Team</h2><p>Users saved in your database.</p></div></div>
        <div className="member-list">
          {members.map((member) => <div className="member-row" key={member.id}><span className="avatar avatar-soft">{member.initials}</span><span><strong>{member.name}</strong><small>{member.email}</small></span></div>)}
          {members.length === 0 && <div className="empty-state">No users yet.</div>}
        </div>
        <div className="permission-note"><Icon name="shield" size={16} />Sign-in, roles and invitations come with Microsoft login (Phase 5).</div>
      </section>
    </div>
  );
}

// ---------- Call details ----------

export function CallDetailScreen({ callId, onBack }: { callId: string; onBack: () => void }) {
  const [call, setCall] = useState<CallDetail | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api.call(callId)
      .then((detail) => { if (active) setCall(detail); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load this call."); });
    return () => { active = false; };
  }, [callId]);

  const back = <button className="back-link" type="button" onClick={onBack}><Icon name="back" size={17} />Back to call history</button>;
  if (error) return <div className="screen-stack">{back}<div className="empty-state">{error}</div></div>;
  if (!call) return <div className="screen-stack">{back}<div className="empty-state">Loading call…</div></div>;

  const offset = (date: Date) => {
    if (!call.startedAt) return "";
    const seconds = Math.max(0, Math.round((date.getTime() - call.startedAt.getTime()) / 1000));
    return formatDuration(seconds);
  };
  return (
    <div className="screen-stack call-detail-screen">
      {back}
      <div className="call-detail-header"><div><div className="detail-eyebrow">CALL · {call.id.slice(0, 8).toUpperCase()}</div><h2>{call.caller}<span className="detail-dot">·</span><span>{call.time}</span></h2><div className="detail-tags"><StatusPill>{call.status}</StatusPill><span>{call.direction} · {call.duration}</span></div></div></div>
      <div className="call-detail-grid">
        <section className="panel recording-panel">
          <div className="panel-heading"><div><h3>Recording & transcript</h3><p>Caller and AI agent · {call.transcripts.length} messages</p></div></div>
          {call.recording ? <audio className="recording-audio" controls src={call.recording.recording_url} /> : <p className="field-hint">No recording saved for this call.</p>}
          <div className="transcript-list">
            {call.transcripts.map((line) => <div key={line.id} className="transcript-line"><div className="transcript-meta"><strong>{line.speaker === "agent" ? call.agent : "Caller"}</strong><time>{offset(line.createdAt)}</time></div><p>{line.message}</p></div>)}
            {call.transcripts.length === 0 && <div className="empty-state">No transcript was saved for this call.</div>}
          </div>
        </section>
        <aside className="call-detail-aside">
          <section className="panel detail-info-panel">
            <div className="panel-heading"><div><h3>Call summary</h3><p>{call.summary ? "Generated summary" : "Not generated yet"}</p></div></div>
            <p className="summary-text">{call.summary ? call.summary.summary : "Summaries are not generated yet. This is the next step of Phase 4."}</p>
            <div className="summary-divider" />
            <div className="detail-info-row"><span>Agent</span><strong>{call.agent}</strong></div>
            <div className="detail-info-row"><span>Status</span><StatusPill>{call.status}</StatusPill></div>
            <div className="detail-info-row"><span>Messages</span><strong>{call.messageCount}</strong></div>
            <div className="detail-info-row"><span>Started</span><strong>{call.time}</strong></div>
            {call.summary?.outcome && <div className="detail-info-row"><span>Outcome</span><strong>{call.summary.outcome}</strong></div>}
            {call.summary?.sentiment && <div className="detail-info-row"><span>Sentiment</span><strong>{call.summary.sentiment}</strong></div>}
          </section>
        </aside>
      </div>
    </div>
  );
}

// ---------- Agent editor ----------

const modelsByType: Record<Agent["type"], string[]> = {
  Voice: ["gpt-live-1.2"],
  "Text chat": ["gpt-4.1-mini", "gpt-4.1"],
  "Text-to-SQL": ["gpt-4.1", "gpt-4.1-mini"],
};

// GPT-Live voices (API names). Keep in step with GPT_LIVE_VOICES in backend/agents/voiceagent.py.
const liveVoices = ["marin", "quartz", "ripple", "vesper", "willow", "stone", "gleam", "meridian", "bossa", "tempo", "beacon", "delta", "cinder", "pearl", "halo"];

export function AgentEditor({
  agent,
  onBack,
  onSave,
  onCallEnded,
}: {
  agent: Agent;
  onBack: () => void;
  onSave: (agent: Agent, publish: boolean) => Promise<Agent | null>;
  onCallEnded: () => void;
}) {
  const [draft, setDraft] = useState(agent);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [section, setSection] = useState("Basics");
  const [testPassed, setTestPassed] = useState(agent.status === "Published");
  const voice = useVoiceSession(onCallEnded);
  useEffect(() => {
    if (voice.phase === "connected") setTestPassed(true);
  }, [voice.phase]);
  const isVoice = draft.type === "Voice";
  const sections = ["Basics", ...(draft.type === "Text-to-SQL" ? ["Data Sources"] : ["Voice & Language"]), "Instructions", "Tools", "Knowledge", "Versions"];
  const publishBlockers = [
    !draft.name.trim() ? "Add an agent name." : "",
    !draft.instructions.trim() ? "Add agent instructions." : "",
    isVoice && !testPassed ? "Run a successful voice test before publishing." : "",
  ].filter(Boolean);
  const update = (patch: Partial<Agent>) => {
    setDraft((current) => ({ ...current, ...patch }));
    setDirty(true);
    setTestPassed(false);
  };
  const save = async (publish: boolean) => {
    if (!draft.name.trim() || !draft.instructions.trim()) return;
    setSaving(true);
    const saved = await onSave(draft, publish);
    setSaving(false);
    if (saved) {
      setDraft(saved);
      setDirty(false);
    }
  };
  const renderSection = () => {
    if (section === "Basics") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Basics</h2><p>Give your agent an identity and choose how it works.</p></div>
      <label className="form-field">Agent name<input value={draft.name} onChange={(event) => update({ name: event.target.value })} placeholder="e.g. Patient concierge" /></label>
      <label className="form-field">Description<span className="field-hint">A short description of what this agent does.</span><textarea rows={3} value={draft.description} onChange={(event) => update({ description: event.target.value })} placeholder="Describe the job this agent does..." /></label>
      <label className="form-field">Agent type<select value={draft.type} onChange={(event) => { const type = event.target.value as Agent["type"]; update({ type, model: modelsByType[type][0] }); }}><option>Voice</option><option>Text chat</option><option>Text-to-SQL</option></select></label>
      <label className="form-field">Model<select value={draft.model} onChange={(event) => update({ model: event.target.value })}>{modelsByType[draft.type].map((model) => <option key={model}>{model}</option>)}</select></label>
    </div>;
    if (section === "Voice & Language") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Voice & language</h2><p>Set how your agent sounds and which language it speaks.</p></div>
      <label className="form-field">Language<select value={draft.language} onChange={(event) => update({ language: event.target.value })}>{languages.map((item) => <option key={item.code} value={item.code}>{item.label}</option>)}</select></label>
      {isVoice ? <label className="form-field">Agent voice<select value={draft.voice} onChange={(event) => update({ voice: event.target.value })}>{liveVoices.map((name) => <option key={name} value={name}>{name.charAt(0).toUpperCase() + name.slice(1)}{name === "marin" ? " (default)" : ""}</option>)}</select></label> : <div className="editor-info-card"><Icon name="agents" size={18} /><span><strong>Text chat agent</strong><small>Voice settings are not needed for this agent type.</small></span></div>}
    </div>;
    if (section === "Data Sources") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Data sources</h2><p>Connect approved data for read-only answers.</p></div>
      <div className="empty-state">No data connections yet. Text-to-SQL needs a database connection in the backend.</div>
    </div>;
    if (section === "Instructions") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Instructions</h2><p>Describe the role, tone, guardrails, and how the agent should respond.</p></div>
      <label className="form-field">System instructions<textarea className="instructions-editor" rows={14} value={draft.instructions} onChange={(event) => update({ instructions: event.target.value })} placeholder="You are a helpful agent for..." /><span className="field-hint">Be specific about what the agent should and should not do.</span></label>
    </div>;
    if (section === "Tools") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Tools</h2><p>Give the agent approved ways to take action.</p></div>
      <div className="empty-state">No tools yet. Tools need to be built in the backend before an agent can use them.</div>
    </div>;
    if (section === "Knowledge") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Knowledge</h2><p>Select the sources this agent can reference.</p></div>
      <div className="empty-state">The knowledge base is not set up yet.</div>
    </div>;
    return <div className="editor-form">
      <div className="editor-section-heading"><h2>Versions</h2><p>The current saved version of this agent.</p></div>
      <div className="version-row"><span className="version-dot current" /><span><strong>Version {draft.version}</strong><small>{draft.id ? (dirty ? "Unsaved changes" : "Saved") : "Not saved yet"}</small></span><StatusPill>{draft.status}</StatusPill></div>
      <p className="field-hint version-hint">Editing a published agent starts the next version as a draft.</p>
    </div>;
  };

  return (
    <div className="agent-editor">
      <div className="editor-topbar">
        <div className="editor-title"><button className="icon-button" type="button" aria-label="Back to agents" onClick={onBack}><Icon name="back" /></button><div><span className="detail-eyebrow">AGENT EDITOR</span><h2>{draft.name || "New agent"}</h2></div></div>
        <div className="editor-actions"><StatusPill>{draft.status}</StatusPill><span className="version-label">v{draft.version}</span><button className="secondary-button compact" type="button" disabled={saving || !draft.name.trim() || !draft.instructions.trim()} title={!draft.name.trim() || !draft.instructions.trim() ? "Add a name and instructions first." : ""} onClick={() => void save(false)}>{saving ? "Saving…" : "Save draft"}</button><button className="primary-button compact" type="button" disabled={saving || publishBlockers.length > 0} title={publishBlockers.join(" ")} onClick={() => void save(true)}>Publish</button></div>
      </div>
      <div className="editor-workspace">
        <nav className="editor-nav" aria-label="Agent setup sections">{sections.map((item) => <button className={section === item ? "editor-nav-item active" : "editor-nav-item"} key={item} type="button" onClick={() => setSection(item)}><Icon name={item === "Basics" ? "overview" : item === "Voice & Language" ? "mic" : item === "Instructions" ? "file" : item === "Tools" ? "settings" : item === "Knowledge" ? "knowledge" : item === "Data Sources" ? "database" : "refresh"} size={16} />{item}</button>)}</nav>
        <main className="editor-middle">
          <div className="editor-section-scroll">{renderSection()}</div>
          <div className="publish-blockers">{publishBlockers.length ? <><strong>Publishing is blocked</strong><ul>{publishBlockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul></> : <span className="blockers-ready"><Icon name="check" size={15} />Required settings complete · ready to publish</span>}</div>
        </main>
        <aside className="agent-test-panel">
          <div className="test-panel-heading"><div><span className="detail-eyebrow">LIVE TEST</span><h3>Test your agent</h3></div></div>
          {!isVoice ? <div className="empty-state">Live testing is only available for voice agents right now.</div>
            : !draft.id ? <div className="empty-state">Save this agent first, then you can talk to it here.</div>
            : <div className="voice-sandbox">
                <div className={`voice-orb voice-orb-${voice.phase}`}><Icon name="mic" size={25} /></div>
                <strong>{voice.phase === "connected" ? "You're connected · go ahead and speak" : voice.phase === "connecting" ? "Connecting…" : voice.phase === "ending" ? "Ending call…" : "Try a live voice call"}</strong>
                {dirty && <p className="field-hint">You have unsaved changes. The call uses the last saved version.</p>}
                {voice.phase === "idle" || voice.phase === "error"
                  ? <button className="primary-button full-width" type="button" onClick={() => void voice.start(draft.id)}><Icon name="mic" size={16} />Start voice test</button>
                  : <button className="stop-voice-button" type="button" disabled={voice.phase === "ending"} onClick={() => void voice.stop()}><span />Stop voice test</button>}
                {voice.error && <p className="voice-error" role="alert">{voice.error}</p>}
                <audio ref={voice.audioRef} autoPlay playsInline />
                {voice.lines.length > 0 && <div className="live-transcript">{voice.lines.map((line, index) => <p key={index}><strong>{line.speaker === "agent" ? "Agent" : "You"}:</strong> {line.message}</p>)}</div>}
                <p className="sandbox-footnote">Each test call is saved to Call History with its transcript.</p>
              </div>}
          {testPassed && isVoice && <div className="test-passed"><Icon name="check" size={15} />Voice test completed</div>}
        </aside>
      </div>
    </div>
  );
}

export type ScreenMeta = { key: string; label: string; icon: IconName };

export function ScreenTitle({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <div className="screen-title"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

export function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onClose, 3600);
    return () => window.clearTimeout(timer);
  }, [message, onClose]);
  return <div className="toast-message" role="status"><span className="toast-check"><Icon name="check" size={15} /></span>{message}<button type="button" aria-label="Dismiss notification" onClick={onClose}><Icon name="close" size={15} /></button></div>;
}
