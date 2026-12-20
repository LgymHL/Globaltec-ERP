import { useEffect, useState } from "react";
import { KosmusIcon } from "@/components/brand/KosmusIcon";
import { Activity, AlertCircle, ChevronDown, Clock, Sparkles, Users } from "lucide-react";
import { recommendations } from "@/data";
import { cn } from "@/lib/utils";

const tone: Record<string, string> = {
  destructive: "bg-destructive/12 text-destructive",
  warning: "bg-warning/12 text-warning",
  purple: "bg-purple/12 text-purple",
  orange: "bg-orange/12 text-orange",
  primary: "bg-primary/12 text-primary",
};
const icons: Record<string, typeof Sparkles> = { destructive: AlertCircle, warning: Clock, purple: Users, orange: Activity, primary: Sparkles };

const STORAGE_KEY = "globaltec.dashboard.recs.hidden";

export type Recommendation = { title: string; text: string; tag: string; color: string };

/**
 * Recomendações da IA em uma lista compacta: cada linha mostra só o título e,
 * ao clicar, abre a explicação. O bloco inteiro pode ser recolhido, e a
 * escolha fica salva no navegador.
 */
export function Recommendations({ items = recommendations }: { items?: Recommendation[] }) {
  const [hidden, setHidden] = useState(false);
  const [openTitle, setOpenTitle] = useState<string | null>(null);

  useEffect(() => {
    try { setHidden(localStorage.getItem(STORAGE_KEY) === "1"); } catch {}
  }, []);

  function toggleHidden() {
    setHidden((h) => {
      try { localStorage.setItem(STORAGE_KEY, h ? "0" : "1"); } catch {}
      return !h;
    });
  }

  const urgent = items.filter((r) => r.color === "destructive").length;
  if (items.length === 0) return null;

  return (
    <section className="mb-8 rounded-xl border border-border bg-card">
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="rounded-lg p-2 bg-primary/12 text-primary"><KosmusIcon variant="mono" className="w-4" /></div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground">Recomendações Inteligentes</h2>
          <p className="text-xs text-muted-foreground">
            {items.length} {items.length === 1 ? "sugestão" : "sugestões"} do Kosmus
            {urgent > 0 && <> · <span className="text-destructive font-medium">{urgent} urgente{urgent > 1 ? "s" : ""}</span></>}
          </p>
        </div>
        <button
          type="button"
          onClick={toggleHidden}
          aria-expanded={!hidden}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50"
        >
          {hidden ? "Mostrar" : "Ocultar"}
          <ChevronDown className={cn("size-3.5 transition-transform duration-200 ease-out", !hidden && "rotate-180")} />
        </button>
      </div>

      {!hidden && (
        <ul className="border-t border-border divide-y divide-border">
          {items.map((r) => {
            const Icon = icons[r.color] ?? Sparkles;
            const open = openTitle === r.title;
            return (
              <li key={r.title}>
                <button
                  type="button"
                  data-no-press
                  onClick={() => setOpenTitle(open ? null : r.title)}
                  aria-expanded={open}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-muted/30"
                >
                  <span className={cn("rounded-md p-1.5 shrink-0", tone[r.color])}><Icon className="size-3.5" /></span>
                  <span className="flex-1 min-w-0 text-sm font-medium text-foreground truncate">{r.title}</span>
                  <span className="hidden sm:inline text-[11px] text-muted-foreground">{r.tag}</span>
                  <ChevronDown className={cn("size-4 text-muted-foreground shrink-0 transition-transform duration-200 ease-out", open && "rotate-180")} />
                </button>
                {/* Abre e fecha com a altura animada pela grade (0fr → 1fr). */}
                <div className={cn("grid transition-[grid-template-rows] duration-200 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
                  <div className="overflow-hidden">
                    <p className="px-4 pb-3 pl-[3.25rem] text-xs text-muted-foreground leading-relaxed">{r.text}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
