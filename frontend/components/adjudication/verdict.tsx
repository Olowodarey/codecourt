"use client";

import { motion } from "framer-motion";
import { CheckCircle2, XCircle, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import type { Verdict } from "@/lib/services/codecourt";

export function VerdictCard({ verdict }: { verdict: Verdict }) {
  const delivered = verdict.verdict === "DELIVERED";
  return (
    <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 180 }}>
      <Card className={cn("overflow-hidden p-6", delivered ? "border-success/40" : "border-danger/40")}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {delivered ? <CheckCircle2 className="h-8 w-8 text-success" /> : <XCircle className="h-8 w-8 text-danger" />}
            <div>
              <div className={cn("text-xl font-semibold", delivered ? "text-success" : "text-danger")}>
                {verdict.verdict}
              </div>
              <div className="text-sm text-muted">
                Escrow {delivered ? "released to the seller" : "refunded to the buyer"}
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-semibold tabular-nums">{verdict.score}</div>
            <div className="text-xs text-muted">/ 100</div>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted">{verdict.reason}</p>
        <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3 text-xs text-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          Reached by GenLayer validator consensus
          {verdict.gate && <span className="ml-auto rounded-full bg-elevated px-2 py-0.5">gate: {verdict.gate}</span>}
        </div>
      </Card>
    </motion.div>
  );
}

export function RubricScores({ verdict }: { verdict: Verdict }) {
  return (
    <div className="space-y-3">
      {verdict.criteria.map((c, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
        >
          <Card className={cn("p-4", c.pass ? "border-success/25" : "border-danger/25")}>
            <div className="flex items-start gap-3">
              {c.pass ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{c.criterion}</p>
                  <span className={cn("text-xs font-medium", c.pass ? "text-success" : "text-danger")}>
                    {c.pass ? "PASS" : "FAIL"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{c.reason}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
