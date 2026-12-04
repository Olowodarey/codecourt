"use client";

import { useCallback, useEffect, useState } from "react";
import { codecourt, type Deal } from "@/lib/services/codecourt";

export function useDeals() {
  const [deals, setDeals] = useState<Deal[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setDeals(await codecourt.allDeals());
    } catch (e) {
      setError((e as Error)?.message ?? "Failed to load deals");
      setDeals([]);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { deals, error, reload: load };
}

export function useDeal(id: number) {
  const [deal, setDeal] = useState<Deal | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setError(null);
      setDeal(await codecourt.getDeal(id));
    } catch (e) {
      setError((e as Error)?.message ?? "Failed to load deal");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { deal, error, loading, reload: load };
}
