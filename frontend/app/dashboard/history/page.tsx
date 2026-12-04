"use client";

import Link from "next/link";
import { ArrowRight, History as HistoryIcon } from "lucide-react";
import { Badge, EmptyState, Skeleton } from "@/components/ui/misc";
import { useDeals } from "@/hooks/use-deals";
import { fmtUnits } from "@/lib/utils/cn";

export default function History() {
  const { deals, error } = useDeals();
  const done = deals?.filter((d) => d.status === "judged" || d.status === "accepted") ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Adjudication history</h1>
        <p className="text-sm text-muted">Settled deals and their verdicts.</p>
      </div>

      {deals === null && !error ? (
        <Skeleton className="h-40 w-full" />
      ) : done.length ? (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Deal</th>
                <th className="px-4 py-3 font-medium">Verdict</th>
                <th className="px-4 py-3 font-medium">Score</th>
                <th className="px-4 py-3 font-medium">Settled to</th>
                <th className="px-4 py-3 font-medium">Escrow</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {done.map((d) => {
                const v = d.verdict;
                const toSeller = d.status === "accepted" || v?.verdict === "DELIVERED";
                return (
                  <tr key={d.id} className="border-b border-border/60 last:border-0 hover:bg-surface/60">
                    <td className="px-4 py-3">
                      <Link href={`/dashboard/deals/${d.id}`} className="font-medium hover:text-primary">
                        #{d.id} · {d.brief.length > 36 ? d.brief.slice(0, 36) + "…" : d.brief}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {v ? <Badge tone={v.verdict === "DELIVERED" ? "success" : "danger"}>{v.verdict}</Badge> : <Badge tone="success">ACCEPTED</Badge>}
                    </td>
                    <td className="px-4 py-3 tabular-nums">{v ? v.score : "—"}</td>
                    <td className="px-4 py-3">{toSeller ? "Seller" : "Buyer"}</td>
                    <td className="px-4 py-3 font-mono">{fmtUnits(d.amount)}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/dashboard/disputes/${d.id}`} className="inline-flex text-muted hover:text-primary"><ArrowRight className="h-4 w-4" /></Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={<HistoryIcon className="h-6 w-6" />} title="No settled deals yet" subtitle="Completed adjudications will be listed here." />
      )}
      {error && <p className="text-sm text-danger">Couldn&apos;t reach the contract: {error}</p>}
    </div>
  );
}
