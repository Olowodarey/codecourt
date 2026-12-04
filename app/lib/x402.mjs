// Real x402 "exact / eip3009" payment on Base Sepolia.
//
// The buyer signs an EIP-3009 transferWithAuthorization (the x402 payment
// payload) — gasless and off-chain. The hosted x402 facilitator then submits it
// on-chain and pays the gas, so USDC moves buyer -> seller and the buyer needs
// no ETH. The settled transfer is a genuine EIP-3009 payment with a real Base
// Sepolia tx hash.

import { createPublicClient, http, getAddress } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";

export const USDC = getAddress("0x036CbD53842c5426634e7929541eC2318f3dCF7e");
const RPC = "https://sepolia.base.org";
const FACILITATOR = "https://x402.org/facilitator";
const NETWORK = "eip155:84532"; // Base Sepolia, CAIP-2

const ERC20_ABI = [
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ name: "a", type: "address" }], outputs: [{ type: "uint256" }] },
];

export function publicClient() {
  return createPublicClient({ chain: baseSepolia, transport: http(RPC) });
}

export async function usdcBalance(address) {
  return publicClient().readContract({
    address: USDC, abi: ERC20_ABI, functionName: "balanceOf", args: [getAddress(address)],
  });
}

function randomNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return "0x" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function requirements(seller, value) {
  return {
    scheme: "exact",
    network: NETWORK,
    amount: String(value),
    asset: USDC,
    payTo: getAddress(seller),
    maxTimeoutSeconds: 120,
    extra: { name: "USDC", version: "2" },
  };
}

/**
 * Buyer signs an EIP-3009 authorization to pay `seller` `value` USDC base units.
 * Returns the full x402 v2 PaymentPayload (ready to POST to the facilitator).
 */
export async function signPayment({ buyerKey, seller, value, resourceUrl = "https://codecourt.local/deal" }) {
  const account = privateKeyToAccount(buyerKey);
  const now = Math.floor(Date.now() / 1000);
  const authorization = {
    from: account.address,
    to: getAddress(seller),
    value: String(value),
    validAfter: "0",
    validBefore: String(now + 3600),
    nonce: randomNonce(),
  };
  const signature = await account.signTypedData({
    domain: { name: "USDC", version: "2", chainId: baseSepolia.id, verifyingContract: USDC },
    types: {
      TransferWithAuthorization: [
        { name: "from", type: "address" },
        { name: "to", type: "address" },
        { name: "value", type: "uint256" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "bytes32" },
      ],
    },
    primaryType: "TransferWithAuthorization",
    message: {
      from: authorization.from,
      to: authorization.to,
      value: BigInt(value),
      validAfter: 0n,
      validBefore: BigInt(now + 3600),
      nonce: authorization.nonce,
    },
  });
  return {
    x402Version: 2,
    resource: { url: resourceUrl, description: "CodeCourt deal payment", mimeType: "application/json" },
    accepted: requirements(seller, value),
    payload: { signature, authorization },
  };
}

/**
 * Settle a signed payment via the hosted x402 facilitator (it pays the gas).
 * Returns the real Base Sepolia transaction hash. Buyer needs USDC, no ETH.
 */
export async function settlePayment({ paymentPayload, seller, value }) {
  const body = {
    x402Version: 2,
    paymentPayload,
    paymentRequirements: requirements(seller, value),
  };
  const res = await fetch(`${FACILITATOR}/settle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.success || !data.transaction) {
    throw new Error(`x402 settle failed: ${data.errorReason || res.status} ${data.errorMessage || JSON.stringify(data).slice(0, 160)}`);
  }
  return {
    hash: data.transaction,
    status: "success",
    payer: data.payer,
    explorer: `https://sepolia.basescan.org/tx/${data.transaction}`,
  };
}
