import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  businesses,
  initialAgents,
  initialCalls,
  initialCampaigns,
  knowledgeSources,
  phoneNumbers,
  type Agent,
  type CallRecord,
  type Campaign,
  type KnowledgeSource,
} from "./data";
import {
  AgentEditor,
  AgentsScreen,
  AnalyticsScreen,
  CallDetailScreen,
  CampaignsScreen,
  CampaignWizard,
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
  overview: { title: "Overview", subtitle: "Here’s what’s happening across your business today." },
  agents: { title: "AI Agents", subtitle: "Build, test, and manage your AI workforce." },
  knowledge: { title: "Knowledge Base", subtitle: "Keep the information your agents rely on accurate and up to date." },
  numbers: { title: "Phone Numbers", subtitle: "Manage your inbound lines, routing, and business hours." },
  campaigns: { title: "Campaigns", subtitle: "Plan helpful outbound conversations with the right guardrails." },
  calls: { title: "Call History", subtitle: "Search and review conversations across your business." },
  analytics: { title: "Analytics", subtitle: "Understand how conversations perform over time." },
  quality: { title: "Quality Assurance", subtitle: "Review quality signals and keep every conversation on track." },
  settings: { title: "Settings", subtitle: "Manage access, integrations, and data policies." },
};

function createAgent(businessId: string): Agent {
  return {
    id: `agent-draft-${Date.now()}`,
    businessId,
    name: "",
    description: "",
    type: "Voice",
    status: "Draft",
    language: "English (US)",
    version: 1,
    model: "gpt-realtime",
    voice: "marin",
    instructions: "",
  };
}

