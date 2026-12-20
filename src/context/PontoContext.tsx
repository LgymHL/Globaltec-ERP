import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useUser } from "@/context/UserContext";

export type PontoStamp = {
  time: string; // ISO
  lat: number;
  lng: number;
  accuracy?: number;
};

export type PontoEntry = {
  date: string; // YYYY-MM-DD
  in?: PontoStamp;
  out?: PontoStamp;
};

type PontoRecords = Record<string, PontoEntry[]>; // by userId

type Ctx = {
  entries: PontoEntry[];
  today: PontoEntry | undefined;
  isBusy: boolean;
  error: string | null;
  clockIn: () => Promise<void>;
  clockOut: () => Promise<void>;
};

const STORAGE_KEY = "globaltec.ponto.v1";
const PontoContext = createContext<Ctx | null>(null);

function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocalização não suportada neste dispositivo."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    });
  });
}

export function PontoProvider({ children }: { children: ReactNode }) {
  const { current } = useUser();
  const [records, setRecords] = useState<PontoRecords>({});
  const [isBusy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRecords(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {}
  }, [records]);

  const entries = useMemo(() => records[current.id] ?? [], [records, current.id]);
  const today = useMemo(() => entries.find((e) => e.date === todayKey()), [entries]);

  const stamp = useCallback(async (kind: "in" | "out") => {
    setError(null);
    setBusy(true);
    try {
      const pos = await getPosition();
      const s: PontoStamp = {
        time: new Date().toISOString(),
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
        accuracy: pos.coords.accuracy,
      };
      const key = todayKey();
      setRecords((prev) => {
        const list = prev[current.id] ? [...prev[current.id]] : [];
        const idx = list.findIndex((e) => e.date === key);
        if (idx === -1) {
          list.unshift({ date: key, [kind]: s });
        } else {
          list[idx] = { ...list[idx], [kind]: s };
        }
        return { ...prev, [current.id]: list };
      });
    } catch (err: any) {
      const msg =
        err?.code === 1
          ? "Permissão de localização negada. Habilite o GPS no navegador."
          : err?.code === 2
          ? "Localização indisponível no momento."
          : err?.code === 3
          ? "Tempo esgotado ao obter a localização."
          : err?.message ?? "Falha ao registrar ponto.";
      setError(msg);
    } finally {
      setBusy(false);
    }
  }, [current.id]);

  const value = useMemo<Ctx>(() => ({
    entries,
    today,
    isBusy,
    error,
    clockIn: () => stamp("in"),
    clockOut: () => stamp("out"),
  }), [entries, today, isBusy, error, stamp]);

  return <PontoContext.Provider value={value}>{children}</PontoContext.Provider>;
}

export function usePonto() {
  const ctx = useContext(PontoContext);
  if (!ctx) throw new Error("usePonto must be used within PontoProvider");
  return ctx;
}

export function formatTime(iso?: string) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}

export function formatDateBR(date: string) {
  const [y, m, d] = date.split("-");
  return `${d}/${m}/${y.slice(2)}`;
}

export function computeHours(entry: PontoEntry): string {
  if (!entry.in || !entry.out) return "—";
  const ms = new Date(entry.out.time).getTime() - new Date(entry.in.time).getTime();
  if (ms <= 0) return "—";
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}