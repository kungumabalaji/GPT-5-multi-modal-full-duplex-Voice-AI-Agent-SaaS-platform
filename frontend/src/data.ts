export type Business = {
  id: string;
  name: string;
  initials: string;
  tone: string;
  calls: string;
  inbound: string;
  outbound: string;
  minutes: string;
  success: string;
  change: string;
  volume: number[];
};

export type Agent = {
  id: string;
  businessId: string;
  name: string;
  description: string;
  type: "Voice" | "Text chat" | "Text-to-SQL";
  status: "Published" | "Draft" | "Paused";
  language: string;
  version: number;
  model: string;
  voice: string;
  instructions: string;
};

export type CallRecord = {
  id: string;
  businessId: string;
  name: string;
  initials: string;
  agent: string;
  time: string;
  duration: string;
  direction: "Inbound" | "Outbound";
  outcome: "Resolved" | "Transferred" | "Missed";
  sentiment: "Positive" | "Neutral" | "Negative";
  disconnect: string;
  score: number;
};

export type Campaign = {
  id: string;
  businessId: string;
  name: string;
  agent: string;
  status: "Active" | "Scheduled" | "Completed";
  progress: number;
  calls: string;
  date: string;
};

export const businesses: Business[] = [
  {
    id: "northstar",
    name: "Northstar Clinics",
    initials: "NC",
    tone: "mint",
    calls: "2,481",
    inbound: "1,588",
    outbound: "893",
    minutes: "18,420",
    success: "94.2%",
    change: "+12.8%",
    volume: [34, 52, 43, 68, 51, 82, 62, 74, 59, 91, 68, 86],
  },
  {
    id: "everline",
    name: "Everline Retail",
    initials: "ER",
    tone: "blue",
    calls: "1,864",
    inbound: "1,102",
    outbound: "762",
    minutes: "12,806",
    success: "91.8%",
    change: "+8.4%",
    volume: [28, 42, 59, 41, 66, 54, 72, 49, 80, 63, 76, 91],
  },
  {
    id: "atlas",
    name: "Atlas Finance",
    initials: "AF",
    tone: "purple",
    calls: "3,207",
    inbound: "2,044",
    outbound: "1,163",
    minutes: "24,192",
    success: "96.1%",
    change: "+16.2%",
    volume: [40, 35, 54, 70, 61, 77, 59, 88, 70, 81, 69, 96],
  },
];

export const initialAgents: Agent[] = [
  {
    id: "agent-n-1",
    businessId: "northstar",
    name: "Ava · Patient Concierge",
    description: "Appointments, clinic hours, and patient questions.",
    type: "Voice",
    status: "Published",
    language: "English (US)",
    version: 4,
    model: "gpt-realtime",
    voice: "marin",
    instructions:
      "You are Ava, a warm and reassuring patient concierge for Northstar Clinics. Help patients with appointments, clinic hours, and general questions. Never provide a diagnosis. If a patient describes an emergency, advise them to contact emergency services.",
  },
  {
    id: "agent-n-2",
    businessId: "northstar",
    name: "Care Guide",
    description: "Answers follow-up questions after a visit.",
    type: "Text chat",
    status: "Published",
    language: "English (US)",
    version: 2,
    model: "gpt-4.1-mini",
    voice: "marin",
    instructions: "Answer post-visit questions clearly and compassionately.",
  },
  {
    id: "agent-n-3",
    businessId: "northstar",
    name: "Clinic Insights",
    description: "Read-only reporting over clinic operations.",
    type: "Text-to-SQL",
    status: "Draft",
    language: "English (US)",
    version: 1,
    model: "gpt-4.1",
    voice: "marin",
    instructions: "Answer questions about aggregate clinic operations.",
  },
  {
    id: "agent-e-1",
    businessId: "everline",
    name: "Leo · Store Assistant",
    description: "Order status, returns, and product questions.",
    type: "Voice",
    status: "Published",
    language: "English (US)",
    version: 3,
    model: "gpt-realtime",
    voice: "cedar",
    instructions: "Help Everline customers with orders, returns, and products.",
  },
  {
    id: "agent-e-2",
    businessId: "everline",
    name: "Returns Companion",
    description: "Guides customers through eligible returns.",
    type: "Text chat",
    status: "Published",
    language: "English (US)",
    version: 2,
    model: "gpt-4.1-mini",
    voice: "marin",
    instructions: "Explain the Everline return policy in simple language.",
  },
  {
    id: "agent-e-3",
    businessId: "everline",
    name: "Sales Pulse",
    description: "Read-only sales and inventory insights.",
    type: "Text-to-SQL",
    status: "Published",
    language: "English (US)",
    version: 5,
    model: "gpt-4.1",
    voice: "marin",
    instructions: "Provide accurate answers from authorized sales data.",
  },
  {
    id: "agent-a-1",
    businessId: "atlas",
    name: "Mira · Member Support",
    description: "Account questions and secure member support.",
    type: "Voice",
    status: "Published",
    language: "English (US)",
    version: 6,
    model: "gpt-realtime",
    voice: "marin",
    instructions:
      "Help Atlas Finance members with general account questions. Never request passwords or full card numbers. Transfer account-specific requests to a human.",
  },
  {
    id: "agent-a-2",
    businessId: "atlas",
    name: "Member Help",
    description: "Self-service answers for common questions.",
    type: "Text chat",
    status: "Draft",
    language: "English (US)",
    version: 1,
    model: "gpt-4.1-mini",
    voice: "marin",
    instructions: "Help members find the right information securely.",
  },
  {
    id: "agent-a-3",
    businessId: "atlas",
    name: "Portfolio Brief",
    description: "Read-only summaries of service performance.",
    type: "Text-to-SQL",
    status: "Published",
    language: "English (US)",
    version: 3,
    model: "gpt-4.1",
    voice: "marin",
    instructions: "Summarize service performance using aggregate data only.",
  },
];

