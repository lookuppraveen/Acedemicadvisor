export interface KbArticle {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  updatedAt: string;
  views: number;
}

export const KB_ARTICLES: KbArticle[] = [
  { id: "kb-1", title: "Set up Outlook on iOS / iPadOS", category: "Email", excerpt: "Step-by-step provisioning for new mobile devices, including modern auth and the campus profile.", updatedAt: "2026-04-12", views: 412 },
  { id: "kb-2", title: "SAML loop after password reset", category: "Account", excerpt: "Force a fresh assertion by signing out of all sessions and clearing the SP cookie cache.", updatedAt: "2026-04-08", views: 198 },
  { id: "kb-3", title: "Print server: clearing stale DHCP leases", category: "Printer", excerpt: "When a network printer goes 'offline', it's almost always a stale DHCP lease on a rotated scope.", updatedAt: "2026-03-30", views: 156 },
  { id: "kb-4", title: "Rolling back a bad SCCM package", category: "Workstation", excerpt: "Use the rollback playbook for a recent push that misbehaves on lab hardware.", updatedAt: "2026-03-21", views: 87 },
  { id: "kb-5", title: "Email gateway TLS handshake regressions", category: "Email", excerpt: "Known patterns and remediation for cert-rotation regressions on the secondary MTA.", updatedAt: "2026-04-30", views: 124 },
  { id: "kb-6", title: "Replacing a failing access point", category: "Network", excerpt: "Field replacement procedure: SKU choice, mounting, and re-onboarding into the controller.", updatedAt: "2026-04-02", views: 78 },
  { id: "kb-7", title: "Clearing browser SSO state", category: "Account", excerpt: "Cross-browser instructions for clearing cookies, cached credentials, and SSO redirects.", updatedAt: "2026-04-19", views: 233 },
  { id: "kb-8", title: "Provisioning shared mailboxes", category: "Account", excerpt: "Script-based provisioning for shared mailboxes including ownership and retention policies.", updatedAt: "2026-02-15", views: 56 },
  { id: "kb-9", title: "VPN failures on captive-portal Wi-Fi", category: "VPN", excerpt: "Why VPN clients fail on coffee-shop Wi-Fi and how to talk users through accepting the captive portal.", updatedAt: "2026-04-22", views: 189 },
];

export const findKb = (id: string) => KB_ARTICLES.find((k) => k.id === id);
