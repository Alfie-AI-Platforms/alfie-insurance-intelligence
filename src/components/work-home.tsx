import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  SlidersHorizontal,
  Sparkle,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  CircleDollarSign,
  ClipboardCheck,
  FileBarChart,
  FileText,
  Landmark,
  ShieldCheck,
  Sparkle as SparkleIcon,
} from "lucide-react";

type FileLink =
  | { to: "/claims/$claimId"; params: { claimId: string } }
  | { to: "/pricing/reviews" | "/underwriting" | "/finance/close" | "/policy" | "/reports" | "/claims" | "/pricing" | "/finance"; params?: undefined };

const homeQueue = [
  { icon: ClipboardCheck, title: "Claim CL-45821: repair estimate ready for review", detail: "Estimate $12,400 is above the $5,000 authority threshold. Alfie has compared it with the damage photos and flagged two unsupported line items.", chip: "Supervisor review", chipTone: "bg-status-paused text-status-paused-foreground", link: { to: "/claims/$claimId", params: { claimId: "CL-45821" } } as FileLink },
  { icon: CircleDollarSign, title: "Rate review RR-2026-012: Homeowners Ontario +12%", detail: "Impact assessment is complete and the review is at the approval stage. The change exceeds the Pricing Manager authority of 10%, so it needs a senior decision.", chip: "Awaiting approval", chipTone: "bg-status-paused text-status-paused-foreground", link: { to: "/pricing/reviews" } as FileLink },
  { icon: ShieldCheck, title: "Underwriting queue: submissions waiting on decisions", detail: "An automation paused at underwriter approval, and new submissions are triaged and ready in the queue.", chip: "Decisions needed", chipTone: "bg-secondary text-secondary-foreground", link: { to: "/underwriting" } as FileLink },
  { icon: Landmark, title: "Month-end close: tasks remaining", detail: "The close checklist is under way in Finance. Reconciliation items and the claims payment review are the open pieces.", chip: "In progress", chipTone: "bg-status-active text-status-active-foreground", link: { to: "/finance/close" } as FileLink },
];
const homeActivities = [
  [FileBarChart, "Claims expense analysis completed", "Commercial Auto · 18 minutes ago"],
  [ShieldCheck, "Reviewed 126 renewal policies", "Underwriting · 1 hour ago"],
  [SparkleIcon, "Identified 8 potential fraud signals", "Claims · 3 hours ago"],
] as const;
const homeRecentFiles = [
  { icon: ClipboardCheck, title: "Claim CL-45821", meta: "Personal Auto · Michael Brown", link: { to: "/claims/$claimId", params: { claimId: "CL-45821" } } as FileLink },
  { icon: ShieldCheck, title: "Underwriting queue", meta: "Submissions and referrals", link: { to: "/underwriting" } as FileLink },
  { icon: FileText, title: "Policy portfolio", meta: "84,392 policies in force", link: { to: "/policy" } as FileLink },
  { icon: FileBarChart, title: "Reports library", meta: "Executive and department reports", link: { to: "/reports" } as FileLink },
];

/* Work-first home for every workspace, same flow and layout as
   Mining: top filter bar closed until clicked, compact work
   cards, quick actions rail collapsed by default. Content is
   each workspace's own queue, activity and files. */

interface WorkCard {
  id: string;
  title: string;
  detail: string;
  chip: string;
  chipTone: string;
  kind: "Queue" | "Activity" | "File";
  module: string;
  icon: LucideIcon;
  link: FileLink;
}

const MODULE_LABELS: Record<string, string> = {
  "/claims/$claimId": "Claims",
  "/claims": "Claims",
  "/pricing/reviews": "Pricing & Actuarial",
  "/pricing": "Pricing & Actuarial",
  "/underwriting": "Underwriting",
  "/finance/close": "Finance",
  "/finance": "Finance",
  "/policy": "Policy",
  "/reports": "Reports",
};

const TILE_COLORS = ["#c5cbe8", "#b9c8e8", "#a8d8d8", "#f2c9a0", "#d9c7e7", "#b7e3c0", "#f4c6c6", "#cfe3e8"];

