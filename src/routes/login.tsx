import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Mail, Phone, Loader2, ArrowRight } from "lucide-react";
import { useUser } from "@/context/UserContext";
import { toast } from "sonner";
const logoUrl = "/globaltec-logo.png";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar — Globaltec ERP" },
      { name: "description", content: "Acesse o ERP Globaltec com sua conta corporativa." },
    ],
  }),
  component: LoginPage,
});

type Mode = "email" | "phone";

function LoginPage() {
  const { login, loginWithGoogle, isAuthenticated } = useUser();
  const navigate = useNavigate();
  const search = useRouterState({ select: (s) => s.location.search as Record<string, string> });

  const [mode, setMode] = useState<Mode>("email");
  const [step, setStep] = useState<"identifier" | "password">("identifier");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Destino depois do login, lido UMA vez quando a tela abre. Antes era relido
  // a cada renderização: logo após o login o endereço já era a página nova (sem
  // "?redirect"), e a tela mandava para "/" — perdendo a página pedida.
  // Só aceita caminhos internos ("/algo"), nunca outro site ("//site.com").
  const [redirectTo] = useState(() => {
    const r = search?.redirect;
    return typeof r === "string" && r.startsWith("/") && !r.startsWith("//") ? r : "/";
  });

  // If already logged in, bounce to the requested page — only while the
  // address is still /login (never hijack a navigation already under way).
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (isAuthenticated && pathname === "/login") navigate({ to: redirectTo });
  }, [isAuthenticated, pathname, navigate, redirectTo]);

  function onNext(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError(mode === "email" ? "Digite seu email." : "Digite seu telefone.");
      return;
    }
    setStep("password");
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // Simulate a brief network delay for realism.
    setTimeout(() => {
      const res = login(identifier, password);
      setLoading(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      toast.success("Bem-vindo ao Globaltec ERP");
      navigate({ to: redirectTo });
    }, 400);
  }

  function onGoogle() {
    setLoading(true);
    setTimeout(() => {
      loginWithGoogle();
      setLoading(false);
      toast.success("Conectado via Google");
      navigate({ to: redirectTo });
    }, 500);
  }

  function back() {
    setStep("identifier");
    setPassword("");
    setError(null);
  }

  return (
    <div className="min-h-screen w-full flex flex-col lg:grid lg:grid-cols-[1.05fr_1fr] bg-background">
      {/* Left / brand panel */}
      <aside className="relative hidden lg:flex flex-col justify-between p-10 xl:p-14 overflow-hidden bg-card-alt border-r border-border">
        <div className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 15% 10%, color-mix(in oklch, var(--primary) 18%, transparent), transparent 55%), radial-gradient(circle at 90% 95%, color-mix(in oklch, var(--primary) 10%, transparent), transparent 50%)",
          }}
        />
        <div className="relative flex items-center gap-3">
          <img src={logoUrl} alt="Globaltec" className="h-10 w-auto object-contain" />
          <span className="text-sm text-muted-foreground font-medium tracking-wide">ERP · ByLAB</span>
        </div>

        <div className="relative max-w-md">
          <h2 className="text-3xl xl:text-4xl font-bold text-foreground leading-tight">
            Um sistema para orquestrar<br />projetos, pessoas e propósito.
          </h2>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Bem-vindo à plataforma Globaltec. Gerencie requerimentos, compras, tarefas e o
            time inteiro num só lugar — com o Kosmus, sua IA, ao seu lado.
          </p>
        </div>

        <div className="relative text-xs text-muted-foreground">
          © {new Date().getFullYear()} Globaltec · Todos os direitos reservados.
        </div>
      </aside>

      {/* Right / form panel */}
      <section className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex justify-center mb-8">
            <img src={logoUrl} alt="Globaltec" className="h-12 w-auto object-contain" />
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xl">
            <div className="mb-6">
              <h1 className="text-2xl font-semibold text-foreground">
                {step === "identifier" ? "Fazer login" : "Bem-vindo"}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                {step === "identifier"
                  ? "Use sua conta Globaltec para continuar"
                  : identifier}
              </p>
              {step === "password" && (
                <button
                  onClick={back}
                  type="button"
                  className="mt-2 text-xs text-primary hover:underline"
                >
                  Trocar conta
                </button>
              )}
            </div>

            {step === "identifier" && (
              <>
                {/* Google button */}
                <button
                  onClick={onGoogle}
                  disabled={loading}
                  className="w-full h-11 rounded-lg border border-border bg-background hover:bg-muted transition-colors flex items-center justify-center gap-3 text-sm font-medium text-foreground disabled:opacity-60"
                >
                  <GoogleIcon />
                  Continuar com Google
                </button>

                <div className="flex items-center gap-3 my-5">
                  <div className="h-px flex-1 bg-border" />
                  <span className="text-xs text-muted-foreground uppercase tracking-wider">ou</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                {/* Mode tabs */}
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted/50 p-1 mb-4">
                  <button
                    type="button"
                    onClick={() => setMode("email")}
                    className={
                      "h-9 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors " +
                      (mode === "email"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    <Mail className="size-4" /> Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode("phone")}
                    className={
                      "h-9 rounded-md text-sm font-medium flex items-center justify-center gap-2 transition-colors " +
                      (mode === "phone"
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground")
                    }
                  >
                    <Phone className="size-4" /> Telefone
                  </button>
                </div>

                <form onSubmit={onNext} className="space-y-4">
                  <label className="block">
                    <span className="text-xs font-medium text-muted-foreground">
                      {mode === "email" ? "Email corporativo" : "Número de telefone"}
                    </span>
                    <input
                      autoFocus
                      type={mode === "email" ? "email" : "tel"}
                      inputMode={mode === "email" ? "email" : "tel"}
                      autoComplete={mode === "email" ? "email" : "tel"}
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder={mode === "email" ? "voce@globaltec.com.br" : "+55 11 99999-0000"}
                      className="mt-1.5 w-full h-11 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition"
                    />
                  </label>
                  {error && <p className="text-xs text-destructive">{error}</p>}
                  <button
                    type="submit"
                    className="w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2 transition"
                  >
                    Avançar <ArrowRight className="size-4" />
                  </button>
                </form>
              </>
            )}

            {step === "password" && (
              <form onSubmit={onSubmit} className="space-y-4">
                <label className="block">
                  <span className="text-xs font-medium text-muted-foreground">Senha</span>
                  <div className="relative mt-1.5">
                    <input
                      autoFocus
                      type={showPw ? "text" : "password"}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Sua senha"
                      className="w-full h-11 rounded-lg border border-border bg-background pl-3 pr-11 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      className="absolute right-1 top-1/2 -translate-y-1/2 size-9 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center"
                      aria-label={showPw ? "Ocultar senha" : "Mostrar senha"}
                    >
                      {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                </label>
                {error && <p className="text-xs text-destructive">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 flex items-center justify-center gap-2 disabled:opacity-60 transition"
                >
                  {loading ? <Loader2 className="size-4 animate-spin" /> : <>Entrar <ArrowRight className="size-4" /></>}
                </button>
                <div className="text-xs text-muted-foreground text-center">
                  Esqueceu sua senha?{" "}
                  <button
                    type="button"
                    onClick={() => toast("Contate o administrador para redefinir sua senha.")}
                    className="text-primary hover:underline"
                  >
                    Recuperar acesso
                  </button>
                </div>
              </form>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            Ao entrar você aceita os Termos de Uso e a Política de Privacidade da Globaltec.
          </p>
        </div>
      </section>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      <path fill="none" d="M0 0h48v48H0z"/>
    </svg>
  );
}