"use client";

import { useEffect, useState } from "react";
import { getAddress, NETWORK_NAME } from "@/lib/genlayer/client";

/**
 * The connected GenLayer identity. CodeCourt uses a persistent in-browser burner
 * account on Studio Next (chain 61997) — a real account that signs real
 * transactions, with zero setup. Studio Next auto-funds fresh accounts.
 */
export function useWallet() {
  const [address, setAddress] = useState<string | null>(null);

  useEffect(() => {
    setAddress(getAddress());
  }, []);

  return { address, network: NETWORK_NAME, connected: !!address };
}