export const initialCalls: CallRecord[] = [
  { id: "call-101", businessId: "northstar", name: "Maya Chen", initials: "MC", agent: "Ava · Patient Concierge", time: "Today, 10:42 AM", duration: "4:32", direction: "Inbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 96 },
  { id: "call-102", businessId: "northstar", name: "Jordan Lee", initials: "JL", agent: "Ava · Patient Concierge", time: "Today, 10:18 AM", duration: "2:16", direction: "Inbound", outcome: "Transferred", sentiment: "Neutral", disconnect: "Warm transfer", score: 82 },
  { id: "call-103", businessId: "northstar", name: "Sam Rivera", initials: "SR", agent: "Ava · Patient Concierge", time: "Today, 9:56 AM", duration: "6:08", direction: "Outbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 94 },
  { id: "call-104", businessId: "northstar", name: "Taylor Brooks", initials: "TB", agent: "Ava · Patient Concierge", time: "Today, 9:31 AM", duration: "1:04", direction: "Inbound", outcome: "Missed", sentiment: "Negative", disconnect: "No response", score: 58 },
  { id: "call-105", businessId: "northstar", name: "Alex Morgan", initials: "AM", agent: "Care Guide", time: "Yesterday, 4:48 PM", duration: "3:41", direction: "Outbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 91 },
  { id: "call-201", businessId: "everline", name: "Jamie Park", initials: "JP", agent: "Leo · Store Assistant", time: "Today, 11:06 AM", duration: "3:18", direction: "Inbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 95 },
  { id: "call-202", businessId: "everline", name: "Robin Diaz", initials: "RD", agent: "Leo · Store Assistant", time: "Today, 10:24 AM", duration: "5:02", direction: "Inbound", outcome: "Transferred", sentiment: "Neutral", disconnect: "Warm transfer", score: 81 },
  { id: "call-203", businessId: "everline", name: "Casey Bell", initials: "CB", agent: "Leo · Store Assistant", time: "Today, 9:44 AM", duration: "2:51", direction: "Outbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 92 },
  { id: "call-204", businessId: "everline", name: "Avery Quinn", initials: "AQ", agent: "Returns Companion", time: "Yesterday, 5:14 PM", duration: "1:29", direction: "Inbound", outcome: "Missed", sentiment: "Negative", disconnect: "No response", score: 61 },
  { id: "call-205", businessId: "everline", name: "Drew Kim", initials: "DK", agent: "Leo · Store Assistant", time: "Yesterday, 3:32 PM", duration: "4:06", direction: "Outbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 90 },
  { id: "call-301", businessId: "atlas", name: "Morgan Ellis", initials: "ME", agent: "Mira · Member Support", time: "Today, 11:22 AM", duration: "4:44", direction: "Inbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 97 },
  { id: "call-302", businessId: "atlas", name: "Reese Taylor", initials: "RT", agent: "Mira · Member Support", time: "Today, 10:55 AM", duration: "3:10", direction: "Inbound", outcome: "Resolved", sentiment: "Neutral", disconnect: "Caller ended", score: 88 },
  { id: "call-303", businessId: "atlas", name: "Skyler James", initials: "SJ", agent: "Mira · Member Support", time: "Today, 10:02 AM", duration: "6:22", direction: "Outbound", outcome: "Transferred", sentiment: "Neutral", disconnect: "Warm transfer", score: 84 },
  { id: "call-304", businessId: "atlas", name: "Emerson Blake", initials: "EB", agent: "Mira · Member Support", time: "Yesterday, 4:10 PM", duration: "0:48", direction: "Inbound", outcome: "Missed", sentiment: "Negative", disconnect: "Caller disconnected", score: 54 },
  { id: "call-305", businessId: "atlas", name: "Finley Reed", initials: "FR", agent: "Mira · Member Support", time: "Yesterday, 2:37 PM", duration: "5:14", direction: "Outbound", outcome: "Resolved", sentiment: "Positive", disconnect: "Caller ended", score: 93 },
];

export const initialCampaigns: Campaign[] = [
  { id: "camp-1", businessId: "northstar", name: "Appointment reminders", agent: "Ava · Patient Concierge", status: "Active", progress: 68, calls: "1,248 / 1,840", date: "Ends today" },
  { id: "camp-2", businessId: "northstar", name: "Post-visit follow-up", agent: "Ava · Patient Concierge", status: "Scheduled", progress: 0, calls: "0 / 620", date: "Starts tomorrow" },
  { id: "camp-3", businessId: "northstar", name: "Annual check-in", agent: "Ava · Patient Concierge", status: "Completed", progress: 100, calls: "980 / 980", date: "Completed Dec 12" },
  { id: "camp-4", businessId: "everline", name: "Delivery updates", agent: "Leo · Store Assistant", status: "Active", progress: 43, calls: "516 / 1,200", date: "Ends today" },
  { id: "camp-5", businessId: "everline", name: "Returns satisfaction", agent: "Returns Companion", status: "Scheduled", progress: 0, calls: "0 / 450", date: "Starts Friday" },
  { id: "camp-6", businessId: "atlas", name: "Card renewal outreach", agent: "Mira · Member Support", status: "Active", progress: 81, calls: "2,025 / 2,500", date: "Ends today" },
  { id: "camp-7", businessId: "atlas", name: "Member wellness check", agent: "Mira · Member Support", status: "Completed", progress: 100, calls: "1,100 / 1,100", date: "Completed Dec 10" },
];

export type KnowledgeSource = {
  id: string;
  businessId: string;
  name: string;
  kind: string;
  size: string;
  status: string;
  agents: string[];
  updated: string;
};

export const knowledgeSources: KnowledgeSource[] = [
  { id: "kb-1", businessId: "northstar", name: "Patient welcome guide.pdf", kind: "PDF", size: "2.4 MB", status: "Ready", agents: ["Ava · Patient Concierge", "Care Guide"], updated: "Dec 16, 2026" },
  { id: "kb-2", businessId: "northstar", name: "Clinic policies.docx", kind: "Word", size: "840 KB", status: "Ready", agents: ["Ava · Patient Concierge"], updated: "Dec 14, 2026" },
  { id: "kb-3", businessId: "northstar", name: "northstarclinics.com", kind: "Website", size: "18 pages", status: "Processing", agents: ["Ava · Patient Concierge"], updated: "Just now" },
  { id: "kb-4", businessId: "everline", name: "Returns policy.pdf", kind: "PDF", size: "1.1 MB", status: "Ready", agents: ["Leo · Store Assistant", "Returns Companion"], updated: "Dec 15, 2026" },
  { id: "kb-5", businessId: "everline", name: "Product catalog.csv", kind: "CSV", size: "4.8 MB", status: "Ready", agents: ["Leo · Store Assistant"], updated: "Dec 12, 2026" },
  { id: "kb-6", businessId: "everline", name: "Shipping & delivery.txt", kind: "Text", size: "24 KB", status: "Needs review", agents: ["Leo · Store Assistant"], updated: "Dec 11, 2026" },
  { id: "kb-7", businessId: "atlas", name: "Member service handbook.pdf", kind: "PDF", size: "3.2 MB", status: "Ready", agents: ["Mira · Member Support"], updated: "Dec 17, 2026" },
  { id: "kb-8", businessId: "atlas", name: "Account FAQ.docx", kind: "Word", size: "720 KB", status: "Ready", agents: ["Mira · Member Support"], updated: "Dec 13, 2026" },
  { id: "kb-9", businessId: "atlas", name: "atlasfinance.com/help", kind: "Website", size: "32 pages", status: "Ready", agents: ["Mira · Member Support"], updated: "Dec 10, 2026" },
];

export type PhoneNumber = {
  id: string;
  businessId: string;
  number: string;
  label: string;
  agent: string;
  type: string;
  hours: string;
  transfer: string;
  voicemail: string;
};

export const phoneNumbers: PhoneNumber[] = [
  { id: "num-1", businessId: "northstar", number: "+1 (415) 555-0182", label: "Patient support", agent: "Ava · Patient Concierge", type: "Local · San Francisco", hours: "Mon–Fri, 8:00 AM–6:00 PM", transfer: "Care team · +1 (415) 555-0110", voicemail: "Enabled" },
  { id: "num-2", businessId: "everline", number: "+1 (212) 555-0134", label: "Customer care", agent: "Leo · Store Assistant", type: "Local · New York", hours: "Mon–Sat, 9:00 AM–8:00 PM", transfer: "Support team · +1 (212) 555-0166", voicemail: "Enabled" },
  { id: "num-3", businessId: "atlas", number: "+1 (800) 555-0196", label: "Member services", agent: "Mira · Member Support", type: "Toll-free · US", hours: "Mon–Fri, 7:00 AM–7:00 PM", transfer: "Member care · +1 (800) 555-0120", voicemail: "Enabled" },
];
