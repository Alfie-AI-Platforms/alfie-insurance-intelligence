import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowLeftRight, Bell, Bot, Building2, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign, ClipboardCheck, CreditCard, FileBarChart, FileText, FolderOpen, House, Landmark, MessageSquareText, Moon, Network, Rocket, Settings, ShieldCheck, Sparkles, Sun, User, Users, WandSparkles, Zap, LifeBuoy, LogOut, SlidersHorizontal, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { notifications, type NotificationItem, type NotificationKind } from "@/lib/notifications-data";
import { searchEntries, type SearchEntry } from "@/lib/search-data";

type NavItem = readonly [string, "/" | "/agents" | "/claims" | "/underwriting" | "/policy" | "/pricing" | "/finance" | "/chats" | "/documents" | "/data-sources" | "/automations" | "/users" | "/permissions" | "/billing" | "/settings" | "/reports" | "/migration" | "/onboarding", LucideIcon];
type NavGroup = { title: string; items: readonly NavItem[] };
const groups: readonly NavGroup[] = [
  { title: "", items: [["Home", "/", House]] },
  { title: "Work", items: [["Claims", "/claims", ClipboardCheck], ["Underwriting", "/underwriting", ShieldCheck], ["Policy", "/policy", FileText]] },
  { title: "Intelligence", items: [["Pricing & Actuarial", "/pricing", CircleDollarSign], ["Finance", "/finance", Landmark], ["Reports", "/reports", FileBarChart]] },
  { title: "Library", items: [["Chats", "/chats", MessageSquareText], ["Documents", "/documents", FolderOpen], ["Data Sources", "/data-sources", Network], ["Migration", "/migration", ArrowLeftRight], ["Automations", "/automations", Zap], ["Agents", "/agents", Bot]] },
  { title: "Administration", items: [["Onboarding", "/onboarding", Rocket], ["Users & Access", "/users", Users], ["Policies & Permissions", "/permissions", ShieldCheck], ["Billing", "/billing", CreditCard], ["Settings", "/settings", Settings]] },
];
const profileItems: readonly (readonly [string, LucideIcon, ("/profile" | "/preferences" | "/help")?])[] = [["Profile", User, "/profile"], ["Preferences", SlidersHorizontal, "/preferences"], ["Help", LifeBuoy, "/help"], ["Sign out", LogOut]];

const notificationIcons: Record<NotificationKind, LucideIcon> = {
  approval: ShieldCheck,
  automation: Zap,
  claim: ClipboardCheck,
  system: Network,
  report: FileBarChart,
  billing: CreditCard,
};

/* Workspace shell: same flow and layout as Alfie Enterprise
   Finance. Slim black icon rail, collapsible labelled side nav
   Home to Settings, top search, day/night toggle top right,
   stats header on Home only, sub-pages as top tabs, status
   footer. Insurance content and modules stay native. */

const headerStats: readonly (readonly [string, string])[] = [
  ["Open Claims", "1,248"],
  ["Policies in Force", "84,392"],
  ["Written Premium", "$128.4M"],
  ["Combined Ratio", "94.6%"],
  ["Loss Ratio", "63.1%"],
  ["GWP", "$48.6M"],
];
const headerChips: readonly string[] = ["Insurance", "84,392 policies", "Nov 2026"];

const subTabs: Record<string, readonly (readonly [string, string])[]> = {
  pricing: [
    ["Overview", "/pricing"],
    ["Pricing Analysis", "/pricing/analysis"],
    ["Actuarial Analysis", "/pricing/actuarial"],
    ["Scenario Modeling", "/pricing/scenarios"],
    ["Pricing Models", "/pricing/models"],
    ["Rate Reviews", "/pricing/reviews"],
    ["Reports", "/pricing/reports"],
  ],
  finance: [
    ["Overview", "/finance"],
    ["Financial Analysis", "/finance/analysis"],
    ["Premium & Receivables", "/finance/receivables"],
    ["Claims Payments", "/finance/claims-payments"],
    ["Commissions", "/finance/commissions"],
    ["Reinsurance", "/finance/reinsurance"],
    ["Accounting & Reconciliation", "/finance/accounting"],
    ["Cash Flow & Forecasting", "/finance/cash-flow"],
    ["Reports", "/finance/reports"],
    ["Financial Close", "/finance/close"],
  ],
  agents: [
    ["All Agents", "/agents"],
    ["New Agent", "/agents/new"],
  ],
  claims: [["Claims", "/claims"]],
  policy: [["Policies", "/policy"]],
  underwriting: [["Submissions", "/underwriting"]],
};

