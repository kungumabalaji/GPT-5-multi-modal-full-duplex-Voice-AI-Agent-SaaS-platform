import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";
import { type Agent, type Business, type CallRecord, type TeamMember } from "./data";
import {
  AgentEditor,
  AgentsScreen,
  AnalyticsScreen,
  CallDetailScreen,
  CampaignsScreen,
  CallsScreen,
  Icon,
  KnowledgeScreen,
  OverviewScreen,
  PhoneNumbersScreen,
  QualityScreen,
  ScreenTitle,
  SettingsScreen,
  Toast,
  type ScreenMeta,
} from "./screens";

const navigation: ScreenMeta[] = [
  { key: "overview", label: "Overview", icon: "overview" },
  { key: "agents", label: "AI Agents", icon: "agents" },
  { key: "knowledge", label: "Knowledge Base", icon: "knowledge" },
  { key: "numbers", label: "Phone Numbers", icon: "phone" },
  { key: "campaigns", label: "Campaigns", icon: "campaigns" },
  { key: "calls", label: "Call History", icon: "calls" },
  { key: "analytics", label: "Analytics", icon: "analytics" },
  { key: "quality", label: "Quality Assurance", icon: "quality" },
  { key: "settings", label: "Settings", icon: "settings" },
];

const titles: Record<string, { title: string; subtitle: string }> = {
  overview: { title: "Overview", subtitle: "Here’s what’s happening across your business." },
  agents: { title: "AI Agents", subtitle: "Build, test, and manage your AI workforce." },
  knowledge: { title: "Knowledge Base", subtitle: "Keep the information your agents rely on accurate and up to date." },
  numbers: { title: "Phone Numbers", subtitle: "Manage your inbound lines, routing, and business hours." },
  campaigns: { title: "Campaigns", subtitle: "Plan helpful outbound conversations with the right guardrails." },
  calls: { title: "Call History", subtitle: "Search and review conversations across your business." },
  analytics: { title: "Analytics", subtitle: "Understand how conversations perform over time." },
  quality: { title: "Quality Assurance", subtitle: "Review quality signals and keep every conversation on track." },
  settings: { title: "Settings", subtitle: "Your team and workspace." },
};

function newAgent(businessId: string): Agent {
  return {
    id: "",
    businessId,
    name: "",
    description: "",
    type: "Voice",
    status: "Draft",
    language: "en-GB",
    version: 1,
    model: "gpt-live-1.2",
    voice: "marin",
    instructions: "",
  };
}

const errorText = (cause: unknown) => (cause instanceof Error ? cause.message : "Something went wrong.");

