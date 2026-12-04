"use client";

import { motion } from "framer-motion";
import { Bot, Vault, Scale, CheckCircle2 } from "lucide-react";

const NODES = [
  { icon: Bot, label: "Buyer agent", sub: "pays + disputes" },
  { icon: Vault, label: "Escrow", sub: "x402 / USDC" },
  { icon: Scale, label: "GenLayer court", sub: "validator consensus" },
  { icon: CheckCircle2, label: "Verdict", sub: "settle escrow" },
];

export function FlowDiagram() {
  return (
    <div className="glass relative overflow-hidden rounded-2xl p-6 sm:p-8">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {NODES.map((n, i) => (
          <div key={n.label} className="flex items-center gap-4 sm:flex-col sm:gap-3 sm:text-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.15, type: "spring", stiffness: 200 }}
              className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-elevated"
            >
              <motion.span
                className="absolute inset-0 rounded-xl border border-primary/40"
                animate={{ opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.4 }}
              />
              <n.icon className="h-6 w-6 text-primary" />
            </motion.div>
            <div className="sm:mt-1">
              <div className="text-sm font-medium">{n.label}</div>
              <div className="text-xs text-muted">{n.sub}</div>
            </div>
            {i < NODES.length - 1 && (
              <div className="hidden flex-1 px-2 sm:block">
                <div className="relative h-px w-full bg-border">
                  <motion.span
                    className="absolute top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-primary"
                    animate={{ left: ["0%", "100%"] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.5, ease: "easeInOut" }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9 }}
        className="relative mt-6 flex items-center justify-between rounded-lg border border-success/25 bg-success/5 px-4 py-3"
      >
        <div className="flex items-center gap-2 text-sm">
          <CheckCircle2 className="h-4 w-4 text-success" />
          <span className="font-medium text-success">DELIVERED</span>
          <span className="text-muted">· score 100 · escrow released to seller</span>
        </div>
        <span className="font-mono text-xs text-muted">consensus ✓</span>
      </motion.div>
    </div>
  );
}
