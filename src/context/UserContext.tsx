import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Profile } from "@/lib/permissions";

export type Account = {
  id: string;
  name: string;
  role: string;
  photo?: string; // data URL or remote URL; falls back to initials
  profile: Profile;
  email: string;
  phone: string;
};

type Ctx = {
  current: Account;
  accounts: Account[];
  updateName: (name: string) => void;
  updatePhoto: (photo: string | undefined) => void;
  switchAccount: (id: string) => void;
  setProfile: (id: string, profile: Profile) => void;
  logout: () => void;
  initials: string;
  isAuthenticated: boolean;
  /** true depois que a sessão salva no navegador foi lida. Antes disso não dá para saber se está logado. */
  ready: boolean;
  login: (identifier: string, password: string) => { ok: true } | { ok: false; error: string };
  loginWithGoogle: () => { ok: true };
};

const defaultAccounts: Account[] = [
  { id: "gabriel", name: "Gabriel Paiva", role: "Administrador", profile: "Administrador",
    email: "gabriel.paiva@globaltec.com.br", phone: "+55 11 99999-1111" },
  { id: "rodrigo", name: "Rodrigo Lima", role: "Gerente de Projetos", profile: "Gestor",
    email: "rodrigo.lima@globaltec.com.br", phone: "+55 11 99999-2222" },
  { id: "ana", name: "Ana Martins", role: "Colaboradora", profile: "Funcionario",
    email: "ana.martins@globaltec.com.br", phone: "+55 11 99999-3333" },
];

// Mock passwords — for local demo only. All defaults are "12345678".
const defaultPasswords: Record<string, string> = {
  gabriel: "12345678",
  rodrigo: "12345678",
  ana: "12345678",
};

const STORAGE_KEY = "globaltec.user.v1";
const AUTH_KEY = "globaltec.auth.v1";

const UserContext = createContext<Ctx | null>(null);

function computeInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  const a = parts[0]?.[0] ?? "";
  const b = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (a + b).toUpperCase() || "U";
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<Account[]>(defaultAccounts);
  const [currentId, setCurrentId] = useState<string>(defaultAccounts[0].id);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [ready, setReady] = useState(false);

  // Hydrate from localStorage (client-only)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { accounts: Account[]; currentId: string };
        if (parsed.accounts?.length) {
          // Backward compat: profile + contact fields (email/phone added later).
          const fixed = parsed.accounts.map((a) => {
            const def = defaultAccounts.find((d) => d.id === a.id);
            return {
              ...a,
              profile: a.id === "gabriel" ? ("Administrador" as Profile) : (a.profile ?? "Funcionario"),
              email: a.email ?? def?.email ?? `${a.id}@globaltec.com.br`,
              phone: a.phone ?? def?.phone ?? "",
            };
          });
          setAccounts(fixed);
        }
        if (parsed.currentId) setCurrentId(parsed.currentId);
      }
      const authRaw = localStorage.getItem(AUTH_KEY);
      if (authRaw) {
        const parsed = JSON.parse(authRaw) as { isAuthenticated?: boolean };
        if (parsed.isAuthenticated) setIsAuthenticated(true);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ accounts, currentId }));
    } catch {}
  }, [accounts, currentId]);

  useEffect(() => {
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify({ isAuthenticated }));
    } catch {}
  }, [isAuthenticated]);

  const current = accounts.find((a) => a.id === currentId) ?? accounts[0];

  const value = useMemo<Ctx>(() => ({
    current,
    accounts,
    updateName: (name) =>
      setAccounts((prev) => prev.map((a) => (a.id === currentId ? { ...a, name } : a))),
    updatePhoto: (photo) =>
      setAccounts((prev) => prev.map((a) => (a.id === currentId ? { ...a, photo } : a))),
    switchAccount: (id) => {
      if (accounts.some((a) => a.id === id)) setCurrentId(id);
    },
    setProfile: (id, profile) => {
      // Gabriel must remain Administrator per project rules.
      setAccounts((prev) => prev.map((a) => (a.id === id && a.id !== "gabriel" ? { ...a, profile } : a)));
    },
    logout: () => {
      setIsAuthenticated(false);
    },
    initials: computeInitials(current.name),
    isAuthenticated,
    ready,
    login: (identifier, password) => {
      const id = identifier.trim().toLowerCase();
      if (!id || !password) return { ok: false, error: "Preencha usuário e senha." };
      const match = accounts.find((a) =>
        a.email.toLowerCase() === id ||
        a.phone.replace(/\D/g, "") === id.replace(/\D/g, "") && id.replace(/\D/g, "").length >= 8 ||
        a.name.toLowerCase() === id ||
        a.id === id,
      );
      if (!match) return { ok: false, error: "Conta não encontrada." };
      const expected = defaultPasswords[match.id] ?? "12345678";
      if (password !== expected) return { ok: false, error: "Senha incorreta." };
      setCurrentId(match.id);
      setIsAuthenticated(true);
      return { ok: true };
    },
    loginWithGoogle: () => {
      // Mock Google sign-in: authenticates as Gabriel Paiva.
      setCurrentId("gabriel");
      setIsAuthenticated(true);
      return { ok: true };
    },
  }), [current, accounts, currentId, isAuthenticated, ready]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}

export function UserAvatar({ size = 32, className }: { size?: number; className?: string }) {
  const { current, initials } = useUser();
  const style = { width: size, height: size, fontSize: Math.max(10, Math.round(size / 2.8)) };
  if (current.photo) {
    return (
      <img
        src={current.photo}
        alt={current.name}
        style={style}
        className={"rounded-full object-cover ring-1 ring-border " + (className ?? "")}
      />
    );
  }
  return (
    <div
      style={style}
      className={"rounded-full bg-gradient-to-br from-primary/40 to-purple/40 flex items-center justify-center font-bold text-foreground shrink-0 " + (className ?? "")}
    >
      {initials}
    </div>
  );
}