export default function App() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [agents, setAgents] = useState<Agent[]>([]);
  const [calls, setCalls] = useState<CallRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [screen, setScreen] = useState("overview");
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [selectedCallId, setSelectedCallId] = useState<string | null>(null);
  const [screenBeforeCall, setScreenBeforeCall] = useState("calls");
  const [searchTerm, setSearchTerm] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const business = businesses.find((item) => item.id === businessId);
  // Until Microsoft sign-in is connected, act as the first user in the database
  const currentUser = members[0];
  const title = titles[screen] ?? titles.overview;
  const activeNav = selectedCallId ? screenBeforeCall : screen;
  const dismissToast = useCallback(() => setToastMessage(""), []);

  // Load businesses and users once
  useEffect(() => {
    Promise.all([api.tenants(), api.users()])
      .then(([tenantRows, userRows]) => {
        setBusinesses(tenantRows);
        setMembers(userRows);
        setBusinessId((current) => current || tenantRows[0]?.id || "");
        if (!tenantRows.length) setLoading(false);
      })
      .catch((cause: unknown) => {
        setLoadError(errorText(cause));
        setLoading(false);
      });
  }, []);

  const loadCalls = useCallback(() => {
    if (!businessId) return;
    api.calls(businessId)
      .then(setCalls)
      .catch((cause: unknown) => setToastMessage(`Could not load calls: ${errorText(cause)}`));
  }, [businessId]);

  // Load agents and calls whenever the business changes
  useEffect(() => {
    if (!businessId) return;
    let active = true;
    setLoading(true);
    Promise.all([api.agents(businessId), api.calls(businessId)])
      .then(([agentRows, callRows]) => {
        if (!active) return;
        setAgents(agentRows);
        setCalls(callRows);
        setLoadError("");
      })
      .catch((cause: unknown) => { if (active) setLoadError(errorText(cause)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [businessId]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        if (searchRef.current?.getClientRects().length) {
          event.preventDefault();
          searchRef.current.focus();
        }
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const navigateTo = (destination: string) => {
    setSelectedCallId(null);
    setEditingAgent(null);
    setScreen(destination);
    setSidebarOpen(false);
  };

  const openCallDetails = (call: CallRecord) => {
    setScreenBeforeCall(screen);
    setSelectedCallId(call.id);
  };

  const saveAgent = async (agent: Agent, publish: boolean): Promise<Agent | null> => {
    try {
      let saved: Agent;
      if (agent.id) {
        saved = await api.updateAgent(agent, publish ? "published" : undefined);
      } else {
        if (!currentUser) throw new Error("No user found in the database to create the agent as.");
        saved = await api.createAgent(agent, businessId, currentUser.id);
        if (publish) saved = await api.updateAgent(saved, "published");
      }
      setAgents((current) => current.some((item) => item.id === saved.id)
        ? current.map((item) => item.id === saved.id ? saved : item)
        : [saved, ...current]);
      setEditingAgent(saved);
      setToastMessage(publish ? `${saved.name} published (version ${saved.version}).` : `${saved.name} saved.`);
      return saved;
    } catch (cause) {
      setToastMessage(`Could not save the agent: ${errorText(cause)}`);
      return null;
    }
  };

  const renderScreen = () => {
    if (loadError) {
      return <div className="empty-state"><strong>Could not load your data</strong><p>{loadError}</p></div>;
    }
    if (!loading && !businesses.length) {
      return <div className="empty-state"><strong>No business found</strong><p>Add a row to the tenants table in your database, then reload this page.</p></div>;
    }
    if (loading) {
      return <div className="empty-state">Loading…</div>;
    }
    if (selectedCallId) {
      return <CallDetailScreen callId={selectedCallId} onBack={() => { setSelectedCallId(null); setScreen(screenBeforeCall); }} />;
    }
    if (editingAgent) {
      return <AgentEditor
        key={editingAgent.id || "new"}
        agent={editingAgent}
        onBack={() => setEditingAgent(null)}
        onSave={saveAgent}
        onCallEnded={loadCalls}
      />;
    }

    switch (screen) {
      case "agents":
        return <AgentsScreen agents={agents} onOpenAgent={setEditingAgent} onCreate={() => setEditingAgent(newAgent(businessId))} />;
      case "knowledge":
        return <KnowledgeScreen />;
      case "numbers":
        return <PhoneNumbersScreen />;
      case "campaigns":
        return <CampaignsScreen />;
      case "calls":
        return <CallsScreen calls={calls} agents={agents} initialSearch={searchTerm} onSelectCall={openCallDetails} onRefresh={loadCalls} />;
      case "analytics":
        return <AnalyticsScreen agents={agents} calls={calls} />;
      case "quality":
        return <QualityScreen />;
      case "settings":
        return <SettingsScreen members={members} />;
      default:
        return <OverviewScreen agents={agents} calls={calls} onSelectCall={openCallDetails} onNavigate={navigateTo} />;
    }
  };

  const currentTitle = selectedCallId
    ? { title: "Call details", subtitle: "Review the transcript and call information." }
    : editingAgent
      ? { title: "Agent editor", subtitle: "Configure, test, and publish your agent." }
      : title;

  return (
    <div className="app-shell">
      {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" type="button" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-name">mindspeak<span>.ai</span></span>
          <span className="brand-plan">CONTROL CENTRE</span>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              type="button"
              key={item.key}
              className={`nav-item ${activeNav === item.key ? "active" : ""}`}
              onClick={() => navigateTo(item.key)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="sidebar-profile" type="button" onClick={() => navigateTo("settings")}>
            <span className="profile-avatar">{currentUser?.initials ?? "?"}</span><span><strong>{currentUser?.name ?? "No user"}</strong><small>{currentUser?.email ?? "Add a user to the database"}</small></span><Icon name="more" size={17} />
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="global-header">
          <button className="mobile-menu" type="button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><span /><span /><span /></button>
          <label className="business-switcher" aria-label="Select business">
            <span className={`business-monogram monogram-${business?.tone ?? "mint"}`}>{business?.initials ?? "–"}</span>
            <span className="business-switcher-copy"><small>BUSINESS</small><select value={businessId} onChange={(event) => { setBusinessId(event.target.value); setSelectedCallId(null); setEditingAgent(null); }} aria-label="Business">{businesses.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></span>
            <Icon name="chevron" size={15} />
          </label>
          <div className="header-divider" />
          <div className="global-search"><Icon name="search" size={16} /><input ref={searchRef} value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") navigateTo("calls"); }} placeholder="Search calls by caller or agent..." /><kbd>⌘ K</kbd></div>
          <div className="header-actions"><span className="header-user-avatar">{currentUser?.initials ?? "?"}</span></div>
        </header>
        <main className="workspace-main">
          {!editingAgent && !selectedCallId && <ScreenTitle title={currentTitle.title} subtitle={currentTitle.subtitle} />}
          {renderScreen()}
          <footer className="workspace-footer"><span>MindSpeak AI</span><span className="footer-spacer" /><span>© 2026 MindSpeak AI</span></footer>
        </main>
      </div>
      {toastMessage && <Toast message={toastMessage} onClose={dismissToast} />}
    </div>
  );
}
