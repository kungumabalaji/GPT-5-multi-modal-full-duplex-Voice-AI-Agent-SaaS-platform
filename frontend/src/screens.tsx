import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  type Agent,
  type Business,
  type CallRecord,
  type Campaign,
  type KnowledgeSource,
  type PhoneNumber,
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

export function OverviewScreen({
  business,
  calls,
  onSelectCall,
  onNavigate,
}: {
  business: Business;
  calls: CallRecord[];
  onSelectCall: (call: CallRecord) => void;
  onNavigate: (screen: string) => void;
}) {
  const recent = calls.slice(0, 4);
  return (
    <div className="screen-stack">
      <div className="sample-note">
        <span className="sample-note-dot" />
        Workspace preview · Sample data
      </div>
      <div className="metric-grid">
        <MetricCard label="Total calls" value={business.calls} change={business.change} icon="calls" note="vs. previous 30 days" />
        <MetricCard label="Inbound / outbound" value={`${business.inbound} / ${business.outbound}`} change="+6.4%" icon="phone" note="64% inbound · 36% outbound" />
        <MetricCard label="Call minutes" value={business.minutes} change="+9.1%" icon="clock" note="Average 7.4 min per call" />
        <MetricCard label="Success rate" value={business.success} change="+2.3%" icon="check" note="Resolved without transfer" />
      </div>
      <div className="overview-grid">
        <section className="panel call-volume-panel">
          <div className="panel-heading">
            <div>
              <h2>Call volume</h2>
              <p>Conversation activity over the last 30 days</p>
            </div>
            <button className="select-button" type="button">Last 30 days <Icon name="chevron" size={14} /></button>
          </div>
          <div className="chart-summary"><strong>{business.calls}</strong><span>calls handled</span><em>{business.change}</em></div>
          <div className="bar-chart" aria-label="Call volume chart">
            {business.volume.map((height, index) => (
              <div className="bar-group" key={`${height}-${index}`}>
                <span className="bar-value" style={{ height: `${height}%` }} />
                <span className="bar-label">{index % 2 === 0 ? `Dec ${index + 1}` : ""}</span>
              </div>
            ))}
          </div>
          <div className="chart-legend"><span><i className="legend-dot teal" />Inbound calls</span><span><i className="legend-dot pale" />Outbound calls</span><span className="chart-footnote">Updated just now</span></div>
        </section>
        <section className="panel alert-panel">
          <div className="panel-heading">
            <div><h2>Quality alerts</h2><p>Items that may need your attention</p></div>
            <span className="alert-count">2</span>
          </div>
          <button className="alert-item" type="button" onClick={() => onNavigate("quality")}>
            <span className="alert-icon alert-icon-amber"><Icon name="shield" size={17} /></span>
            <span className="alert-copy"><strong>2 calls need review</strong><small>Possible policy language · 12 min ago</small></span>
            <Icon name="chevron" size={15} />
          </button>
          <button className="alert-item" type="button" onClick={() => onNavigate("knowledge")}>
            <span className="alert-icon alert-icon-red"><Icon name="file" size={17} /></span>
            <span className="alert-copy"><strong>Knowledge source needs review</strong><small>Shipping & delivery.txt · Yesterday</small></span>
            <Icon name="chevron" size={15} />
          </button>
          <button className="text-link alert-link" type="button" onClick={() => onNavigate("quality")}>View all quality alerts <span>→</span></button>
        </section>
      </div>
      <section className="panel table-panel">
        <div className="panel-heading">
          <div><h2>Recent calls</h2><p>Latest conversations across your team</p></div>
          <button className="text-link" type="button" onClick={() => onNavigate("calls")}>View call history <span>→</span></button>
        </div>
        <CallTable calls={recent} onSelectCall={onSelectCall} />
      </section>
    </div>
  );
}

function MetricCard({ label, value, change, icon, note }: { label: string; value: string; change: string; icon: IconName; note: string }) {
  return (
    <section className="metric-card">
      <div className="metric-top"><span className="metric-icon"><Icon name={icon} size={17} /></span><span className="metric-change"><Icon name="arrow" size={12} />{change}</span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-label">{label}</div>
      <div className="metric-note">{note}</div>
    </section>
  );
}

