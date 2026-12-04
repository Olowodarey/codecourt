import { readJson, write, getAddress, getSellerAddress, CODECOURT_ADDRESS } from "@/lib/genlayer/client";

// Shapes returned by contracts/code_court.py views.
export type DealStatus = "open" | "delivered" | "accepted" | "disputed" | "judged";

export type CriterionResult = { criterion: string; pass: boolean; reason: string };

export type Verdict = {
  verdict: "DELIVERED" | "NOT_DELIVERED";
  score: number;
  criteria: CriterionResult[];
  reason: string;
  gate?: string;
};

export type Deal = {
  id: number;
  buyer: string;
  seller: string;
  amount: string;
  brief: string;
  rubric: string[];
  status: DealStatus;
  delivery: string;
  dispute_reason: string;
  verdict: Verdict | null;
};

export const codecourt = {
  address: CODECOURT_ADDRESS,
  me: () => getAddress(),
  sellerAgent: () => getSellerAddress(),

  async count(): Promise<number> {
    return (await readJson<{ count: number }>("get_count")).count;
  },

  async getDeal(id: number): Promise<Deal> {
    return readJson<Deal>("get_deal", [id]);
  },

  async allDeals(): Promise<Deal[]> {
    const n = await this.count();
    const ids = Array.from({ length: n }, (_, i) => n - 1 - i); // newest first
    return Promise.all(ids.map((i) => this.getDeal(i)));
  },

  async ledger(): Promise<Record<string, string>> {
    return readJson<Record<string, string>>("get_ledger");
  },

  // ---- writes ----
  // Buyer (primary account): create / accept / dispute / adjudicate.
  // Seller (demo seller-agent account): submit_delivery.
  createDeal: (seller: string, amount: bigint, brief: string, rubric: string[]) =>
    write("create_deal", [seller, amount, brief, rubric.join("\n")]),
  submitDelivery: (id: number, content: string) => write("submit_delivery", [id, content], "seller"),
  accept: (id: number) => write("accept", [id]),
  dispute: (id: number, reason: string) => write("dispute", [id, reason]),
  adjudicate: (id: number) => write("adjudicate", [id]),
};
