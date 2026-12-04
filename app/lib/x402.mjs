// Real x402 "exact / eip3009" payment on Base Sepolia.
//
// The buyer signs an EIP-3009 transferWithAuthorization (the x402 payment
// payload). A facilitator submits it on-chain; USDC moves buyer -> seller with
// no prior approval. Here the buyer's own wallet relays the authorization (pays
// gas), which keeps the lab a single funded wallet; a hosted x402 facilitator
// would sponsor that gas in production. Either way the settled transfer is a
// genuine EIP-3009 payment with a real Base Sepolia tx hash.

import {
  createPublicClient,
  createWalletClient,
  http,
  getAddress,
  hexToBigInt,
  encodeFunctionData,
} from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { baseSepolia } from "viem/chains";

export const USDC = getAddress("0x036CbD53842c5426634e7929541eC2318f3dCF7e");
const RPC = "https://sepolia.base.org";

const TRANSFER_WITH_AUTH_ABI = [
  {
    type: "function",
    name: "transferWithAuthorization",
    stateMutability: "nonpayable",
    inputs: [
      { name: "from", type: "address" },
      { name: "to", type: "address" },
      { name: "value", type: "uint256" },
      { name: "validAfter", type: "uint256" },
      { name: "validBefore", type: "uint256" },
      { name: "nonce", type: "bytes32" },
      { name: "v", type: "uint8" },
      { name: "r", type: "bytes32" },
      { name: "s", type: "bytes32" },
    ],
    outputs: [],
  },
  { type: "function", name: "balanceOf", stateMutability: "view", inputs: [{ name: "a", type: "address" }], outputs: [{ type: "uint256" }] },
];

export function publicClient() {
  return createPublicClient({ chain: baseSepolia, transport: http(RPC) });
}

export async function usdcBalance(address) {
  const bal = await publicClient().readContract({
    address: USDC, abi: TRANSFER_WITH_AUTH_ABI, functionName: "balanceOf", args: [getAddress(address)],
  });
  return bal;
}

function randomNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return "0x" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Buyer signs an EIP-3009 authorization to pay `seller` `value` USDC base units.
 * Returns the x402 payment payload (authorization + 65-byte signature).
 */
export async function signPayment({ buyerKey, seller, value }) {
  const account = privateKeyToAccount(buyerKey);
  const now = Math.floor(Date.now() / 1000);
  const authorization = {
    from: account.address,
    to: getAddress(seller),
    value: BigInt(value),
    validAfter: 0n,
    validBefore: BigInt(now + 3600),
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
    message: authorization,
  });
  return { x402Version: 2, scheme: "exact", network: "base-sepolia", asset: USDC, authorization, signature };
}

/**
 * Facilitator step: submit the signed authorization on-chain (settle).
 * `relayerKey` pays gas. Returns the real Base Sepolia transaction hash.
 */
export async function settlePayment({ payload, relayerKey }) {
  const relayer = privateKeyToAccount(relayerKey);
  const wallet = createWalletClient({ account: relayer, chain: baseSepolia, transport: http(RPC) });
  const a = payload.authorization;
  const sig = payload.signature;
  const r = sig.slice(0, 66);
  const s = ("0x" + sig.slice(66, 130));
  const v = hexToBigInt(("0x" + sig.slice(130, 132)));
  const data = encodeFunctionData({
    abi: TRANSFER_WITH_AUTH_ABI,
    functionName: "transferWithAuthorization",
    args: [a.from, a.to, BigInt(a.value), BigInt(a.validAfter), BigInt(a.validBefore), a.nonce, Number(v), r, s],
  });
  const hash = await wallet.sendTransaction({ to: USDC, data });
  const receipt = await publicClient().waitForTransactionReceipt({ hash });
  return { hash, status: receipt.status, explorer: `https://sepolia.basescan.org/tx/${hash}` };
}
