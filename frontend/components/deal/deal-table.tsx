"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/misc";
import { shortAddr, fmtUnits } from "@/lib/utils/cn";
import type { Deal } from "@/lib/services/codecourt";

export function DealTable({ deals }: { deals: Deal[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
            <th className="px-4 py-3 font-medium">Deal</th>
            <th className="px-4 py-3 font-medium">Buyer</th>
            <th className="px-4 py-3 font-medium">Seller</th>
            <th className="px-4 py-3 font-medium">Escrow</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {deals.map((d) => (
            <tr key={d.id} className="border-b border-border/60 transition-colors last:border-0 hover:bg-surface/60">
              <td className="px-4 py-3">
                <Link href={`/dashboard/deals/${d.id}`} className="font-medium hover:text-primary">
                  #{d.id} · {d.brief.length > 40 ? d.brief.slice(0, 40) + "…" : d.brief}
                </Link>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-muted">{shortAddr(d.buyer)}</td>
              <td className="px-4 py-3 font-mono text-xs text-muted">{shortAddr(d.seller)}</td>
              <td className="px-4 py-3 font-mono">{fmtUnits(d.amount)}</td>
              <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
              <td className="px-4 py-3 text-right">
                <Link href={`/dashboard/deals/${d.id}`} className="inline-flex text-muted hover:text-primary">
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
