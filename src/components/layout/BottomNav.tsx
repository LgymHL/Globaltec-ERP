import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Ellipsis } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useUser } from "@/context/UserContext";
import { canAccess } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { MOBILE_MAIN, NAV_GROUPS, isActivePath } from "./navigation";

/**
 * Barra de baixo do celular e do tablet (no lugar do menu lateral), como em
 * apps de celular: 4 telas fixas + "Mais", que abre a gaveta com o resto.
 */
export function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { current } = useUser();
  const [moreOpen, setMoreOpen] = useState(false);

  // Fecha a gaveta ao trocar de tela.
  useEffect(() => setMoreOpen(false), [pathname]);

  const all = NAV_GROUPS.flatMap((g) => g.items).filter((i) => canAccess(i.to, current.profile));
  const main = MOBILE_MAIN.map((to) => all.find((i) => i.to === to)).filter((i) => i !== undefined);
  const moreGroups = NAV_GROUPS
    .map((g) => ({ ...g, items: g.items.filter((i) => canAccess(i.to, current.profile) && !MOBILE_MAIN.includes(i.to)) }))
    .filter((g) => g.items.length > 0);
  const moreActive = moreGroups.some((g) => g.items.some((i) => isActivePath(pathname, i.to)));

  return (
    <>
      <nav
        aria-label="Menu principal"
        // Fundo 100% opaco e uma "saia" da mesma cor abaixo da barra: ao deslizar,
        // o navegador do celular move a barra com atraso e abria uma fresta embaixo.
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-topbar pb-[env(safe-area-inset-bottom)] lg:hidden after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-24 after:bg-topbar after:content-['']"
      >
        <div className="mx-auto grid max-w-xl grid-cols-5">
          {main.map((item) => {
            const active = isActivePath(pathname, item.to) && !moreOpen;
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", active && "bg-primary/12")}>
                  <item.icon className="size-5" />
                </span>
                {item.short ?? item.title}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            aria-expanded={moreOpen}
            aria-haspopup="dialog"
            className={cn(
              "flex h-16 cursor-pointer flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors",
              moreOpen || moreActive ? "text-primary" : "text-muted-foreground",
            )}
          >
            <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", (moreOpen || moreActive) && "bg-primary/12")}>
              <Ellipsis className="size-5" />
            </span>
            Mais
          </button>
        </div>
      </nav>

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent
          side="bottom"
          className="max-h-[85dvh] overflow-y-auto rounded-t-2xl border-border bg-sidebar px-4 pt-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] lg:hidden"
        >
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-muted-foreground/30" />
          <SheetTitle className="text-base">Mais telas</SheetTitle>
          <SheetDescription className="sr-only">Todas as outras telas do sistema</SheetDescription>
          <div className="mx-auto mt-3 max-w-xl space-y-4">
            {moreGroups.map((g) => (
              <section key={g.label}>
                <h3 className="mb-2 text-[11px] font-medium text-muted-foreground">{g.label}</h3>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {g.items.map((item) => {
                    const active = isActivePath(pathname, item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setMoreOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-center text-xs font-medium transition-colors",
                          active
                            ? "border-primary/40 bg-primary/10 text-primary"
                            : "border-border bg-card text-foreground hover:bg-muted",
                        )}
                      >
                        <item.icon className={cn("size-5", active ? "text-primary" : "text-muted-foreground")} />
                        <span className="leading-tight">{item.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