const CARDS: WorkCard[] = [
  ...homeQueue.map((item, i) => ({
    id: `queue-${i}`,
    title: item.title,
    detail: item.detail,
    chip: item.chip,
    chipTone: item.chipTone,
    kind: "Queue" as const,
    module: MODULE_LABELS[item.link.to] ?? "Work",
    icon: item.icon,
    link: item.link,
  })),
  ...homeActivities.map(([icon, title, meta], i) => ({
    id: `activity-${i}`,
    title,
    detail: meta,
    chip: "Activity",
    chipTone: "bg-secondary text-secondary-foreground",
    kind: "Activity" as const,
    module: meta.split(" · ")[0] ?? "Activity",
    icon,
    link: { to: "/reports" } as FileLink,
  })),
  ...homeRecentFiles.map((file, i) => ({
    id: `file-${i}`,
    title: file.title,
    detail: file.meta,
    chip: "File",
    chipTone: "bg-secondary text-secondary-foreground",
    kind: "File" as const,
    module: MODULE_LABELS[file.link.to] ?? "Library",
    icon: file.icon,
    link: file.link,
  })),
];

const quickActions: readonly (readonly [string, string])[] = [
  ["Review Claims Queue", "/claims"],
  ["Underwrite a Policy", "/underwriting"],
  ["Run Pricing Analysis", "/pricing"],
  ["Generate Report", "/reports"],
  ["View Policy Portfolio", "/policy"],
];

function CardLink({ link, className, children }: { link: FileLink; className?: string; children: React.ReactNode }) {
  return link.params ? (
    <Link to="/claims/$claimId" params={link.params} className={className}>
      {children}
    </Link>
  ) : (
    <Link to={link.to} className={className}>
      {children}
    </Link>
  );
}

