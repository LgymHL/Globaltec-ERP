import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import { useEffect } from "react";
import appCss from "../styles.css?url";

/*
 * Site recém-publicado: o navegador pode ter guardado a página da versão
 * anterior, que pede arquivos (pedaços do site) que não existem mais. Aí a
 * tela quebrava até a pessoa apertar Ctrl+Shift+R. Agora o site percebe esse
 * caso e recarrega sozinho UMA vez, já pegando a versão nova.
 */
const STALE_BUILD =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|ChunkLoadError|Loading chunk .* failed/i;
const RELOAD_KEY = "globaltec.reloaded-for-new-version";

function isStaleBuildError(error: unknown) {
  const msg = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? "");
  return STALE_BUILD.test(msg);
}

/** Recarrega uma vez; se já recarregou há menos de 30 s, não tenta de novo (evita ficar em ciclo). */
function reloadOnceForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 30_000) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    /* sem sessionStorage: recarrega mesmo assim */
  }
  window.location.reload();
  return true;
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          A página que você procura não existe ou mudou de endereço.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Ir para o início
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Apaga só os dados que o sistema guardou neste navegador (chaves "globaltec.*"). */
function clearSavedData() {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("globaltec."))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* sem acesso ao armazenamento: só recarrega */
  }
  window.location.href = "/login";
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const staleBuild = isStaleBuildError(error);
  useEffect(() => {
    if (staleBuild) reloadOnceForNewVersion();
  }, [staleBuild]);
  const message =
    error instanceof Error ? `${error.name}: ${error.message}` : typeof error === "string" ? error : "Erro desconhecido";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Esta página não carregou
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Algo deu errado. Tente de novo. Se continuar, limpe os dados que o sistema guardou neste navegador
          (conversas, tarefas e preferências de demonstração) e entre de novo.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Tentar de novo
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Ir para o início
          </a>
          <button
            onClick={clearSavedData}
            className="inline-flex items-center justify-center rounded-md border border-destructive/40 px-4 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            Limpar dados salvos e recarregar
          </button>
        </div>
        {/* O motivo do erro, para poder ser enviado a quem cuida do sistema. */}
        <details className="mt-6 text-left">
          <summary className="cursor-pointer text-xs text-muted-foreground">Detalhes do erro</summary>
          <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words rounded-md border border-border bg-muted/40 p-3 text-[11px] text-foreground">
            {message}
          </pre>
        </details>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Globaltec ERP System" },
      { name: "description", content: "ERP corporativo da Globaltec — projetos, compras, estoque, RH e mais." },
      { name: "author", content: "Globaltec" },
      { property: "og:title", content: "Globaltec ERP System" },
      { property: "og:description", content: "ERP corporativo da Globaltec." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      // Ícone da aba do navegador: o logo simples da Globaltec.
      { rel: "icon", type: "image/svg+xml", href: "/globaltec-mark.svg" },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // O Vite avisa com este evento quando um pedaço do site não carrega.
  useEffect(() => {
    const onPreloadError = (e: Event) => {
      if (reloadOnceForNewVersion()) e.preventDefault();
    };
    window.addEventListener("vite:preloadError", onPreloadError);
    return () => window.removeEventListener("vite:preloadError", onPreloadError);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppShell />
    </QueryClientProvider>
  );
}

import { AppShell } from "@/components/layout/AppShell";
