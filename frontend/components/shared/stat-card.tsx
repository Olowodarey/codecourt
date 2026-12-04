"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";

function useCountUp(target: number, run: boolean) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf = 0;
    const start = performance.now();
    const dur = 700;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return n;
}

export function StatCard({
  icon: Icon,
  label,
  value,
  accent = "primary",
  delay = 0,
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  accent?: "primary" | "success" | "warning" | "danger";
  delay?: number;
}) {
  const numeric = typeof value === "number";
  const n = useCountUp(numeric ? value : 0, numeric);
  const tint = {
    primary: "text-primary bg-primary/10",
    success: "text-success bg-success/10",
    warning: "text-warning bg-warning/10",
    danger: "text-danger bg-danger/10",
  }[accent];

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}>
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">{label}</span>
          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tint}`}>
            <Icon className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-3 text-3xl font-semibold tracking-tight">{numeric ? n : value}</div>
      </Card>
    </motion.div>
  );
}
