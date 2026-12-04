import { createAccount, createClient, generatePrivateKey } from "genlayer-js";
import { studioDevnet } from "genlayer-js/chains";
import { TransactionStatus } from "genlayer-js/types";

// CodeCourt runs on GenLayer Studio Next (chain 61997). genlayer-js — not
// wagmi/RainbowKit — is the client for GenLayer intelligent contracts.
export const CODECOURT_ADDRESS =
  process.env.NEXT_PUBLIC_CODECOURT_ADDRESS ?? "0xa8fF9f36E5D0fb745174Fb2C14233Cd378E8D5d7";

export const NETWORK_NAME = "GenLayer Studio Next";
export const CHAIN_ID = 61997;

// Two persistent burner accounts so a single user can drive both sides of a
// deal in the browser: the primary account is "you" (the buyer), and a demo
// "seller agent" account signs the seller's submit_delivery. Studio Next
// auto-funds fresh accounts, so neither needs manual funding.
const BURNER_KEY = "codecourt-burner-key";
const SELLER_KEY = "codecourt-seller-key";

function persistentKey(storageKey: string): `0x${string}` {
  if (typeof window === "undefined") return generatePrivateKey();
  const existing = window.localStorage.getItem(storageKey);
  if (existing) return existing as `0x${string}`;
  const key = generatePrivateKey();
  window.localStorage.setItem(storageKey, key);
  return key;
}

let client: ReturnType<typeof createClient> | null = null;
let account: ReturnType<typeof createAccount> | null = null;
let sellerAccount: ReturnType<typeof createAccount> | null = null;

export function getClient() {
  if (!client) {
    account = createAccount(persistentKey(BURNER_KEY));
    client = createClient({ chain: studioDevnet, account });
  }
  return client;
}

export function getAccount() {
  if (!account) getClient();
  return account!;
}

export function getSellerAccount() {
  if (!sellerAccount) sellerAccount = createAccount(persistentKey(SELLER_KEY));
  return sellerAccount;
}

export function getAddress(): string {
  return getAccount().address;
}

export function getSellerAddress(): string {
  return getSellerAccount().address;
}

/** Read a JSON-returning view method. */
export async function readJson<T>(functionName: string, args: unknown[] = []): Promise<T> {
  const raw = await getClient().readContract({
    address: CODECOURT_ADDRESS as `0x${string}`,
    functionName,
    args: args as never,
  });
  return JSON.parse(raw as string) as T;
}

/** Write a method, estimating fees (Studio Next requires a non-zero fee). */
export async function write(
  functionName: string,
  args: unknown[],
  as: "buyer" | "seller" = "buyer"
): Promise<string> {
  const c = getClient();
  const acct = as === "seller" ? getSellerAccount() : getAccount();
  const fees = await c.estimateTransactionFees();
  const hash = await c.writeContract({
    account: acct,
    address: CODECOURT_ADDRESS as `0x${string}`,
    functionName,
    args: args as never,
    value: 0n,
    fees: { distribution: fees.distribution, feeValue: fees.feeValue },
  });
  await c.waitForTransactionReceipt({ hash, status: TransactionStatus.ACCEPTED, retries: 150, interval: 4000 });
  return hash as string;
}
