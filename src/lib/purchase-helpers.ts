import { type Purchase } from "@/data";

export type PurchaseCategory = "Com estoque" | "Operacional";

export function purchaseCategory(p: Pick<Purchase, "type">): PurchaseCategory {
  return p.type === "Item físico" ? "Com estoque" : "Operacional";
}

export function parseBRL(v: string | undefined | null): number {
  if (!v) return 0;
  const s = String(v).replace(/[^0-9,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

export function formatBRL(n: number): string {
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Parse a DD/MM/AA(AA) string to a Date (or null). */
export function parseDateBR(d: string | undefined | null): Date | null {
  if (!d) return null;
  const [dd, mm, yy] = d.split("/").map((x) => parseInt(x, 10));
  if (!dd || !mm || !yy) return null;
  const year = yy < 100 ? 2000 + yy : yy;
  return new Date(year, mm - 1, dd);
}

/** Synthetic deterministic date per purchase index for the demo dataset. */
export function purchaseDate(idx: number): string {
  const day = 10 + ((idx * 3) % 18);
  return `${String(day).padStart(2, "0")}/05/26`;
}