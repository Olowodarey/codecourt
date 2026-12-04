"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { STAGES, stageIndex } from "@/lib/utils/status";
import type { DealStatus } from "@/lib/services/codecourt";
import { cn } from "@/lib/utils/cn";

export function Timeline({ status }: { status: DealStatus }) {
  const reached = stageIndex(status);
  return (
    <div className="flex items-center">
      {STAGES.map((stage, i) => {
        const done = i <= reached;
        const current = i === reached && status !== "judged" && status !== "accepted";
        return (
          <div key={stage} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.06 }}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium",
                  done ? "border-primary bg-primary/15 text-primary" : "border-border text-muted",
                  current && "ring-2 ring-primary/30"
                )}
              >
                {done && i < reached ? <Check className="h-4 w-4" /> : i + 1}
              </motion.div>
              <span className={cn("text-[11px]", done ? "text-foreground" : "text-muted")}>{stage}</span>
            </div>
            {i < STAGES.length - 1 && (
              <div className="mx-1 h-px flex-1 bg-border">
                <motion.div
                  className="h-px bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: i < reached ? "100%" : 0 }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