export default function App() {
  const [businessId, setBusinessId] = useState(businesses[0].id);
  const [screen, setScreen] = useState("overview");
  const [agents, setAgents] = useState(initialAgents);
  const [calls] = useState(initialCalls);
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [sources, setSources] = useState(knowledgeSources);
  const [numbers, setNumbers] = useState(phoneNumbers);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null);
  const [screenBeforeCall, setScreenBeforeCall] = useState("calls");
  const [campaignWizardOpen, setCampaignWizardOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [toastMessage, setToastMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const business = businesses.find((item) => item.id === businessId) ?? businesses[0];
  const businessAgents = useMemo(() => agents.filter((item) => item.businessId === businessId), [agents, businessId]);
  const businessCalls = useMemo(() => calls.filter((item) => item.businessId === businessId), [calls, businessId]);
  const businessCampaigns = useMemo(() => campaigns.filter((item) => item.businessId === businessId), [campaigns, businessId]);
  const businessSources = useMemo(() => sources.filter((item) => item.businessId === businessId), [sources, businessId]);
  const businessNumbers = numbers.filter((item) => item.businessId === businessId);
  const title = titles[screen] ?? titles.overview;
  const activeNav = selectedCall ? screenBeforeCall : screen;
  const dismissToast = useCallback(() => setToastMessage(""), []);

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
    setSelectedCall(null);
    setEditingAgent(null);
    setCampaignWizardOpen(false);
    setScreen(destination);
    setSidebarOpen(false);
  };

  const openCallDetails = (call: CallRecord) => {
    setScreenBeforeCall(screen);
    setSelectedCall(call);
  };

  const saveAgent = (agent: Agent) => {
    setAgents((current) => current.some((item) => item.id === agent.id)
      ? current.map((item) => item.id === agent.id ? agent : item)
      : [...current, agent]);
    setEditingAgent(agent);
  };

  const launchCampaign = (name: string, agent: string, eligibleContacts: number) => {
    const newCampaign: Campaign = {
      id: `campaign-${Date.now()}`,
      businessId,
      name: name.trim() || "New campaign",
      agent,
      status: "Scheduled",
      progress: 0,
      calls: `0 / ${eligibleContacts.toLocaleString()}`,
      date: "Ready to schedule",
    };
    setCampaigns((current) => [newCampaign, ...current]);
    setCampaignWizardOpen(false);
    setScreen("campaigns");
    setToastMessage("Campaign saved to this workspace preview. No calls were placed.");
  };

  const renderScreen = () => {
    if (selectedCall) {
      return <CallDetailScreen call={selectedCall} onBack={() => { setSelectedCall(null); setScreen(screenBeforeCall); }} />;
    }
    if (editingAgent) {
      return <AgentEditor
        key={editingAgent.id}
        agent={editingAgent}
        knowledgeSources={businessSources}
        onBack={() => setEditingAgent(null)}
        onSave={(agent) => { saveAgent({ ...agent, status: "Draft" }); setToastMessage("Draft saved in this workspace preview."); }}
        onPublish={(agent) => { saveAgent(agent); setToastMessage(`${agent.name} published as version ${agent.version}.`); }}
        onToast={setToastMessage}
      />;
    }
    if (campaignWizardOpen) {
      return <CampaignWizard agents={businessAgents} onBack={() => setCampaignWizardOpen(false)} onLaunch={launchCampaign} />;
    }

    switch (screen) {
      case "agents":
        return <AgentsScreen agents={businessAgents} onOpenAgent={setEditingAgent} onCreate={() => setEditingAgent(createAgent(businessId))} />;
      case "knowledge":
        return <KnowledgeScreen
          sources={businessSources}
          onAddSource={(source: KnowledgeSource) => setSources((current) => [{ ...source, businessId }, ...current])}
          onToast={setToastMessage}
        />;
      case "numbers":
        return <PhoneNumbersScreen
          numbers={businessNumbers}
          agents={businessAgents.filter((agent) => agent.type === "Voice")}
          onToast={setToastMessage}
          onUpdate={(number) => setNumbers((current) => current.map((item) => item.id === number.id ? number : item))}
        />;
      case "campaigns":
        return <CampaignsScreen campaigns={businessCampaigns} onCreate={() => setCampaignWizardOpen(true)} onToast={setToastMessage} />;
      case "calls":
        return <CallsScreen
          calls={businessCalls}
          agents={businessAgents}
          initialSearch={searchTerm}
          onSelectCall={openCallDetails}
        />;
      case "analytics":
        return <AnalyticsScreen business={business} agents={businessAgents} />;
      case "quality":
        return <QualityScreen calls={businessCalls} onSelectCall={openCallDetails} />;
      case "settings":
        return <SettingsScreen onToast={setToastMessage} />;
      default:
        return <OverviewScreen business={business} calls={businessCalls} onSelectCall={openCallDetails} onNavigate={navigateTo} />;
    }
  };

  const currentTitle = selectedCall
    ? { title: "Call details", subtitle: "Review the recording, transcript, and quality signals." }
    : editingAgent
      ? { title: "Agent editor", subtitle: "Configure, test, and publish your agent." }
      : campaignWizardOpen
        ? { title: "Campaign setup", subtitle: "Set up an outbound campaign step by step." }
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
              {item.key === "quality" && <span className="nav-count">2</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help"><span className="help-mark"><Icon name="spark" size={16} /></span><span><strong>Need a hand?</strong><small>Explore the getting started guide</small></span><Icon name="arrow" size={14} /></div>
          <button className="sidebar-profile" type="button" onClick={() => navigateTo("settings")}>
            <span className="profile-avatar">OM</span><span><strong>Olivia Martin</strong><small>Workspace owner</small></span><Icon name="more" size={17} />
          </button>
        </div>
      </aside>

      <div className="app-main">
        <header className="global-header">
          <button className="mobile-menu" type="button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><span /><span /><span /></button>
          <label className="business-switcher" aria-label="Select business">
            <span className={`business-monogram monogram-${business.tone}`}>{business.initials}</span>
            <span className="business-switcher-copy"><small>BUSINESS</small><select value={businessId} onChange={(event) => { setBusinessId(event.target.value); setSelectedCall(null); setEditingAgent(null); setCampaignWizardOpen(false); }} aria-label="Business"><option value="northstar">Northstar Clinics</option><option value="everline">Everline Retail</option><option value="atlas">Atlas Finance</option></select></span>
            <Icon name="chevron" size={15} />
          </label>
          <div className="header-divider" />
          <div className="global-search"><Icon name="search" size={16} /><input ref={searchRef} value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") navigateTo("calls"); }} placeholder="Search calls, agents, campaigns..." /><kbd>⌘ K</kbd></div>
          <div className="header-actions"><span className="environment-pill"><i />Workspace preview</span><button className="header-icon-button notification-button" type="button" aria-label="Notifications" onClick={() => setToastMessage("You’re all caught up — no new notifications.")}><Icon name="bell" size={18} /><i /></button><span className="header-user-avatar">OM</span></div>
        </header>
        <main className="workspace-main">
          {!editingAgent && !campaignWizardOpen && !selectedCall && <ScreenTitle title={currentTitle.title} subtitle={currentTitle.subtitle} />}
          {renderScreen()}
          <footer className="workspace-footer"><span>MindSpeak AI</span><span>·</span><span>Workspace preview · Sample data</span><span className="footer-spacer" /><button type="button" onClick={() => setToastMessage("Help centre is coming soon.")}>Help centre</button><span>·</span><span>© 2026 MindSpeak AI</span></footer>
        </main>
      </div>
      {toastMessage && <Toast message={toastMessage} onClose={dismissToast} />}
    </div>
  );
}
