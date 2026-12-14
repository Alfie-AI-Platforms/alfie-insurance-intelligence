import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Info } from "lucide-react";

const tabs = [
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
] as const;

export function FinanceNav() {
  // The workspace shell carries sub-page tabs across the top.
  return null;
}

export function SampleDataNote({ children }: { children?: ReactNode }) {
  return (
    <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
      <Info className="size-3 shrink-0" />
      {children ??
        "Illustrative sample data, not verified financial records until connected to your systems."}
    </p>
  );
}

export function FinanceHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          {title !== "Finance" ? <p className="text-xs font-medium text-muted-foreground">Finance</p> : null}
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <FinanceNav />
    </div>
  );
}

export const card = "rounded-2xl border border-border bg-card";
export const selectCls =
  "select-chevron h-8 rounded-lg border border-border bg-background pl-2.5 text-xs text-foreground outline-none focus:border-ring";