export function AppShell({ children, rightPanel }: { children: ReactNode; rightPanel?: ReactNode }) {
  return <WorkspaceShell rightPanel={rightPanel}>{children}</WorkspaceShell>;
}

function WorkspaceShell({ children, rightPanel }: { children: ReactNode; rightPanel?: ReactNode }) {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const [darkMode, setDarkMode] = useState(true);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(true);
  const [readIds, setReadIds] = useState<string[]>([]);
  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  useEffect(() => {
    try {
      setNavOpen(window.localStorage.getItem("alfie.insurance.nav") !== "closed");
      const raw = window.localStorage.getItem("alfie.notifications.v1");
      if (raw) setReadIds(JSON.parse(raw) as string[]);
    } catch {
      // unread state is a convenience; ignore storage errors
    }
    const storedTheme = window.localStorage.getItem("alfie-theme");
    const shouldUseDark = storedTheme ? storedTheme === "dark" : true;
    document.documentElement.classList.toggle("dark", shouldUseDark);
    setDarkMode(shouldUseDark);
  }, []);

  const toggleTheme = () => {
    setDarkMode((current) => {
      const next = !current;
      document.documentElement.classList.toggle("dark", next);
      window.localStorage.setItem("alfie-theme", next ? "dark" : "light");
      return next;
    });
  };

  const persistReadIds = (ids: string[]) => {
    setReadIds(ids);
    try {
      window.localStorage.setItem("alfie.notifications.v1", JSON.stringify(ids));
    } catch {
      // see above
    }
  };

  const toggleNav = () => {
    setNavOpen((current) => {
      window.localStorage.setItem("alfie.insurance.nav", current ? "closed" : "open");
      return !current;
    });
  };

  const isActive = (to: string) => (to === "/" ? path === "/" : path === to || path.startsWith(`${to}/`));
  const section = path.split("/")[1] ?? "";
  const moduleLabel =
    groups.flatMap((g) => g.items).find(([, to]) => isActive(to) && to !== "/")?.[0] ??
    (path === "/" ? "Home" : section.replace(/-/g, " ").replace(/^\w/, (c) => c.toUpperCase()));
  const tabs = subTabs[section];
  const activeGroup = groups.find((g) => g.items.some(([, to]) => isActive(to)))?.title ?? "";

  return (
    <div className="workspace-type flex h-screen overflow-hidden bg-background text-foreground" style={{ "--dock-left": navOpen ? "276px" : "44px" } as CSSProperties}>
      {/* Slim icon rail: always black, icons white, day and night */}
      <aside className="flex w-11 shrink-0 flex-col items-center bg-black py-2.5 text-white">
        <Link to="/" className="alfie-gradient flex size-7 items-center max-md:size-9 justify-center rounded-full text-white" title="Alfie Home">
          <ShieldCheck className="size-4" />
        </Link>
        <nav className="mt-5 flex flex-col items-center gap-1" aria-label="Workspace sections">
          {groups.map((group) => {
            const first = group.items[0]!;
            const Icon = first[2];
            const active = (group.title || "Home") === (activeGroup || "Home");
            return (
              <Link
                key={group.title || "home"}
                to={first[1]}
                title={group.title || "Home"}
                className={`flex size-8 items-center justify-center rounded-lg text-white max-md:size-10 transition-colors hover:bg-white/10 ${active ? "bg-white/15" : "opacity-70 hover:opacity-100"}`}
              >
                <Icon className="size-[18px]" strokeWidth={1.8} />
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={toggleNav}
            title={navOpen ? "Close navigation" : "Expand navigation"}
            aria-label={navOpen ? "Close navigation" : "Expand navigation"}
            aria-expanded={navOpen}
            className="flex size-8 items-center justify-center rounded-lg text-white max-md:size-10 opacity-70 transition-colors hover:bg-white/10 hover:opacity-100"
          >
            {navOpen ? <ChevronLeft className="size-[18px]" /> : <ChevronRight className="size-[18px]" />}
          </button>
          <Link to="/settings" title="Settings" className="flex size-8 items-center justify-center rounded-lg text-white max-md:size-10 opacity-70 transition-colors hover:bg-white/10 hover:opacity-100">
            <Settings className="size-[18px]" strokeWidth={1.8} />
          </Link>
          <div className="flex size-7 items-center justify-center rounded-full bg-avatar max-md:size-9 text-[12px] font-semibold text-avatar-foreground">JD</div>
        </div>
      </aside>

      {/* Side nav, Home to Settings */}
      <aside className={`hidden shrink-0 flex-col overflow-hidden border-r border-border bg-sidebar transition-[width] duration-200 ease-out md:flex ${navOpen ? "w-[232px]" : "w-0 border-r-0"}`}>
        <div className="relative px-3 pt-3">
          <div className="flex items-center gap-1">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1 py-1">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-ink text-ink-foreground"><Building2 className="size-4" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">Northstar Mutual</span>
                <span className="block text-[12px] text-muted-foreground">Insurance workspace</span>
              </span>
            </div>
            <button
              type="button"
              onClick={toggleNav}
              title="Collapse navigation"
              aria-label="Collapse navigation"
              aria-expanded={navOpen}
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <ChevronLeft className="size-4" />
            </button>
          </div>
        </div>
        <nav className="scrollbar-none flex-1 space-y-4 overflow-y-auto p-3" aria-label="Workspace modules">
          {groups.map((group) => (
            <div key={group.title || "primary"} className="space-y-0.5">
              {group.title ? <p className="px-3 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{group.title}</p> : null}
              {group.items.map(([label, to, Icon]) => (
                <Link
                  key={label}
                  to={to}
                  className={`flex items-center gap-2.5 rounded-md px-3 py-1.5 text-sm transition-colors hover:bg-secondary/60 ${isActive(to) ? "bg-secondary font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.7} />
                  <span className="truncate">{label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <div className="relative p-3">
          <div className="alfie-surface mb-2 rounded-md p-3 text-white" title="Alfie Pro">
            <div className="flex items-center gap-2 text-xs font-semibold"><WandSparkles className="size-4 text-brand-cyan" />Alfie Pro</div>
            <p className="mt-1 text-[12px] text-white/70">Your AI copilot for insurance</p>
          </div>
          {profileOpen ? (
            <div className="absolute bottom-[66px] left-3 z-50 w-52 rounded-md border border-border bg-popover p-1 shadow-workspace">
              {profileItems.map(([label, Icon, to]) =>
                to ? (
                  <Button key={label} asChild variant="ghost" className="w-full justify-start px-3 text-xs">
                    <Link to={to} onClick={() => setProfileOpen(false)}><Icon className="size-4" />{label}</Link>
                  </Button>
                ) : (
                  <Button key={label} variant="ghost" className="w-full justify-start px-3 text-xs" onClick={() => setProfileOpen(false)}>
                    <Icon className="size-4" />{label}
                  </Button>
                ),
              )}
            </div>
          ) : null}
          <button type="button" onClick={() => setProfileOpen((v) => !v)} className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left hover:bg-secondary/60" aria-label="Open user menu">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-xs font-semibold text-avatar-foreground">JD</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">Jane Doe</span>
              <span className="block text-[12px] text-muted-foreground">Insurance Manager</span>
            </span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar: search left in the same position, day/night top right */}
        <header className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-3 sm:gap-4">
          <div className="relative min-w-0 flex-1 sm:w-[36%] sm:min-w-[220px] sm:flex-none">
            <SearchField />
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="mr-2 hidden text-sm font-medium lg:block">$128.4M</span>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={darkMode ? "Switch to day mode" : "Switch to night mode"}
              title={darkMode ? "Day mode" : "Night mode"}
              className="flex h-8 items-center gap-1.5 rounded-full border border-border px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <Sun className={`size-3.5 ${darkMode ? "opacity-40" : ""}`} />
              <span className="relative h-4 w-7 rounded-full bg-secondary">
                <span className={`absolute top-0.5 size-3 rounded-full bg-foreground transition-all ${darkMode ? "left-3.5" : "left-0.5"}`} />
              </span>
              <Moon className={`size-3.5 ${darkMode ? "" : "opacity-40"}`} />
            </button>
            <div className="relative">
              <Button variant="ghost" size="icon" aria-label="Notifications" className="relative" onClick={() => setNotificationsOpen((v) => !v)}>
                <Bell className="size-4" />
                {unreadCount > 0 ? <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-notification px-1 text-[12px] font-semibold text-white">{unreadCount}</span> : null}
              </Button>
              {notificationsOpen ? (
                <>
                  <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={() => setNotificationsOpen(false)} />
                  <div className="absolute right-0 top-11 z-50 w-[380px] max-w-[calc(100vw-2rem)] rounded-xl border border-border bg-popover p-2 shadow-workspace">
                    <div className="flex items-center justify-between px-2 py-1.5">
                      <p className="text-sm font-semibold">Notifications</p>
                      <button type="button" className="text-[13px] font-medium text-primary hover:underline disabled:text-muted-foreground" disabled={unreadCount === 0} onClick={() => persistReadIds(notifications.map((n) => n.id))}>Mark all read</button>
                    </div>
                    <ul className="max-h-[55vh] divide-y divide-border/60 overflow-y-auto">
                      {notifications.map((n) => (
                        <li key={n.id}>
                          <NotificationRow item={n} unread={!readIds.includes(n.id)} onSelect={() => { persistReadIds([...readIds, n.id]); setNotificationsOpen(false); }} />
                        </li>
                      ))}
                    </ul>
                    <div className="border-t border-border px-2 py-2">
                      <Link to="/preferences" className="text-[13px] font-medium text-primary hover:underline" onClick={() => setNotificationsOpen(false)}>Notification preferences</Link>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>

        {/* Workspace header with mining stats */}
        <section className="shrink-0 px-4 pt-3.5">
          <div className="flex flex-wrap items-start gap-6">
            <div className="min-w-[300px]">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-lg bg-ink text-ink-foreground">
                  <ShieldCheck className="size-5" />
                </span>
                <h1 className="text-[17px] font-semibold leading-none">{moduleLabel}</h1>
              </div>
              {path === "/" ? (
              <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">
                {headerChips.map((chip, i) =>
                  i === 0 || i === headerChips.length - 1 && headerChips.length > 3 ? (
                    <span key={chip} className="rounded bg-secondary px-1.5 py-0.5">{chip}</span>
                  ) : (
                    <span key={chip}>{chip}</span>
                  ),
                )}
              </p>
              ) : null}
            </div>
            {path === "/" ? (
            <div className="ml-auto hidden items-start gap-7 xl:flex">
              {headerStats.map(([label, value]) => (
                <div key={label} className="text-right">
                  <p className="text-[12px] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
                  <p className="mt-1 text-sm font-semibold">{value}</p>
                </div>
              ))}
            </div>
            ) : null}
          </div>
          {tabs ? (
            <nav className="mt-3.5 flex items-center gap-5 overflow-x-auto border-b border-border" aria-label="Sub-pages">
              {tabs.map(([label, to]) => {
                const active = to === `/${section}` ? path === to : path.startsWith(to);
                return (
                  <Link key={to} to={to} className={`relative whitespace-nowrap pb-2 text-sm font-medium ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                    {label}
                    {active ? <span className="absolute inset-x-0 -bottom-px h-0.5 bg-foreground" /> : null}
                  </Link>
                );
              })}
            </nav>
          ) : (
            <div className="mt-3.5 border-b border-border" />
          )}
        </section>

        <div className="flex min-h-0 flex-1">
          <main className="scrollbar-thin min-w-0 flex-1 overflow-y-auto">{children}</main>
          {rightPanel}
        </div>

        {/* Status footer */}
        <footer className="flex h-7 shrink-0 items-center gap-5 border-t border-border px-3 text-[12px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-emerald-500" /> Live
          </span>
          <span>Syncing connected sources</span>
          <span className="hidden sm:block">Northstar Mutual</span>
          <span className="ml-auto flex items-center gap-4">
            
            <span className="hidden md:block">Sample data</span>
            <span>CAD</span>
          </span>
        </footer>
      </div>
    </div>
  );
}

function NotificationRow({ item, unread, onSelect }: { item: NotificationItem; unread: boolean; onSelect: () => void }) {
  const Icon = notificationIcons[item.kind];
  const inner = <>
    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-secondary"><Icon className="size-4" strokeWidth={1.7} /></span>
    <span className="min-w-0 flex-1">
      <span className={`block text-[13px] leading-5 ${unread ? "font-semibold" : "font-medium"}`}>{item.title}</span>
      <span className="mt-0.5 block text-[13px] leading-5 text-muted-foreground">{item.detail}</span>
      <span className="mt-0.5 block text-[12px] text-muted-foreground">{item.time}</span>
    </span>
    {unread ? <span className="mt-2 size-2 shrink-0 rounded-full bg-notification" /> : null}
  </>;
  const cls = "flex w-full items-start gap-3 px-2 py-2.5 text-left hover:bg-secondary/60";
  return item.link.to === "/claims/$claimId"
    ? <Link to="/claims/$claimId" params={item.link.params} className={cls} onClick={onSelect}>{inner}</Link>
    : <Link to={item.link.to} className={cls} onClick={onSelect}>{inner}</Link>;
}

function SearchResultRow({ entry, onSelect }: { entry: SearchEntry; onSelect: () => void }) {
  const inner = <>
    <span className="min-w-0 flex-1">
      <span className="block truncate text-sm font-medium">{entry.title}</span>
      <span className="block truncate text-[13px] text-muted-foreground">{entry.detail}</span>
    </span>
    <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[12px] font-semibold text-muted-foreground">{entry.kind}</span>
  </>;
  const cls = "flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-secondary/60";
  const link = entry.link;
  if (link.to === "/claims/$claimId") return <Link to="/claims/$claimId" params={link.params} className={cls} onClick={onSelect}>{inner}</Link>;
  if (link.to === "/underwriting/$submissionId") return <Link to="/underwriting/$submissionId" params={link.params} className={cls} onClick={onSelect}>{inner}</Link>;
  if (link.to === "/policy/$policyId") return <Link to="/policy/$policyId" params={link.params} className={cls} onClick={onSelect}>{inner}</Link>;
  return <Link to={link.to} className={cls} onClick={onSelect}>{inner}</Link>;
}

function SearchField() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(() => searchEntries(query), [query]);
  const close = () => { setOpen(false); setQuery(""); };
  const showPanel = open && query.trim().length > 0;
  return <>
    <span aria-hidden="true" className="alfie-gradient absolute left-2.5 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-md text-white"><Sparkles className="size-3" /></span>
    <input
      value={query}
      onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
      onFocus={() => setOpen(true)}
      onKeyDown={(e) => { if (e.key === "Escape") close(); }}
      className="h-10 w-full truncate rounded-md border border-border bg-secondary/50 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground focus:border-brand-teal focus:ring-2 focus:ring-brand-cyan/25"
      placeholder="Search across claims, policies, customers, or ask Alfie…"
      aria-label="Global search"
    />
    {showPanel ? <>
      <button type="button" aria-hidden="true" tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={close} />
      <div className="absolute left-0 top-12 z-50 w-[calc(100vw-4.25rem)] max-w-[420px] overflow-hidden rounded-xl border border-border bg-popover py-1.5 shadow-workspace sm:right-0 sm:w-auto sm:max-w-none">
        <Link to="/chats" className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-secondary/60" onClick={close}>
          <span className="alfie-gradient flex size-6 shrink-0 items-center justify-center rounded-md text-white"><Sparkles className="size-3.5" /></span>
          <span className="min-w-0 flex-1 truncate text-sm">Ask Alfie: <span className="font-medium">“{query.trim()}”</span></span>
          <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[12px] font-semibold text-primary">Alfie</span>
        </Link>
        {results.length > 0 ? <ul className="mt-1 border-t border-border/60 pt-1">
          {results.map((entry) => <li key={`${entry.kind}-${entry.title}`}><SearchResultRow entry={entry} onSelect={close} /></li>)}
        </ul> : <p className="border-t border-border/60 px-3 pb-1 pt-2.5 text-[13px] text-muted-foreground">No records match. Alfie can still take the question in a chat.</p>}
      </div>
    </> : null}
  </>;
}