export function WorkHome() {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [kind, setKind] = useState<"All" | WorkCard["kind"]>("All");
  const [module, setModule] = useState("All modules");
  const [status, setStatus] = useState("All");

  useEffect(() => {
    try {
      setActionsOpen(window.localStorage.getItem("alfie.insurance.actions") === "open");
    } catch {
      setActionsOpen(false);
    }
  }, []);

  const toggleActions = () => {
    setActionsOpen((current) => {
      window.localStorage.setItem("alfie.insurance.actions", current ? "closed" : "open");
      return !current;
    });
  };

  const modules = useMemo(() => ["All modules", ...Array.from(new Set(CARDS.map((c) => c.module)))], []);
  const statuses = useMemo(() => ["All", ...Array.from(new Set(CARDS.map((c) => c.chip)))], []);
  const visible = CARDS.filter(
    (c) =>
      (kind === "All" || c.kind === kind) &&
      (module === "All modules" || c.module === module) &&
      (status === "All" || c.chip === status),
  );
  const activeFilterCount =
    (kind !== "All" ? 1 : 0) + (module !== "All modules" ? 1 : 0) + (status !== "All" ? 1 : 0);
  const clearAll = () => {
    setKind("All");
    setModule("All modules");
    setStatus("All");
  };

  return (
    <div className="flex min-h-full">
      <section className="min-w-0 flex-1 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <p className="flex-1 text-sm font-semibold">Your queue</p>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className={`flex h-8 items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium transition-colors ${filtersOpen ? "border-foreground/40 bg-secondary text-foreground" : "border-border text-muted-foreground hover:bg-secondary/60 hover:text-foreground"}`}
          >
            <SlidersHorizontal className="size-3.5" /> Filters
            {activeFilterCount > 0 ? (
              <span className="flex items-center justify-center rounded-full bg-foreground px-1 text-[12px] font-semibold text-background">
                {activeFilterCount}
              </span>
            ) : null}
            <ChevronDown className={`size-3.5 transition-transform ${filtersOpen ? "rotate-180" : ""}`} />
          </button>
          <Link
            to="/pricing"
            className="flex h-8 items-center gap-1.5 rounded-md border border-border px-3 text-[13px] font-medium hover:bg-secondary/60"
          >
            <TrendingUp className="size-3.5" /> Insights
          </Link>
        </div>

        {filtersOpen ? (
          <div className="mt-3 grid gap-x-8 gap-y-4 rounded-[10px] border border-border bg-card px-5 py-4 sm:grid-cols-3">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Type</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(["All", "Queue", "Activity", "File"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={`rounded-md px-2.5 py-1 text-[13px] font-medium transition-colors ${kind === k ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Status</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {statuses.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`rounded-md px-2.5 py-1 text-[13px] font-medium transition-colors ${status === st ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">Module</p>
              <div className="mt-2 space-y-1.5 text-[13px] text-muted-foreground">
                {modules.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModule(m)}
                    className={`flex w-full items-center justify-between hover:text-foreground ${module === m ? "font-medium text-foreground" : ""}`}
                  >
                    <span>{m}</span>
                    <span>{m === "All modules" ? CARDS.length : CARDS.filter((c) => c.module === m).length}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {activeFilterCount > 0 ? (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {kind !== "All" ? (
              <button type="button" onClick={() => setKind("All")} className="flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1 text-[13px] font-medium">
                {kind} <X className="size-3 text-muted-foreground" />
              </button>
            ) : null}
            {status !== "All" ? (
              <button type="button" onClick={() => setStatus("All")} className="flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1 text-[13px] font-medium">
                {status} <X className="size-3 text-muted-foreground" />
              </button>
            ) : null}
            {module !== "All modules" ? (
              <button type="button" onClick={() => setModule("All modules")} className="flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1 text-[13px] font-medium">
                {module} <X className="size-3 text-muted-foreground" />
              </button>
            ) : null}
            <button type="button" onClick={clearAll} className="px-2 py-1 text-[13px] font-medium text-muted-foreground hover:text-foreground">
              Clear
            </button>
          </div>
        ) : null}

        <p className="mt-3 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">
          {visible.length} work items · Northstar Mutual
        </p>

        <div className="mt-2.5 grid grid-cols-1 gap-4 pb-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((card, i) => (
            <CardLink
              key={card.id}
              link={card.link}
              className="flex flex-col rounded-[10px] border border-border bg-card p-4.5 transition-colors hover:bg-secondary/40"
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex size-7 shrink-0 items-center justify-center rounded-md"
                  style={{ backgroundColor: TILE_COLORS[i % TILE_COLORS.length] }}
                >
                  <card.icon className="size-4" style={{ color: "rgba(20,24,32,0.82)" }} strokeWidth={1.7} />
                </span>
                <p className="min-w-0 flex-1 text-[13px] font-medium text-muted-foreground">
                  {card.module} · {card.kind}
                </p>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[12px] font-medium ${card.chipTone}`}>
                  {card.chip}
                </span>
              </div>
              <p className="mt-3 line-clamp-2 min-h-10 text-sm font-semibold leading-5">{card.title}</p>
              <p className="mt-2 line-clamp-3 text-[13px] leading-5 text-muted-foreground">{card.detail}</p>
            </CardLink>
          ))}
          {visible.length === 0 ? (
            <p className="col-span-full py-16 text-center text-sm text-muted-foreground">
              No work items match these filters. Clear them to see the full queue.
            </p>
          ) : null}
        </div>

        <div className="sticky bottom-0 flex items-center gap-2.5 border-t border-border bg-background py-2.5">
          <Link to="/chats" className="flex items-center gap-1.5 rounded-md border border-border px-4 py-1.5 text-[13px] font-medium hover:bg-secondary/60">
            <Sparkle className="size-3.5" /> Ask Alfie about selection
          </Link>
          <Link to="/claims" className="rounded-md bg-primary px-4 py-1.5 text-[13px] font-semibold text-primary-foreground">
            Review claims
          </Link>
        </div>
      </section>

      {actionsOpen ? (
        <aside className="hidden w-[230px] shrink-0 border-l border-border px-4 py-3 xl:block" aria-label="Quick actions">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Quick actions</p>
            <button
              type="button"
              onClick={toggleActions}
              title="Collapse quick actions"
              aria-label="Collapse quick actions"
              aria-expanded={actionsOpen}
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
          <div className="mt-2 space-y-0.5">
            {quickActions.map(([label, to]) => (
              <Link
                key={label}
                to={to}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-secondary/60 hover:text-foreground"
              >
                <Plus className="size-3.5 shrink-0" />
                {label}
              </Link>
            ))}
          </div>
        </aside>
      ) : (
        <div className="hidden shrink-0 border-l border-border px-1.5 py-3 xl:block">
          <button
            type="button"
            onClick={toggleActions}
            title="Expand quick actions"
            aria-label="Expand quick actions"
            aria-expanded={actionsOpen}
            className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
