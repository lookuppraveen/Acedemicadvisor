"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Sparkles, Settings, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Logo } from "./Logo";
import { PersonaSwitcher } from "./PersonaSwitcher";
import { Icon } from "@/components/common/Icon";
import { usePersona } from "@/lib/persona/PersonaProvider";
import { useUIStore } from "@/lib/store/uiStore";
import { cn } from "@/lib/utils";

export function Sidebar({ mobile = false }: { mobile?: boolean }) {
  const { persona } = usePersona();
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar, setChatOpen, setMobileNavOpen } =
    useUIStore();
  const collapsed = mobile ? false : sidebarCollapsed;

  const isActive = (path: string) => {
    if (path === "/dashboard") return pathname === "/dashboard";
    return pathname === path || pathname.startsWith(path + "/");
  };

  // On mobile, navigating closes the sheet automatically.
  const onNavigate = mobile ? () => setMobileNavOpen(false) : undefined;

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        "group/sidebar flex h-full shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-[width] duration-200",
        mobile ? "w-full" : collapsed ? "w-17" : "w-64",
      )}
    >
      <div className="flex h-16 items-center justify-between px-4">
        {!collapsed ? (
          <Logo />
        ) : (
          <span
            aria-hidden
            className="grid h-8 w-8 place-items-center rounded-lg bg-brand-yellow font-bold text-brand-ink shadow-sm ring-1 ring-black/5"
          >
            A
          </span>
        )}
      </div>

      <div className="px-3">
        <PersonaSwitcher collapsed={collapsed} />
      </div>

      <ScrollArea className="mt-5 flex-1 px-3">
        <NavSection collapsed={collapsed} title="General">
          <NavLink
            href="/dashboard"
            label="Dashboard"
            iconNode={<LayoutDashboard className="size-4" strokeWidth={1.75} />}
            active={isActive("/dashboard")}
            collapsed={collapsed}
            onClick={onNavigate}
          />
        </NavSection>

        <NavSection collapsed={collapsed} title={persona.shortLabel}>
          {persona.nav.map((item) => (
            <NavLink
              key={item.path}
              href={item.path}
              label={item.label}
              iconNode={<Icon name={item.icon} className="size-4" />}
              active={isActive(item.path)}
              collapsed={collapsed}
              onClick={onNavigate}
            />
          ))}
        </NavSection>

        <NavSection collapsed={collapsed} title="Workspace">
          <button suppressHydrationWarning
            type="button"
            onClick={() => {
              setChatOpen(true, "Global AI co-pilot");
              if (mobile) setMobileNavOpen(false);
            }}
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            <Sparkles className="size-4 text-brand-yellow" strokeWidth={1.75} />
            {!collapsed && <span>Ask AI</span>}
          </button>
          <NavLink
            href="/settings"
            label="Settings"
            iconNode={<Settings className="size-4" strokeWidth={1.75} />}
            active={isActive("/settings")}
            collapsed={collapsed}
            onClick={onNavigate}
          />
        </NavSection>
      </ScrollArea>

      <Separator className="bg-sidebar-border/60" />

      <div className="flex items-center justify-between gap-2 p-3">
        {!collapsed && (
          <span className="text-[11px] text-sidebar-foreground/50">
            v0.1 · prototype
          </span>
        )}
        {!mobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="ml-auto size-8 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <ChevronLeft
              className={cn(
                "size-4 transition-transform",
                collapsed && "rotate-180",
              )}
            />
          </Button>
        )}
      </div>
    </aside>
  );
}

function NavSection({
  title,
  children,
  collapsed,
}: {
  title: string;
  children: React.ReactNode;
  collapsed: boolean;
}) {
  return (
    <div className="mb-5">
      {!collapsed && (
        <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/40">
          {title}
        </p>
      )}
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  );
}

function NavLink({
  href,
  label,
  iconNode,
  active,
  collapsed,
  onClick,
}: {
  href: string;
  label: string;
  iconNode: React.ReactNode;
  active: boolean;
  collapsed: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "group/link relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-foreground"
          : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        collapsed && "justify-center px-0",
      )}
      aria-current={active ? "page" : undefined}
    >
      {active && (
        <span
          aria-hidden
          className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-brand-yellow"
        />
      )}
      <span
        className={cn(
          "text-sidebar-foreground/80",
          active && "text-sidebar-foreground",
        )}
      >
        {iconNode}
      </span>
      {!collapsed && <span>{label}</span>}
    </Link>
  );
}
