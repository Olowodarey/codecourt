// Replay a recorded CodeCourt run (trace.json) with no funds required.
//
// It re-verifies, live and on-chain, that each recorded outcome is real:
//   - the x402 USDC payment tx exists and succeeded on Base Sepolia
//   - the GenLayer deal is `judged` with the recorded verdict, read back from
//     the CodeCourt contract on Studio Next (chain 61997)
//
// This is the "reproducible, through an interface others can use" path: anyone
// can confirm the demo is genuine without a wallet or any setup.

import { readFileSync } from "node:fs";
import { publicClient } from "./lib/x402.mjs";
import { client, read } from "./lib/genlayer.mjs";

const trace = JSON.parse(readFileSync(new URL("./trace.json", import.meta.url)));
const { gl } = client();
let ok = true;

console.log(`CodeCourt contract: ${trace.contract}\n`);

for (const d of trace.deals) {
  console.log(`Deal "${d.label}" (#${d.deal_id})`);

  // 1) verify the real x402 payment on Base Sepolia
  const receipt = await publicClient().getTransactionReceipt({ hash: d.payment.hash });
  const payOk = receipt.status === "success";
  console.log(`  x402 payment: ${payOk ? "✓" : "✗"} ${d.payment.explorer}`);
  ok &&= payOk;

  // 2) re-read the GenLayer verdict live from the contract
  const deal = await read(gl, trace.contract, "get_deal", [d.deal_id]);
  const vOk = deal.status === "judged" && deal.verdict?.verdict === d.verdict.verdict;
  console.log(`  GenLayer verdict: ${vOk ? "✓" : "✗"} ${deal.verdict?.verdict} (score ${deal.verdict?.score}) -> paid ${d.settled_to}`);
  ok &&= vOk;
  console.log();
}

console.log(ok ? "All recorded outcomes verified live on-chain ✓" : "Verification FAILED ✗");
process.exit(ok ? 0 : 1);