export function CallTable({
  calls,
  onSelectCall,
}: {
  calls: CallRecord[];
  onSelectCall: (call: CallRecord) => void;
}) {
  return (
    <div className="table-scroll">
      <table className="data-table call-table">
        <thead><tr><th>Caller</th><th>Agent</th><th>Direction</th><th>Duration</th><th>Outcome</th><th>Sentiment</th><th>Quality</th><th /></tr></thead>
        <tbody>
          {calls.map((call) => (
            <tr key={call.id} onClick={() => onSelectCall(call)} tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter") onSelectCall(call); }}>
              <td><div className="person-cell"><span className="avatar avatar-soft">{call.initials}</span><span><strong>{call.name}</strong><small>{call.time}</small></span></div></td>
              <td>{call.agent}</td>
              <td><span className={`direction direction-${call.direction.toLowerCase()}`}>{call.direction === "Inbound" ? "↓" : "↑"} {call.direction}</span></td>
              <td>{call.duration}</td>
              <td><StatusPill>{call.outcome}</StatusPill></td>
              <td><span className={`sentiment sentiment-${call.sentiment.toLowerCase()}`}><i />{call.sentiment}</span></td>
              <td><span className={`quality-score ${call.score < 70 ? "score-low" : ""}`}>{call.score}</span></td>
              <td><Icon name="chevron" size={15} /></td>
            </tr>
          ))}
          {calls.length === 0 && <tr><td className="empty-row" colSpan={8}>No calls match these filters.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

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
        <span className="sample-label">Sample workspace</span>
      </div>
      <section className="panel agent-list-panel">
        <div className="panel-heading">
          <div><h2>Your agents <span className="count-bubble">{agents.length}</span></h2><p>Build, test, and manage your AI workforce.</p></div>
          <button className="primary-button" type="button" onClick={onCreate}><Icon name="plus" size={17} />Create agent</button>
        </div>
        <div className="agent-grid">
          {filtered.map((agent) => <button className="agent-card" key={agent.id} type="button" onClick={() => onOpenAgent(agent)}>
            <div className="agent-card-top"><span className={`agent-avatar agent-avatar-${agent.type === "Voice" ? "voice" : agent.type === "Text chat" ? "chat" : "sql"}`}><Icon name={agent.type === "Voice" ? "mic" : agent.type === "Text chat" ? "agents" : "database"} size={19} /></span><StatusPill>{agent.status}</StatusPill><span className="agent-more"><Icon name="more" size={18} /></span></div>
            <h3>{agent.name}</h3><p className="agent-description">{agent.description}</p>
            <div className="agent-card-meta"><span>{agent.type}</span><span>{agent.language}</span><span>v{agent.version}</span></div>
          </button>)}
        </div>
      </section>
    </div>
  );
}

export function KnowledgeScreen({
  sources,
  onAddSource,
  onToast,
}: {
  sources: KnowledgeSource[];
  onAddSource: (source: KnowledgeSource) => void;
  onToast: (message: string) => void;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [sourceName, setSourceName] = useState("");
  const [sourceType, setSourceType] = useState("PDF");
  return (
    <div className="screen-stack">
      <div className="knowledge-summary">
        <div className="summary-type"><span className="file-type-icon pdf">PDF</span><span><strong>PDF documents</strong><small>Company guides and policies</small></span><b>{sources.filter((source) => source.kind === "PDF").length}</b></div>
        <div className="summary-type"><span className="file-type-icon word">W</span><span><strong>Word documents</strong><small>Internal documentation</small></span><b>{sources.filter((source) => source.kind === "Word").length}</b></div>
        <div className="summary-type"><span className="file-type-icon csv">CSV</span><span><strong>Tables & data</strong><small>Structured information</small></span><b>{sources.filter((source) => source.kind === "CSV" || source.kind === "Text").length}</b></div>
        <div className="summary-type"><span className="file-type-icon web"><Icon name="globe" size={16} /></span><span><strong>Websites</strong><small>Indexed help pages</small></span><b>{sources.filter((source) => source.kind === "Website").length}</b></div>
      </div>
      <section className="panel table-panel">
        <div className="panel-heading">
          <div><h2>Knowledge sources</h2><p>Content your agents can use to answer questions.</p></div>
          <button className="primary-button" type="button" onClick={() => setAddOpen((open) => !open)}><Icon name="plus" size={17} />Add source</button>
        </div>
        {addOpen && <form className="inline-add-form" onSubmit={(event) => {
          event.preventDefault();
          if (!sourceName.trim()) return;
          onAddSource({ id: `source-${Date.now()}`, businessId: "", name: sourceName.trim(), kind: sourceType, size: sourceType === "Website" ? "Pending crawl" : "Pending upload", status: "Queued", agents: [], updated: "Just now" });
          setSourceName("");
          setAddOpen(false);
          onToast("Source added to the local workspace preview.");
        }}>
          <select value={sourceType} onChange={(event) => setSourceType(event.target.value)} aria-label="Source type"><option>PDF</option><option>Word</option><option>Text</option><option>CSV</option><option>Website</option></select>
          <input value={sourceName} onChange={(event) => setSourceName(event.target.value)} placeholder={sourceType === "Website" ? "https://example.com/help" : "Source name"} aria-label="Source name" />
          <button className="primary-button" type="submit">Add to workspace</button>
          <button className="icon-button" type="button" aria-label="Cancel" onClick={() => setAddOpen(false)}><Icon name="close" /></button>
        </form>}
        <div className="table-scroll"><table className="data-table">
          <thead><tr><th>Source</th><th>Type</th><th>Size</th><th>Processing</th><th>Used by</th><th>Last updated</th><th /></tr></thead>
          <tbody>{sources.map((source) => <tr key={source.id}>
            <td><div className="source-name"><span className={`file-type-icon ${source.kind.toLowerCase()}`}>{source.kind === "Website" ? <Icon name="globe" size={15} /> : source.kind === "Word" ? "W" : source.kind.slice(0, 3).toUpperCase()}</span><strong>{source.name}</strong></div></td>
            <td>{source.kind}</td><td>{source.size}</td><td><StatusPill>{source.status}</StatusPill></td>
            <td><div className="agent-chips">{source.agents.length ? source.agents.map((agent) => <span className="agent-chip" key={agent}>{agent}</span>) : <span className="muted">Not assigned</span>}</div></td>
            <td>{source.updated}</td><td><button className="icon-button" type="button" aria-label={`More actions for ${source.name}`} onClick={() => onToast("Source actions are available in this workspace preview.")}><Icon name="more" /></button></td>
          </tr>)}</tbody>
        </table></div>
      </section>
      <p className="integration-note"><Icon name="spark" size={15} /> Source processing and file storage are preview-only until connected to your knowledge API.</p>
    </div>
  );
}

export function PhoneNumbersScreen({
  numbers,
  agents,
  onToast,
  onUpdate,
}: {
  numbers: PhoneNumber[];
  agents: Agent[];
  onToast: (message: string) => void;
  onUpdate: (number: PhoneNumber) => void;
}) {
  return (
    <div className="screen-stack">
      <section className="panel phone-callout">
        <span className="phone-callout-icon"><Icon name="phone" size={21} /></span>
        <div><strong>Connect your business phone</strong><p>Bring your existing number or choose a new one for your AI agents.</p></div>
        <div className="phone-actions"><button className="secondary-button" type="button" onClick={() => onToast("Number porting setup is ready for a telephony provider connection.")}>Port a number</button><button className="primary-button" type="button" onClick={() => onToast("Number selection will be available when telephony is connected.")}><Icon name="plus" size={17} />Buy a number</button></div>
      </section>
      <section className="panel table-panel">
        <div className="panel-heading"><div><h2>Phone numbers</h2><p>Routing, business hours, and transfer settings.</p></div><StatusPill>Connected</StatusPill></div>
        <div className="phone-number-list">
          {numbers.map((number) => <article className="phone-number-card" key={number.id}>
            <div className="phone-number-main"><span className="number-icon"><Icon name="phone" /></span><div><h3>{number.number}</h3><p>{number.label} <span>·</span> {number.type}</p></div><StatusPill>Active</StatusPill></div>
            <div className="phone-number-settings">
              <label>Assigned agent<select value={number.agent} onChange={(event) => onUpdate({ ...number, agent: event.target.value })}>              {agents.map((agent) => <option key={agent.id}>{agent.name}</option>)}</select></label>
              <label>Business hours<input value={number.hours} onChange={(event) => onUpdate({ ...number, hours: event.target.value })} /></label>
              <label>Human transfer<input value={number.transfer} onChange={(event) => onUpdate({ ...number, transfer: event.target.value })} /></label>
              <label>Voicemail<select value={number.voicemail} onChange={(event) => onUpdate({ ...number, voicemail: event.target.value })}><option>Enabled</option><option>Disabled</option></select></label>
            </div>
            <div className="phone-card-footer"><span><Icon name="shield" size={14} /> Changes are saved to this preview</span><button className="text-link" type="button" onClick={() => onToast("Phone routing settings saved in the local preview.")}>Save changes</button></div>
          </article>)}
        </div>
      </section>
    </div>
  );
}

export function CampaignsScreen({
  campaigns,
  onCreate,
  onToast,
}: {
  campaigns: Campaign[];
  onCreate: () => void;
  onToast: (message: string) => void;
}) {
  return (
    <div className="screen-stack">
      <div className="campaign-stat-row"><div className="campaign-stat"><span>Active campaigns</span><strong>{campaigns.filter((campaign) => campaign.status === "Active").length}</strong><small>Across this business</small></div><div className="campaign-stat"><span>Calls completed</span><strong>3,789</strong><small><b className="text-green">+14%</b> vs last month</small></div><div className="campaign-stat"><span>Avg. completion</span><strong>92.4%</strong><small>Of scheduled contacts</small></div></div>
      <section className="panel table-panel">
        <div className="panel-heading"><div><h2>Campaigns <span className="count-bubble">{campaigns.length}</span></h2><p>Outbound calling, with the right guardrails.</p></div><button className="primary-button" type="button" onClick={onCreate}><Icon name="plus" size={17} />Create campaign</button></div>
        <div className="campaign-list">
          {campaigns.map((campaign) => <article className="campaign-row" key={campaign.id}>
            <span className="campaign-icon"><Icon name="campaigns" size={18} /></span>
            <div className="campaign-main"><div className="campaign-title"><strong>{campaign.name}</strong><StatusPill>{campaign.status}</StatusPill></div><span className="campaign-meta">{campaign.agent} <i /> {campaign.date}</span></div>
            <div className="campaign-progress"><div className="progress-copy"><span>{campaign.calls} calls</span><strong>{campaign.progress}%</strong></div><div className="progress-track"><span style={{ width: `${campaign.progress}%` }} /></div></div>
            <button className="icon-button" type="button" aria-label={`More actions for ${campaign.name}`} onClick={() => onToast("Campaign actions are in preview mode.")}><Icon name="more" /></button>
          </article>)}
        </div>
      </section>
      <div className="compliance-banner"><span className="compliance-icon"><Icon name="shield" /></span><span><strong>Consent comes first</strong><small>Every campaign checks consent, do-not-call lists, and calling windows before launch.</small></span><button className="text-link" type="button" onClick={() => onToast("Compliance checklist is included in campaign setup.")}>View safeguards →</button></div>
    </div>
  );
}

export function CallsScreen({
  calls,
  agents,
  initialSearch,
  onSelectCall,
}: {
  calls: CallRecord[];
  agents: Agent[];
  initialSearch: string;
  onSelectCall: (call: CallRecord) => void;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [direction, setDirection] = useState("All directions");
  const [outcome, setOutcome] = useState("All outcomes");
  const [sentiment, setSentiment] = useState("All sentiment");
  const [agent, setAgent] = useState("All agents");
  const [dateRange, setDateRange] = useState("Last 30 days");
  const [disconnect, setDisconnect] = useState("All reasons");
  useEffect(() => setSearch(initialSearch), [initialSearch]);
  const filtered = calls.filter((call) =>
    (!search || `${call.name} ${call.agent}`.toLowerCase().includes(search.toLowerCase())) &&
    (direction === "All directions" || call.direction === direction) &&
    (outcome === "All outcomes" || call.outcome === outcome) &&
    (sentiment === "All sentiment" || call.sentiment === sentiment) &&
    (agent === "All agents" || call.agent === agent) &&
    (dateRange === "Last 30 days" || call.time.toLowerCase().includes(dateRange.toLowerCase())) &&
    (disconnect === "All reasons" || call.disconnect === disconnect),
  );
  return (
    <div className="screen-stack">
      <div className="call-history-summary"><span><strong>{calls.length}</strong> calls shown</span><span><Icon name="calendar" size={15} /> Last 30 days <Icon name="chevron" size={14} /></span></div>
      <section className="panel table-panel">
        <div className="filter-toolbar">
          <label className="filter-search"><Icon name="search" size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search caller or agent" /></label>
          <select value={agent} onChange={(event) => setAgent(event.target.value)} aria-label="Filter by agent"><option>All agents</option>{agents.map((item) => <option key={item.id}>{item.name}</option>)}</select>
          <select value={direction} onChange={(event) => setDirection(event.target.value)} aria-label="Filter by direction"><option>All directions</option><option>Inbound</option><option>Outbound</option></select>
          <select value={outcome} onChange={(event) => setOutcome(event.target.value)} aria-label="Filter by outcome"><option>All outcomes</option><option>Resolved</option><option>Transferred</option><option>Missed</option></select>
          <select value={sentiment} onChange={(event) => setSentiment(event.target.value)} aria-label="Filter by sentiment"><option>All sentiment</option><option>Positive</option><option>Neutral</option><option>Negative</option></select>
          <select value={dateRange} onChange={(event) => setDateRange(event.target.value)} aria-label="Filter by date"><option>Last 30 days</option><option>Today</option><option>Yesterday</option></select>
          <select value={disconnect} onChange={(event) => setDisconnect(event.target.value)} aria-label="Filter by disconnect reason"><option>All reasons</option><option>Caller ended</option><option>Warm transfer</option><option>No response</option><option>Caller disconnected</option></select>
        </div>
        <CallTable calls={filtered} onSelectCall={onSelectCall} />
        <div className="table-footer"><span>Showing {filtered.length} of {calls.length} sample calls</span><div><button className="page-button" type="button" disabled>‹</button><button className="page-button current" type="button">1</button><button className="page-button" type="button" disabled>›</button></div></div>
      </section>
      <p className="integration-note">Filters are applied to sample workspace data. Connect your call API to review production records.</p>
    </div>
  );
}

export function AnalyticsScreen({ business, agents }: { business: Business; agents: Agent[] }) {
  return (
    <div className="screen-stack">
      <div className="analytics-toolbar"><button className="select-button"><Icon name="calendar" size={15} />Last 30 days <Icon name="chevron" size={14} /></button><button className="secondary-button compact"><Icon name="download" size={15} />Export report</button></div>
      <div className="metric-grid">
        <MetricCard label="Total call volume" value={business.calls} change={business.change} icon="calls" note="Across all agents" />
        <MetricCard label="Average duration" value="7m 24s" change="+0.8%" icon="clock" note="Per connected call" />
        <MetricCard label="Response delay" value="620 ms" change="-8.2%" icon="analytics" note="Median first response" />
        <MetricCard label="Resolution rate" value={business.success} change="+2.3%" icon="check" note="Resolved without transfer" />
      </div>
      <section className="panel analytics-chart-panel">
        <div className="panel-heading"><div><h2>Conversation performance</h2><p>Call volume and resolution rate · Last 30 days</p></div><div className="chart-legend"><span><i className="legend-dot teal" />Call volume</span><span><i className="legend-dot purple-dot" />Resolution rate</span></div></div>
        <div className="analytics-graph"><div className="graph-y-labels"><span>3k</span><span>2k</span><span>1k</span><span>0</span></div><svg viewBox="0 0 900 240" preserveAspectRatio="none" role="img" aria-label="Call volume and resolution rate chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#30bba7" stopOpacity=".22" /><stop offset="100%" stopColor="#30bba7" stopOpacity="0" /></linearGradient></defs><path d={business.volume.map((value, index) => `${index === 0 ? "M" : "L"}${index * (900 / (business.volume.length - 1))},${220 - value * 1.8}`).join(" ") + " L900,240 L0,240 Z"} fill="url(#chartFill)" /><path d={business.volume.map((value, index) => `${index === 0 ? "M" : "L"}${index * (900 / (business.volume.length - 1))},${220 - value * 1.8}`).join(" ")} fill="none" stroke="#24ab99" strokeWidth="3" vectorEffect="non-scaling-stroke" /><path d="M0 75 C90 65 130 90 200 70 S320 85 390 67 S520 70 590 61 S720 75 800 52 S860 59 900 45" fill="none" stroke="#8870d8" strokeWidth="2" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" /></svg></div>
        <div className="graph-x-labels"><span>Dec 1</span><span>Dec 6</span><span>Dec 11</span><span>Dec 16</span><span>Dec 21</span><span>Dec 26</span><span>Dec 30</span></div>
      </section>
      <section className="panel table-panel"><div className="panel-heading"><div><h2>Agent comparison</h2><p>Compare resolution and caller sentiment by agent.</p></div><span className="sample-label">Sample data</span></div><div className="comparison-list">{agents.map((agent, index) => <div className="comparison-row" key={agent.id}><span className="agent-avatar agent-avatar-voice"><Icon name={agent.type === "Voice" ? "mic" : agent.type === "Text chat" ? "agents" : "database"} size={17} /></span><strong>{agent.name}</strong><span className="comparison-calls">{[842, 616, 318][index % 3]} calls</span><div className="comparison-track"><span style={{ width: `${[94, 89, 96][index % 3]}%` }} /></div><b>{[94, 89, 96][index % 3]}%</b></div>)}</div></section>
    </div>
  );
}

export function QualityScreen({ calls, onSelectCall }: { calls: CallRecord[]; onSelectCall: (call: CallRecord) => void }) {
  const flagged = calls.filter((call) => call.score < 85 || call.sentiment === "Negative");
  return (
    <div className="screen-stack">
      <div className="qa-summary-row"><div className="qa-summary-card"><span className="qa-summary-icon green"><Icon name="check" /></span><span><strong>96.4%</strong><small>Calls passing quality checks</small></span></div><div className="qa-summary-card"><span className="qa-summary-icon amber"><Icon name="eye" /></span><span><strong>{flagged.length} calls</strong><small>Need a human review</small></span></div><div className="qa-summary-card"><span className="qa-summary-icon red"><Icon name="shield" /></span><span><strong>1 potential</strong><small>Policy issue detected</small></span></div></div>
      <section className="panel table-panel"><div className="panel-heading"><div><h2>Review queue</h2><p>Flagged calls and score thresholds · Minimum pass score 80</p></div><button className="select-button"><Icon name="filter" size={15} />All flags <Icon name="chevron" size={14} /></button></div>
        <div className="qa-list">{flagged.length ? flagged.map((call) => <button className="qa-row" type="button" key={call.id} onClick={() => onSelectCall(call)}><span className={`qa-score ${call.score < 70 ? "low" : "mid"}`}>{call.score}</span><span className="qa-row-content"><strong>{call.name} <small>· {call.agent}</small></strong><span>{call.score < 70 ? "Call ended before resolution" : "Review transfer and policy language"}</span><small>{call.time} · {call.duration}</small></span><StatusPill>{call.score < 70 ? "Needs review" : "Flagged"}</StatusPill><Icon name="chevron" size={16} /></button>) : <div className="empty-state">No flagged calls for this business.</div>}</div>
      </section>
      <div className="threshold-card"><Icon name="shield" size={17} /><div><strong>Review thresholds</strong><span>Calls below 80 are added to the review queue. Potential policy language is always flagged for a human review.</span></div><button className="text-link" type="button">Configure</button></div>
    </div>
  );
}

export function SettingsScreen({ onToast }: { onToast: (message: string) => void }) {
  const [tab, setTab] = useState("Team & access");
  const [retention, setRetention] = useState("90 days");
  const tabs = ["Team & access", "Connected services", "Data & retention", "Audit history"];
  return (
    <div className="settings-layout">
      <nav className="settings-tabs" aria-label="Settings sections">{tabs.map((item) => <button className={tab === item ? "settings-tab active" : "settings-tab"} type="button" key={item} onClick={() => setTab(item)}>{item}<Icon name="chevron" size={14} /></button>)}</nav>
      <section className="panel settings-content">
        {tab === "Team & access" && <><div className="panel-heading"><div><h2>Team & access</h2><p>Manage who can access this business.</p></div><button className="secondary-button compact" type="button" onClick={() => onToast("Invite flow is ready to connect to your identity provider.")}><Icon name="plus" size={15} />Invite member</button></div><div className="member-list">{[["Olivia Martin", "olivia@northstar.example", "Owner", "OM"], ["Noah Williams", "noah@northstar.example", "Admin", "NW"], ["Sophia Patel", "sophia@northstar.example", "Analyst", "SP"]].map((member) => <div className="member-row" key={member[0]}><span className="avatar avatar-soft">{member[3]}</span><span><strong>{member[0]}</strong><small>{member[1]}</small></span><StatusPill>{member[2]}</StatusPill><button className="icon-button" aria-label={`Member settings for ${member[0]}`}><Icon name="more" /></button></div>)}</div><div className="permission-note"><Icon name="shield" size={16} />Role-based permissions keep agent publishing and call exports restricted to approved team members.</div></>}
        {tab === "Connected services" && <><div className="panel-heading"><div><h2>Connected services</h2><p>Manage integrations for your workspace.</p></div></div>{[["OpenAI", "Realtime voice and model access", "Connected"], ["Microsoft Entra ID", "Team single sign-on", "Connected"], ["Phone provider", "Numbers and call routing", "Not connected"], ["Data warehouse", "Read-only SQL agent access", "Not connected"]].map((service) => <div className="service-row" key={service[0]}><span className="service-icon"><Icon name={service[0] === "Data warehouse" ? "database" : service[0] === "Phone provider" ? "phone" : "link"} /></span><span><strong>{service[0]}</strong><small>{service[1]}</small></span><StatusPill>{service[2]}</StatusPill><button className="secondary-button compact" onClick={() => onToast(`${service[0]} settings opened in preview.`)}>{service[2] === "Connected" ? "Manage" : "Connect"}</button></div>)}</>}
        {tab === "Data & retention" && <><div className="panel-heading"><div><h2>Data & retention</h2><p>Choose how long recordings and transcripts are kept.</p></div></div><div className="setting-row"><span><strong>Call recordings</strong><small>Delete recordings after the selected period.</small></span><select value={retention} onChange={(event) => setRetention(event.target.value)}><option>30 days</option><option>90 days</option><option>180 days</option><option>1 year</option></select></div><div className="setting-row"><span><strong>Transcript retention</strong><small>Keep searchable transcripts for your team.</small></span><select defaultValue="1 year"><option>90 days</option><option>1 year</option><option>Indefinitely</option></select></div><div className="permission-note"><Icon name="shield" size={16} />Retention settings are shown for preview. Confirm applicable consent and privacy requirements before enabling call recording.</div></>}
        {tab === "Audit history" && <><div className="panel-heading"><div><h2>Audit history</h2><p>Recent changes made in this business.</p></div><button className="secondary-button compact"><Icon name="download" size={15} />Export log</button></div>{[["Olivia Martin", "Published Ava · Patient Concierge v4", "Today, 9:42 AM"], ["Noah Williams", "Updated business hours for +1 (415) 555-0182", "Yesterday, 4:18 PM"], ["Sophia Patel", "Added Patient welcome guide.pdf", "Dec 16, 2026"], ["Olivia Martin", "Changed call recording retention to 90 days", "Dec 14, 2026"]].map((item) => <div className="audit-row" key={item[1]}><span className="audit-dot" /><span><strong>{item[0]}</strong><small>{item[1]}</small></span><time>{item[2]}</time></div>)}</>}
      </section>
    </div>
  );
}

export function CallDetailScreen({ call, onBack }: { call: CallRecord; onBack: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [reviewComplete, setReviewComplete] = useState(false);
  const [position, setPosition] = useState(38);
  const [finding, setFinding] = useState("finding-1");
  useEffect(() => {
    const lineId = finding === "finding-1" ? "line-4" : "line-5";
    document.getElementById(lineId)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [finding]);
  return (
    <div className="screen-stack call-detail-screen">
      <button className="back-link" type="button" onClick={onBack}><Icon name="back" size={17} />Back to call history</button>
      <div className="call-detail-header"><div><div className="detail-eyebrow">CALL · {call.id.toUpperCase()}</div><h2>{call.name}<span className="detail-dot">·</span><span>{call.time}</span></h2><div className="detail-tags"><StatusPill>{call.outcome}</StatusPill><span className={`sentiment sentiment-${call.sentiment.toLowerCase()}`}><i />{call.sentiment} sentiment</span><span>{call.direction} · {call.duration}</span></div></div><button className="secondary-button compact"><Icon name="download" size={15} />Export call</button></div>
      <div className="call-detail-grid">
        <section className="panel recording-panel">
          <div className="panel-heading"><div><h3>Recording & transcript</h3><p>Caller and AI agent · {call.duration}</p></div><button className="icon-button" aria-label="More recording actions"><Icon name="more" /></button></div>
          <div className="recording-player"><button className="player-button" type="button" aria-label={playing ? "Pause recording" : "Play recording"} onClick={() => setPlaying((value) => !value)}><Icon name={playing ? "pause" : "play"} size={18} /></button><div className="recording-track"><input aria-label="Recording position" type="range" min="0" max="100" value={position} onChange={(event) => setPosition(Number(event.target.value))} /><div className="recording-time"><span>{playing ? "01:42" : "01:42"}</span><span>{call.duration}</span></div></div><button className="speed-button" type="button">1×</button></div>
          <div className="transcript-list">
            <TranscriptLine id="line-1" speaker="AI agent" time="00:04">Thanks for calling. This is your virtual assistant. How can I help you today?</TranscriptLine>
            <TranscriptLine id="line-2" speaker={call.name} time="00:12">Hi, I have a question about my account and the next step I should take.</TranscriptLine>
            <TranscriptLine id="line-3" speaker="AI agent" time="00:19">I can help point you in the right direction. What would you like to know?</TranscriptLine>
            <TranscriptLine id="line-4" speaker={call.name} time="00:31" active={finding === "finding-1"}>I’m not sure whether this needs a specialist. Can you help me figure that out?</TranscriptLine>
            <TranscriptLine id="line-5" speaker="AI agent" time="00:39" active={finding === "finding-2"}>I can help with general questions. For account-specific support, I can connect you with our team.</TranscriptLine>
            <TranscriptLine id="line-6" speaker={call.name} time="00:52">That sounds good, thank you.</TranscriptLine>
            <TranscriptLine id="line-7" speaker="AI agent" time="00:57">You’re welcome. I’ve recorded your request for the team.</TranscriptLine>
          </div>
          <div className="transcript-footnote"><Icon name="spark" size={14} />Transcript generated automatically · Review before sharing</div>
        </section>
        <aside className="call-detail-aside">
          <section className="panel detail-info-panel"><div className="panel-heading"><div><h3>Call summary</h3><p>Generated summary</p></div></div><p className="summary-text">{call.name} contacted the team with a service request. The agent clarified the caller’s needs, explained the available next step, and confirmed how the request would be followed up.</p><div className="summary-divider" /><div className="detail-info-row"><span>Outcome</span><StatusPill>{call.outcome}</StatusPill></div><div className="detail-info-row"><span>Agent</span><strong>{call.agent}</strong></div><div className="detail-info-row"><span>Disconnect reason</span><strong>{call.disconnect}</strong></div><div className="detail-info-row"><span>Caller sentiment</span><span className={`sentiment sentiment-${call.sentiment.toLowerCase()}`}><i />{call.sentiment}</span></div></section>
          <section className="panel detail-info-panel"><div className="panel-heading"><div><h3>Quality review</h3><p>Score and flagged findings</p></div><span className={`qa-score ${call.score < 70 ? "low" : "high"}`}>{call.score}</span></div><div className="qa-finding-list">
            <button className={finding === "finding-1" ? "qa-finding selected" : "qa-finding"} type="button" onClick={() => setFinding("finding-1")}><span className="finding-dot amber" /><span><strong>Potentially sensitive request</strong><small>Review caller context</small></span><span>00:31</span></button>
            <button className={finding === "finding-2" ? "qa-finding selected" : "qa-finding"} type="button" onClick={() => setFinding("finding-2")}><span className="finding-dot green" /><span><strong>Safe response detected</strong><small>Support boundary acknowledged</small></span><span>00:39</span></button>
          </div><button className="secondary-button full-width" type="button" onClick={() => setReviewComplete(true)}>{reviewComplete ? "Review complete" : "Mark review complete"}</button></section>
          <section className="panel detail-info-panel"><div className="panel-heading"><div><h3>Tool actions</h3><p>Actions taken during this call</p></div></div><div className="tool-action-row"><span className="tool-action-icon"><Icon name="check" size={15} /></span><span><strong>Support request recorded</strong><small>Success · 00:57</small></span><Icon name="check" size={15} /></div></section>
        </aside>
      </div>
    </div>
  );
}

function TranscriptLine({ id, speaker, time, children, active = false }: { id: string; speaker: string; time: string; children: ReactNode; active?: boolean }) {
  return <div id={id} className={active ? "transcript-line highlighted" : "transcript-line"}><div className="transcript-meta"><strong>{speaker}</strong><time>{time}</time></div><p>{children}</p></div>;
}

export function AgentEditor({
  agent,
  knowledgeSources,
  onBack,
  onSave,
  onPublish,
  onToast,
}: {
  agent: Agent;
  knowledgeSources: KnowledgeSource[];
  onBack: () => void;
  onSave: (agent: Agent) => void;
  onPublish: (agent: Agent) => void;
  onToast: (message: string) => void;
}) {
  const [draft, setDraft] = useState(agent);
  const [section, setSection] = useState("Basics");
  const [testMode, setTestMode] = useState<"chat" | "voice">("chat");
  const [testPassed, setTestPassed] = useState(agent.status === "Published");
  const [agentUuid, setAgentUuid] = useState("");
  const [chatText, setChatText] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: "Hi! I’m ready for a quick preview. Ask me something your agent should know." },
  ]);
  const publishedVersion = useRef(agent.status === "Published" ? agent.version : 0);
  const voice = useVoiceSession();
  useEffect(() => {
    if (voice.phase === "connected") {
      setTestPassed(true);
    }
  }, [voice.phase]);
  const sqlAgent = draft.type === "Text-to-SQL";
  const sections = ["Basics", ...(sqlAgent ? ["Data Sources"] : ["Voice & Language"]), "Instructions", "Tools", "Knowledge", "Vision", "Versions"];
  const publishBlockers = [
    !draft.name.trim() ? "Add an agent name." : "",
    !draft.instructions.trim() ? "Add agent instructions." : "",
    !testPassed ? "Run a successful test before publishing." : "",
  ].filter(Boolean);
  const update = (patch: Partial<Agent>) => {
    setDraft((current) => ({
      ...current,
      ...patch,
      status: current.status === "Published" ? "Draft" : current.status,
    }));
    setTestPassed(false);
  };
  const sendPreview = () => {
    if (!chatText.trim()) return;
    const prompt = chatText.trim();
    setMessages((items) => [...items, { role: "user", text: prompt }, { role: "assistant", text: `Preview response for “${prompt}”: I’ll use the instructions and knowledge configured for ${draft.name || "this agent"}. Connect your live services to test a real response.` }]);
    setChatText("");
    setTestPassed(true);
  };
  const publish = () => {
    if (publishBlockers.length) return;
    const version = publishedVersion.current
      ? Math.max(draft.version + 1, publishedVersion.current + 1)
      : draft.version;
    const published = { ...draft, status: "Published" as const, version };
    publishedVersion.current = version;
    setDraft(published);
    setTestPassed(true);
    onPublish(published);
  };
  const renderSection = () => {
    if (section === "Basics") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Basics</h2><p>Give your agent an identity and choose how it works.</p></div>
      <label className="form-field">Agent name<input value={draft.name} onChange={(event) => update({ name: event.target.value })} placeholder="e.g. Patient concierge" /></label>
      <label className="form-field">Description<span className="field-hint">A short description of what this agent does.</span><textarea rows={3} value={draft.description} onChange={(event) => update({ description: event.target.value })} placeholder="Describe the job this agent does..." /></label>
      <label className="form-field">Agent type<select value={draft.type} onChange={(event) => { const type = event.target.value as Agent["type"]; update({ type, model: type === "Voice" ? "gpt-realtime" : type === "Text chat" ? "gpt-4.1-mini" : "gpt-4.1" }); setSection(type === "Text-to-SQL" ? "Data Sources" : "Voice & Language"); }}><option>Voice</option><option>Text chat</option><option>Text-to-SQL</option></select></label>
      <label className="form-field">Model<select value={draft.model} onChange={(event) => update({ model: event.target.value })}><option>gpt-realtime</option><option>gpt-4.1</option><option>gpt-4.1-mini</option></select><span className="field-hint">Choose a model that fits the agent’s task and latency needs.</span></label>
    </div>;
    if (section === "Voice & Language") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Voice & language</h2><p>Set how your voice agent sounds and understands callers.</p></div>
      <label className="form-field">Spoken language<select value={draft.language} onChange={(event) => update({ language: event.target.value })}><option>English (US)</option><option>English (UK)</option><option>Spanish</option><option>French</option><option>German</option></select></label>
      {draft.type === "Voice" ? <><label className="form-field">Agent voice<select value={draft.voice} onChange={(event) => update({ voice: event.target.value })}><option value="marin">Marin · Warm and clear</option><option value="cedar">Cedar · Calm and steady</option><option value="alloy">Alloy · Bright and balanced</option></select></label><div className="voice-sample"><button className="play-sample" type="button" onClick={() => onToast("Voice sample preview is not connected yet.")}><Icon name="play" size={15} /></button><span><strong>Hear a voice sample</strong><small>Preview the selected voice before publishing.</small></span><span className="sample-wave">▂ ▄ ▆ ▄ ▂</span></div><div className="editor-info-card"><Icon name="mic" size={18} /><span><strong>Natural turn-taking</strong><small>Agents listen for the end of a caller’s turn and respond conversationally.</small></span><span className="toggle-switch on" /></div></> : <div className="editor-info-card"><Icon name="agents" size={18} /><span><strong>Text chat agent</strong><small>Voice settings are not required for this agent type.</small></span></div>}
    </div>;
    if (section === "Data Sources") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Data sources</h2><p>Connect approved data for safe, read-only answers.</p></div>
      <div className="read-only-banner"><Icon name="shield" size={19} /><span><strong>Read-only access</strong><small>This agent can query approved data but cannot change records.</small></span><StatusPill>Enforced</StatusPill></div>
      <label className="form-field">Data connection<select><option>Choose a connected warehouse</option><option>Northstar analytics · PostgreSQL</option><option>Operations reporting · BigQuery</option></select></label>
      <label className="form-field">Allowed schemas<div className="check-list"><label><input type="checkbox" defaultChecked />analytics_public</label><label><input type="checkbox" />reporting_views</label></div></label>
      <div className="editor-info-card"><Icon name="database" size={18} /><span><strong>Query guardrails are active</strong><small>Only SELECT statements and approved views will be allowed.</small></span><StatusPill>Read-only</StatusPill></div>
    </div>;
    if (section === "Instructions") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Instructions</h2><p>Describe the role, tone, guardrails, and how the agent should respond.</p></div>
      <label className="form-field">System instructions<textarea className="instructions-editor" rows={14} value={draft.instructions} onChange={(event) => update({ instructions: event.target.value })} placeholder="You are a helpful agent for..." /><span className="field-hint">Be specific about what the agent should and should not do.</span></label>
      <div className="editor-info-card"><Icon name="spark" size={18} /><span><strong>Make boundaries explicit</strong><small>Tell your agent when to ask a clarifying question or transfer to a person.</small></span></div>
    </div>;
    if (section === "Tools") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Tools</h2><p>Give the agent approved ways to take action.</p></div>
      {["Appointment lookup", "Schedule appointment", "Transfer to a person", "Send follow-up SMS"].map((tool, index) => <label className="tool-toggle-row" key={tool}><span className="tool-action-icon"><Icon name={index === 2 ? "phone" : index === 3 ? "send" : "calendar"} size={16} /></span><span><strong>{tool}</strong><small>{["Look up availability from your scheduling system.", "Create and update appointment requests.", "Route a caller to the right team.", "Send a confirmation with caller consent."][index]}</small></span><input type="checkbox" defaultChecked={index === 0 || index === 2} /></label>)}
    </div>;
    if (section === "Knowledge") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Knowledge</h2><p>Select the sources this agent can reference.</p></div>
      {knowledgeSources.length ? knowledgeSources.map((source) => <label className="knowledge-choice" key={source.id}><input type="checkbox" defaultChecked={source.agents.includes(agent.name)} /><span className={`file-type-icon ${source.kind.toLowerCase()}`}>{source.kind === "Website" ? <Icon name="globe" size={15} /> : source.kind === "Word" ? "W" : source.kind.slice(0, 3).toUpperCase()}</span><span><strong>{source.name}</strong><small>{source.kind} · {source.size} · Updated {source.updated}</small></span><StatusPill>{source.status}</StatusPill></label>) : <div className="empty-state">Add a knowledge source to this business to assign it here.</div>}
      <button className="secondary-button" type="button" onClick={() => onToast("Knowledge library opened in preview.")}><Icon name="plus" size={15} />Add knowledge source</button>
    </div>;
    if (section === "Vision") return <div className="editor-form">
      <div className="editor-section-heading"><h2>Vision</h2><p>Allow the agent to interpret images shared by a caller.</p></div>
      <div className="vision-toggle-card"><span className="vision-icon"><Icon name="eye" size={19} /></span><div><strong>Image understanding</strong><small>Let callers share an image for the agent to describe or identify.</small></div><input type="checkbox" /></div>
      <div className="vision-note"><Icon name="shield" size={16} /><span>Images may contain sensitive information. Explain how images are handled and avoid making high-stakes decisions from an image alone.</span></div>
    </div>;
    return <div className="editor-form">
      <div className="editor-section-heading"><h2>Versions</h2><p>Review published versions and restore a previous configuration.</p></div>
      {[draft.version, Math.max(1, draft.version - 1), Math.max(1, draft.version - 2)].filter((version, index, list) => list.indexOf(version) === index).map((version, index) => <div className="version-row" key={version}><span className={index === 0 ? "version-dot current" : "version-dot"} /><span><strong>Version {version} {index === 0 ? "· Current draft" : ""}</strong><small>{index === 0 ? "Edited just now" : `Published ${index === 1 ? "Dec 12, 2026" : "Dec 04, 2026"}`}</small></span>{index > 0 && <button className="secondary-button compact" type="button" onClick={() => { update({ version, status: "Draft" }); setTestPassed(false); onToast(`Version ${version} restored as a draft. Review and test before publishing.`); }}>Rollback</button>}{index === 0 && <StatusPill>{draft.status}</StatusPill>}</div>)}
      <p className="field-hint version-hint">Rollback creates a new draft. It never overwrites your published history.</p>
    </div>;
  };

  return (
    <div className="agent-editor">
      <div className="editor-topbar">
        <div className="editor-title"><button className="icon-button" type="button" aria-label="Back to agents" onClick={onBack}><Icon name="back" /></button><div><span className="detail-eyebrow">AGENT EDITOR</span><h2>{draft.name || "New agent"}</h2></div></div>
        <div className="editor-actions"><StatusPill>{draft.status}</StatusPill><span className="version-label">v{draft.version}</span><button className="secondary-button compact" type="button" onClick={() => { const saved = { ...draft, status: "Draft" as const }; setDraft(saved); onSave(saved); onToast("Draft saved in this preview."); }}>Save draft</button><button className="secondary-button compact" type="button" onClick={() => setTestMode("chat")}>Test</button><button className="primary-button compact" type="button" disabled={publishBlockers.length > 0} title={publishBlockers.join(" ")} onClick={publish}>Publish</button></div>
      </div>
      <div className="editor-workspace">
        <nav className="editor-nav" aria-label="Agent setup sections">{sections.map((item) => <button className={section === item ? "editor-nav-item active" : "editor-nav-item"} key={item} type="button" onClick={() => setSection(item)}><Icon name={item === "Basics" ? "overview" : item === "Voice & Language" ? "mic" : item === "Instructions" ? "file" : item === "Tools" ? "settings" : item === "Knowledge" ? "knowledge" : item === "Data Sources" ? "database" : item === "Vision" ? "eye" : "refresh"} size={16} />{item}{item === "Versions" && <span className="editor-nav-count">{draft.version}</span>}</button>)}</nav>
        <main className="editor-middle">
          <div className="editor-section-scroll">{renderSection()}</div>
          <div className="publish-blockers">{publishBlockers.length ? <><strong>Publishing is blocked</strong><ul>{publishBlockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul></> : <span className="blockers-ready"><Icon name="check" size={15} />Required settings complete · ready to publish</span>}</div>
        </main>
        <aside className="agent-test-panel">
          <div className="test-panel-heading"><div><span className="detail-eyebrow">SANDBOX</span><h3>Test your agent</h3></div><span className="sandbox-dot">●</span></div>
          <div className="test-mode-tabs"><button type="button" className={testMode === "chat" ? "test-mode active" : "test-mode"} onClick={() => setTestMode("chat")}>Chat</button><button type="button" className={testMode === "voice" ? "test-mode active" : "test-mode"} onClick={() => setTestMode("voice")}>Voice</button></div>
          {testMode === "chat" ? <div className="chat-sandbox"><span className="preview-label">LOCAL PREVIEW</span><div className="sandbox-messages">{messages.map((message, index) => <div className={`sandbox-message ${message.role}`} key={`${message.role}-${index}`}><span>{message.role === "assistant" ? draft.name || "Agent" : "You"}</span><p>{message.text}</p></div>)}</div><form className="sandbox-input" onSubmit={(event) => { event.preventDefault(); sendPreview(); }}><input value={chatText} onChange={(event) => setChatText(event.target.value)} placeholder="Ask your agent something..." /><button className="send-button" type="submit" disabled={!chatText.trim()} aria-label="Send message"><Icon name="send" size={16} /></button></form><p className="sandbox-footnote">Preview responses are illustrative and do not call a live model.</p></div> : <div className="voice-sandbox"><div className={`voice-orb voice-orb-${voice.phase}`}><Icon name="mic" size={25} /></div><strong>{voice.phase === "connected" ? "You're connected" : voice.phase === "connecting" ? "Connecting…" : "Try a live voice call"}</strong><p>Connect with the real-time voice session for this agent.</p>{voice.phase === "idle" || voice.phase === "error" ? <><label className="field-label-small" htmlFor="agent-uuid">Backend agent UUID</label><input id="agent-uuid" value={agentUuid} onChange={(event) => setAgentUuid(event.target.value)} placeholder="Paste an agent UUID" /><button className="primary-button full-width" type="button" onClick={() => void voice.start(agentUuid)} disabled={!agentUuid.trim()}><Icon name="mic" size={16} />Start voice test</button></> : <button className="stop-voice-button" type="button" onClick={voice.stop}><span />Stop voice test</button>}{voice.error && <p className="voice-error" role="alert">{voice.error}</p>}<audio ref={voice.audioRef} autoPlay playsInline /><p className="sandbox-footnote">Microphone access is only used for this test session.</p></div>}
          {publishBlockers.length > 0 && <div className="test-requirement"><Icon name="shield" size={15} /><span>{publishBlockers.length} requirement{publishBlockers.length === 1 ? "" : "s"} left before publishing</span></div>}
          {testPassed && <div className="test-passed"><Icon name="check" size={15} />Test completed</div>}
          <button className="run-test-button" type="button" onClick={() => { setTestMode("chat"); onToast("Send a message in the local preview to record a test result."); }}>Run test <Icon name="arrow" size={14} /></button>
        </aside>
      </div>
    </div>
  );
}

export function CampaignWizard({
  agents,
  onBack,
  onLaunch,
}: {
  agents: Agent[];
  onBack: () => void;
  onLaunch: (name: string, agent: string, eligibleContacts: number) => void;
}) {
  const steps = ["Details", "Agent", "Contacts", "Schedule & Retries", "Compliance", "Review"];
  const voiceAgents = agents.filter((item) => item.type === "Voice" && item.status !== "Paused");
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [agent, setAgent] = useState(voiceAgents[0]?.name ?? "");
  const [contactList, setContactList] = useState("Appointment reminders · 1,840 contacts");
  const [consent, setConsent] = useState(true);
  const [doNotCall, setDoNotCall] = useState(true);
  const [hours, setHours] = useState(true);
  const contactCounts = contactList.includes("620")
    ? { eligible: 582, excluded: 38, dnc: 16, consent: 13, region: 9 }
    : contactList.includes("2,460")
      ? { eligible: 2_312, excluded: 148, dnc: 60, consent: 52, region: 36 }
      : { eligible: 1_728, excluded: 112, dnc: 46, consent: 38, region: 28 };
  const canContinue = step === 0
    ? name.trim().length > 1
    : step === 1
      ? Boolean(agent)
      : step === 4 || step === 5
        ? consent && doNotCall && hours
        : true;
  const next = () => setStep((current) => Math.min(current + 1, steps.length - 1));
  const previous = () => setStep((current) => Math.max(current - 1, 0));
  return (
    <div className="campaign-wizard">
      <button className="back-link" type="button" onClick={onBack}><Icon name="back" size={17} />Back to campaigns</button>
      <div className="wizard-heading"><div><span className="detail-eyebrow">OUTBOUND CAMPAIGN</span><h2>Create a campaign</h2><p>Configure a thoughtful, compliant outreach journey.</p></div><span className="sample-label">Workspace preview</span></div>
      <div className="wizard-steps">{steps.map((item, index) => <button key={item} className={`wizard-step ${step === index ? "active" : ""} ${step > index ? "complete" : ""}`} type="button" onClick={() => { if (index <= step) setStep(index); }}><span>{step > index ? <Icon name="check" size={14} /> : index + 1}</span><small>{item}</small></button>)}</div>
      <div className="wizard-content-grid">
        <section className="panel wizard-form-panel">
          {step === 0 && <><div className="wizard-step-title"><span>01</span><div><h3>Campaign details</h3><p>Start with a clear name and purpose.</p></div></div><label className="form-field">Campaign name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Appointment reminders · December" /></label><label className="form-field">Purpose<select><option>Appointment reminder</option><option>Follow-up</option><option>Service update</option><option>Customer feedback</option><option>Other</option></select></label><label className="form-field">Internal notes<textarea rows={3} placeholder="What should your team know about this campaign?" /></label></>}
          {step === 1 && <><div className="wizard-step-title"><span>02</span><div><h3>Choose an agent</h3><p>Select the voice agent that will make these calls.</p></div></div><div className="wizard-agent-list">{voiceAgents.map((item) => <button type="button" key={item.id} className={agent === item.name ? "wizard-agent-card selected" : "wizard-agent-card"} onClick={() => setAgent(item.name)}><span className="agent-avatar agent-avatar-voice"><Icon name="mic" size={18} /></span><span><strong>{item.name}</strong><small>{item.type} · {item.language}</small></span><span className="radio-check">{agent === item.name && <Icon name="check" size={13} />}</span></button>)}</div>{!voiceAgents.length && <div className="empty-state">Create a voice agent before setting up an outbound campaign.</div>}</>}
          {step === 2 && <><div className="wizard-step-title"><span>03</span><div><h3>Select contacts</h3><p>Choose an approved list and review eligibility.</p></div></div><label className="form-field">Contact list<select value={contactList} onChange={(event) => setContactList(event.target.value)}><option>Appointment reminders · 1,840 contacts</option><option>Recent follow-ups · 620 contacts</option><option>All opted-in contacts · 2,460 contacts</option></select></label><div className="contact-count-cards"><div><span className="eligible-dot" /><small>Eligible to call</small><strong>{contactCounts.eligible.toLocaleString()}</strong></div><div><span className="excluded-dot" /><small>Excluded</small><strong>{contactCounts.excluded.toLocaleString()}</strong></div></div><div className="exclusion-reasons"><strong>Excluded contacts</strong><span>Do-not-call list <b>{contactCounts.dnc}</b></span><span>No recorded consent <b>{contactCounts.consent}</b></span><span>Outside calling region <b>{contactCounts.region}</b></span></div></>}
          {step === 3 && <><div className="wizard-step-title"><span>04</span><div><h3>Schedule & retries</h3><p>Call at appropriate times and limit repeat attempts.</p></div></div><div className="form-row"><label className="form-field">Start date<input type="date" defaultValue="2026-12-21" /></label><label className="form-field">Start time<input type="time" defaultValue="09:00" /></label></div><div className="form-row"><label className="form-field">Calling window<select defaultValue="Local business hours"><option>Local business hours</option><option>Weekdays, 9 AM–5 PM</option><option>Custom schedule</option></select></label><label className="form-field">Time zone<select><option>Contact local time</option><option>Eastern Time</option><option>Pacific Time</option></select></label></div><label className="form-field">Maximum attempts<select defaultValue="2 attempts"><option>1 attempt</option><option>2 attempts</option><option>3 attempts</option></select></label><label className="checkbox-setting"><input type="checkbox" defaultChecked /><span>Retry unanswered calls after <select defaultValue="4 hours"><option>2 hours</option><option>4 hours</option><option>1 day</option></select></span></label></>}
          {step === 4 && <><div className="wizard-step-title"><span>05</span><div><h3>Compliance checks</h3><p>Confirm consent and guardrails before the campaign can run.</p></div></div><label className="compliance-check"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span><strong>Consent verified</strong><small>Every contact has provided permission to receive this call.</small></span><StatusPill>{consent ? "Verified" : "Required"}</StatusPill></label><label className="compliance-check"><input type="checkbox" checked={doNotCall} onChange={(event) => setDoNotCall(event.target.checked)} /><span><strong>Do-not-call screening</strong><small>Contacts on suppression lists will be excluded before each attempt.</small></span><StatusPill>{doNotCall ? "Enabled" : "Required"}</StatusPill></label><label className="compliance-check"><input type="checkbox" checked={hours} onChange={(event) => setHours(event.target.checked)} /><span><strong>Calling window enforced</strong><small>Calls respect local-time restrictions and configured quiet hours.</small></span><StatusPill>{hours ? "Enabled" : "Required"}</StatusPill></label><div className="compliance-warning"><Icon name="shield" size={17} />Campaigns cannot start until every compliance check is confirmed.</div></>}
          {step === 5 && <><div className="wizard-step-title"><span>06</span><div><h3>Review before launch</h3><p>Make sure everything is ready to go.</p></div></div><div className="review-summary">{[["Campaign", name || "Untitled campaign"], ["Agent", agent], ["Contact list", contactList], ["Calling window", "Weekdays · local business hours"], ["Retries", "Up to 2 attempts"], ["Compliance", consent && doNotCall && hours ? "All checks passed" : "Checks incomplete"]].map((row) => <div key={row[0]}><span>{row[0]}</span><strong>{row[1]}</strong></div>)}</div><div className="review-contact-status"><span><i className="eligible-dot" />{contactCounts.eligible.toLocaleString()} eligible contacts</span><span><i className="excluded-dot" />{contactCounts.excluded.toLocaleString()} excluded</span></div><div className="exclusion-reasons"><strong>Exclusion reasons</strong><span>Do-not-call list <b>{contactCounts.dnc}</b></span><span>No recorded consent <b>{contactCounts.consent}</b></span><span>Outside calling region <b>{contactCounts.region}</b></span></div><div className="compliance-warning"><Icon name="spark" size={17} />Final contact eligibility is checked again when the campaign starts.</div></>}
          <div className="wizard-footer"><button className="secondary-button" type="button" onClick={step === 0 ? onBack : previous}>{step === 0 ? "Cancel" : "Back"}</button><span>Step {step + 1} of {steps.length}</span>{step < steps.length - 1 ? <button className="primary-button" type="button" disabled={!canContinue} onClick={next}>Continue <span>→</span></button> : <button className="primary-button" type="button" disabled={!canContinue} onClick={() => onLaunch(name, agent, contactCounts.eligible)}>Start campaign <Icon name="arrow" size={15} /></button>}</div>
        </section>
        <aside className="panel wizard-summary">
          <span className="summary-card-kicker"><Icon name="eye" size={15} />CAMPAIGN PREVIEW</span>
          <h3>{name || "Your campaign"}</h3><p>{agent || "Choose an agent"} will contact eligible people in your selected list.</p>
          <div className="summary-divider" /><div className="summary-count"><span>Estimated eligible contacts</span><strong>{contactCounts.eligible.toLocaleString()}</strong></div><div className="summary-count"><span>Excluded before launch</span><strong className="text-amber">{contactCounts.excluded.toLocaleString()}</strong></div>
          <div className="mini-progress"><span style={{ width: `${step * 16}%` }} /></div><small>{steps[step]} · Setup progress</small>
          <div className="wizard-side-note"><Icon name="shield" size={15} /><span>Consent, suppression lists, and local calling hours are checked before every call.</span></div>
          <span className="sample-label">No calls will be placed from this preview</span>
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
