import type { DealStatus } from "@/lib/services/codecourt";

export const STATUS_META: Record<
  DealStatus,
  { label: string; tone: "muted" | "primary" | "warning" | "success" | "danger"; hint: string }
> = {
  open: { label: "Open", tone: "muted", hint: "Awaiting the seller's delivery" },
  delivered: { label: "Delivered", tone: "primary", hint: "Buyer can accept or dispute" },
  accepted: { label: "Settled", tone: "success", hint: "Buyer accepted — seller paid" },
  disputed: { label: "Disputed", tone: "warning", hint: "In the Internet Court" },
  judged: { label: "Adjudicated", tone: "success", hint: "Verdict reached, escrow settled" },
};

export const TONE_CLASS: Record<string, string> = {
  muted: "bg-muted/10 text-muted border-muted/20",
  primary: "bg-primary/10 text-primary border-primary/25",
  warning: "bg-warning/10 text-warning border-warning/25",
  success: "bg-success/10 text-success border-success/25",
  danger: "bg-danger/10 text-danger border-danger/25",
};

// The five Internet Court stages, in order.
export const STAGES = ["Mandate", "Rubric", "Evidence", "Verdict", "Settlement"] as const;

export function stageIndex(status: DealStatus): number {
  switch (status) {
    case "open": return 1; // mandate + rubric locked, awaiting evidence
    case "delivered": return 2; // evidence in
    case "disputed": return 2; // evidence in, heading to verdict
    case "accepted": return 4; // settled without court
    case "judged": return 4; // verdict + settlement
  }
}
