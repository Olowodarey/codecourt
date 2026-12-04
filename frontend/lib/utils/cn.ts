import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortAddr(a?: string | null, n = 4): string {
  if (!a) return "—";
  return a.length > 2 * n + 2 ? `${a.slice(0, n + 2)}…${a.slice(-n)}` : a;
}

/** Format an opaque base-units amount with separators. */
export function fmtUnits(v: string | number | bigint): string {
  try {
    return BigInt(v).toLocaleString("en-US");
  } catch {
    return String(v);
  }
}
