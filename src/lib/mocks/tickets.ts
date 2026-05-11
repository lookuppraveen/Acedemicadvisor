export type TicketPriority = "P1" | "P2" | "P3" | "P4";
export type TicketStatus = "open" | "investigating" | "waiting" | "resolved";
export type TicketCategory =
  | "Account"
  | "Network"
  | "LMS"
  | "Email"
  | "Workstation"
  | "VPN"
  | "Printer"
  | "Other";

export interface AISuggestion {
  resolution: string;
  rationale: string;
  confidence: number;
  kbArticleIds: string[];
}

export interface Ticket {
  id: string;
  subject: string;
  body: string;
  requester: string;
  requesterEmail: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdAt: string;
  slaHours: number;
  remainingHours: number;
  ai: AISuggestion;
  replies: Array<{ author: string; ts: string; body: string }>;
}

const ago = (h: number) =>
  new Date(Date.now() - h * 3_600_000).toISOString();

export const TICKETS: Ticket[] = [
  {
    id: "T-10491",
    subject: "Cannot log in to Canvas after password reset",
    body: "After resetting my password this morning, Canvas keeps redirecting me to the SSO page in an infinite loop. Tried clearing cookies and Safari/Chrome both behave the same. Need this for class in 2 hours.",
    requester: "Maya Iyer",
    requesterEmail: "maya.iyer@northstaru.edu",
    category: "Account",
    priority: "P2",
    status: "investigating",
    createdAt: ago(0.7),
    slaHours: 4,
    remainingHours: 3.1,
    ai: {
      resolution: "Force a fresh SAML assertion by signing out of all sessions and clearing the SP cookie cache.",
      rationale: "Pattern matches 12 prior tickets where post-reset logins loop until the IdP session is forcibly invalidated. Confidence is high based on the same browser symptoms and the recent password change in the audit log.",
      confidence: 0.86,
      kbArticleIds: ["kb-2", "kb-7"],
    },
    replies: [
      { author: "Maya Iyer", ts: ago(0.7), body: "Submitted via web form." },
      { author: "AI co-pilot", ts: ago(0.6), body: "Auto-categorized as Account · P2. Suggested KB articles attached." },
    ],
  },
  {
    id: "T-10488",
    subject: "Email gateway latency above SLA",
    body: "Inbound and outbound email is delayed by 5–9 minutes. Started ~30 min ago, affects faculty.northstaru.edu domain. Several professors flagged grading-deadline reminders not arriving on time.",
    requester: "On-call alert",
    requesterEmail: "alerts@northstaru.edu",
    category: "Email",
    priority: "P1",
    status: "open",
    createdAt: ago(0.4),
    slaHours: 1,
    remainingHours: 0.6,
    ai: {
      resolution: "Investigate the gateway TLS handshake spike. Three KB-correlated incidents had certificate-rotation timing issues; recommend rolling restart of the secondary MTA.",
      rationale: "Latency profile matches a known TLS-handshake regression after the cert rotation 19 hours ago. Recommend escalating to platform-on-call.",
      confidence: 0.74,
      kbArticleIds: ["kb-5"],
    },
    replies: [
      { author: "Monitoring", ts: ago(0.4), body: "Latency P95 = 8.4 min, threshold 2 min." },
      { author: "AI co-pilot", ts: ago(0.35), body: "Linked KB article kb-5; auto-paged platform-on-call." },
    ],
  },
  {
    id: "T-10485",
    subject: "VPN won't connect from coffee shop",
    body: "Trying to connect to the campus VPN from off-campus. The client says 'Authentication failed' even though my password works for everything else. Working from a coffee shop on shared Wi-Fi.",
    requester: "Daniel Park",
    requesterEmail: "daniel.park@northstaru.edu",
    category: "VPN",
    priority: "P3",
    status: "open",
    createdAt: ago(2.5),
    slaHours: 8,
    remainingHours: 5.5,
    ai: {
      resolution: "Captive-portal auth failures from public Wi-Fi are extremely common. Have the user open a browser, accept the captive portal terms, then retry the VPN client.",
      rationale: "Profile matches the captive-portal failure mode in kb-9 (94% of identical reports resolved by accepting the captive portal first).",
      confidence: 0.91,
      kbArticleIds: ["kb-9"],
    },
    replies: [],
  },
  {
    id: "T-10481",
    subject: "Printer offline in admin office",
    body: "The HP printer in the registrar's office (RM 211) is showing as offline. Tried turning it off and on. Other printers on the floor work fine.",
    requester: "Olivia Pham",
    requesterEmail: "olivia.pham@northstaru.edu",
    category: "Printer",
    priority: "P4",
    status: "open",
    createdAt: ago(5),
    slaHours: 24,
    remainingHours: 19,
    ai: {
      resolution: "Stale DHCP lease on the printer. Re-assign a static IP from the registrar VLAN scope; reconnect via the print server.",
      rationale: "Printer was last assigned a DHCP address that has since rotated. Same scope had two prior tickets this month.",
      confidence: 0.78,
      kbArticleIds: ["kb-3"],
    },
    replies: [],
  },
  {
    id: "T-10478",
    subject: "Slow workstation in computer lab 3",
    body: "PCs in lab 3 are sluggish — boot takes 4+ minutes and apps freeze briefly when launching. Started after Tuesday's update push.",
    requester: "Lab assistant",
    requesterEmail: "labs@northstaru.edu",
    category: "Workstation",
    priority: "P3",
    status: "investigating",
    createdAt: ago(8),
    slaHours: 8,
    remainingHours: 0.5,
    ai: {
      resolution: "Roll back the SCCM package pushed at 02:14 Tuesday. Schedule a maintenance window to redeploy without the antivirus update flagged in the changelog.",
      rationale: "Symptoms match the AV scan-loop regression seen in the prior month. Confidence is medium-high.",
      confidence: 0.69,
      kbArticleIds: ["kb-4"],
    },
    replies: [
      { author: "AI co-pilot", ts: ago(7.5), body: "Auto-categorized; awaiting workstation engineer." },
    ],
  },
  {
    id: "T-10474",
    subject: "Faculty member wants Outlook on iPad",
    body: "Hi! I'd like to set up Outlook on my new iPad. Don't know where to start.",
    requester: "Prof. Adler",
    requesterEmail: "adler@northstaru.edu",
    category: "Email",
    priority: "P4",
    status: "waiting",
    createdAt: ago(12),
    slaHours: 24,
    remainingHours: 12,
    ai: {
      resolution: "Send the iOS mobile-mail provisioning guide (kb-1) and offer to schedule a 15-minute onboarding session.",
      rationale: "Standard onboarding request; KB article exists and is up to date.",
      confidence: 0.95,
      kbArticleIds: ["kb-1"],
    },
    replies: [
      { author: "Maria Reyes", ts: ago(11), body: "Sent kb-1 link; awaiting confirmation." },
    ],
  },
  {
    id: "T-10470",
    subject: "Wi-Fi drops in Sci 405 every 20 minutes",
    body: "The Wi-Fi in Science 405 reconnects every ~20 minutes during my lecture. About 8 students reported the same. Other rooms on the floor are fine.",
    requester: "Prof. Diaz",
    requesterEmail: "diaz@northstaru.edu",
    category: "Network",
    priority: "P2",
    status: "open",
    createdAt: ago(20),
    slaHours: 4,
    remainingHours: -16,
    ai: {
      resolution: "Replace the AP in Sci 405 — pattern matches mean-time-between-failures threshold for the 5GHz radio.",
      rationale: "Telemetry shows 16% of clients in this AP have re-authentications in the last 24 hours, vs. 1% on neighbors.",
      confidence: 0.82,
      kbArticleIds: ["kb-6"],
    },
    replies: [],
  },
  {
    id: "T-10465",
    subject: "Need shared mailbox for new program",
    body: "We're launching the Health-AI Capstone program. Could you create a shared mailbox 'health-ai@northstaru.edu' with myself, Prof. Singh, and Prof. Adler as owners? ",
    requester: "Prof. Reyes",
    requesterEmail: "reyes@northstaru.edu",
    category: "Account",
    priority: "P3",
    status: "resolved",
    createdAt: ago(36),
    slaHours: 24,
    remainingHours: 0,
    ai: {
      resolution: "Provision shared mailbox via the AD provisioning script; assign three owners and apply the standard retention policy.",
      rationale: "Standard procedural request — KB article kb-8 covers it end-to-end.",
      confidence: 0.97,
      kbArticleIds: ["kb-8"],
    },
    replies: [
      { author: "Daniel Park", ts: ago(20), body: "Provisioned. Owners notified." },
    ],
  },
];

export const findTicket = (id: string): Ticket | undefined =>
  TICKETS.find((t) => t.id === id);
