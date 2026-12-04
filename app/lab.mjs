// CodeCourt reproducible lab — the full Internet Court × x402 × GenLayer flow:
//
//   1. x402: buyer pays the seller in USDC on Base Sepolia (real EIP-3009 transfer)
//   2. seller submits a deliverable to the CodeCourt GenLayer contract
//   3. buyer disputes it
//   4. GenLayer validators adjudicate the deliverable against the acceptance
//      criteria and settle the escrow (DELIVERED -> seller, NOT_DELIVERED -> buyer)
//
// Runs two deals (a weak and a strong delivery) so the court rules both ways,
// and records everything to trace.json. Payment half needs a buyer with Base
// Sepolia USDC only (BUYER_PRIVATE_KEY) — the x402 facilitator sponsors gas, so
// no ETH is needed; the GenLayer half auto-funds fresh accounts on Studio Next.

import { readFileSync, writeFileSync } from "node:fs";
import { privateKeyToAccount } from "viem/accounts";
import { signPayment, settlePayment, usdcBalance } from "./lib/x402.mjs";
import { client, write, read } from "./lib/genlayer.mjs";

const CODECOURT = process.env.CODECOURT_ADDRESS || "0xa8fF9f36E5D0fb745174Fb2C14233Cd378E8D5d7";
const BUYER_KEY = process.env.BUYER_PRIVATE_KEY;
const PRICE = 100000n; // 0.1 USDC (6 decimals)
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const RUBRIC = "The off-by-one bug is actually fixed\nA regression test covering it is added";
const WEAK = "changed <= to < in paginate(); no test added, did not check the empty-page case";
const STRONG = [
  "// fix: paginate() dropped the last item (off-by-one in the slice end)",
  "function paginate(items, page, size) {",
  "  const start = page * size;",
  "  return items.slice(start, start + size); // was: start + size - 1",
  "}",
  "// paginate.test.js",
  "test('returns a full page and keeps the last item', () => {",
  "  expect(paginate([1,2,3,4,5], 0, 2)).toEqual([1,2]); // returned [1] under the bug",
  "  expect(paginate([1,2,3,4,5], 2, 2)).toEqual([5]);   // off-by-one regression",
  "});",
  "test('empty page past the end', () => { expect(paginate([1,2], 5, 2)).toEqual([]); });",
].join("\n");

if (!BUYER_KEY) {
  console.error("Set BUYER_PRIVATE_KEY (Base Sepolia wallet with test USDC + a little ETH). See .env.example.");
  process.exit(1);
}

const trace = { contract: CODECOURT, network: "studioDevnet(61997) + base-sepolia", deals: [] };

async function runDeal({ label, delivery, buyerGl, sellerGl, expectPaid }) {
  log(`\n=== Deal: ${label} ===`);
  const sellerAddr = sellerGl.account.address;

  // 1) x402 payment on Base Sepolia (gasless — facilitator relays)
  log("x402: buyer signs EIP-3009 authorization; facilitator settles USDC -> seller");
  const paymentPayload = await signPayment({ buyerKey: BUYER_KEY, seller: sellerAddr, value: PRICE });
  const paid = await settlePayment({ paymentPayload, seller: sellerAddr, value: PRICE });
  log(`x402: paid ${Number(PRICE) / 1e6} USDC — ${paid.explorer}`);

  // 2) open the deal + submit delivery on GenLayer
  const id = (await read(buyerGl.gl, CODECOURT, "get_count")).count;
  await write(buyerGl.gl, buyerGl.account, CODECOURT, "create_deal",
    [sellerAddr, 1000, "Fix the off-by-one in paginate()", RUBRIC]);
  log(`deal #${id} created on GenLayer`);
  await write(sellerGl.gl, sellerGl.account, CODECOURT, "submit_delivery", [id, delivery]);
  log("seller delivered");

  // 3) dispute + 4) adjudicate
  await write(buyerGl.gl, buyerGl.account, CODECOURT, "dispute", [id, "please verify the fix and the test"]);
  log("buyer disputed — sending to the Internet Court");
  await write(buyerGl.gl, buyerGl.account, CODECOURT, "adjudicate", [id]);
  const deal = await read(buyerGl.gl, CODECOURT, "get_deal", [id]);
  const v = deal.verdict;
  log(`VERDICT: ${v.verdict} (score ${v.score}) — ${v.reason}`);

  trace.deals.push({
    label, deal_id: id, payment: paid, verdict: v,
    settled_to: v.verdict === "DELIVERED" ? "seller" : "buyer",
  });
  if ((v.verdict === "DELIVERED") !== expectPaid) log(`  (note: expected ${expectPaid ? "DELIVERED" : "NOT_DELIVERED"})`);
  return id;
}

async function main() {
  const buyerAddr = privateKeyToAccount(BUYER_KEY).address;
  const bal = await usdcBalance(buyerAddr);
  log(`buyer ${buyerAddr} — USDC balance ${Number(bal) / 1e6}`);
  if (bal < PRICE * 2n) {
    console.error(`Need >= ${Number(PRICE * 2n) / 1e6} USDC on Base Sepolia. Fund at faucet.circle.com.`);
    process.exit(1);
  }

  // Buyer + two sellers each get a GenLayer account (auto-funded on 61997).
  // A seller's GenLayer account address is also its USDC recipient on Base Sepolia.
  const buyerGl = client();
  const sellerAGl = client();
  const sellerBGl = client();

  await runDeal({ label: "weak fix", delivery: WEAK, buyerGl, sellerGl: sellerAGl, expectPaid: false });
  await runDeal({ label: "strong fix", delivery: STRONG, buyerGl, sellerGl: sellerBGl, expectPaid: true });

  writeFileSync(new URL("./trace.json", import.meta.url), JSON.stringify(trace, null, 2));
  log("\nwrote trace.json");
  log("ledger:", JSON.stringify(await read(buyerGl.gl, CODECOURT, "get_ledger")));
}

main().catch((e) => { console.error(e); process.exit(1); });
