// GenLayer helpers for CodeCourt on Studio Next (chain 61997).
// Writes/deploys require an explicit fee (estimateTransactionFees), or the chain
// reverts with FeeValueMustBeNonZero.

import { createClient, createAccount, generatePrivateKey } from "genlayer-js";
import { studioDevnet } from "genlayer-js/chains";

export function client(key) {
  const account = createAccount(key ?? generatePrivateKey());
  return { account, gl: createClient({ chain: studioDevnet, account }) };
}

export async function write(gl, account, address, functionName, args) {
  const fees = await gl.estimateTransactionFees();
  const hash = await gl.writeContract({
    account, address, functionName, args, value: 0n,
    fees: { distribution: fees.distribution, feeValue: fees.feeValue },
  });
  await gl.waitForTransactionReceipt({ hash, status: "ACCEPTED", retries: 120, interval: 4000 });
  return hash;
}

export async function read(gl, address, functionName, args = []) {
  const raw = await gl.readContract({ address, functionName, args });
  return JSON.parse(raw);
}

export async function deploy(gl, account, code) {
  const fees = await gl.estimateTransactionFees();
  const tx = await gl.deployContract({
    account, code, args: [],
    fees: { distribution: fees.distribution, feeValue: fees.feeValue },
  });
  const r = await gl.waitForTransactionReceipt({ hash: tx, status: "ACCEPTED", retries: 120, interval: 4000 });
  return r?.data?.contract_address;
}
