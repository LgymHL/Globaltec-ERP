import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  CheckCircle2, LayoutDashboard, FolderKanban, ListChecks, Mail, ShoppingCart,
  Truck, Warehouse, Users, Clock, Calendar, BookOpen, Tags, Briefcase, Info,
  Sparkles, Palette, FileDown, ArrowUpRight, Layers,
} from "lucide-react";
import { useMemo, useState } from "react";
import { FEATURE_GROUPS, SYSTEM_UPDATED, SYSTEM_VERSION, totalCapabilities, totalModules } from "@/lib/system-features";
import { exportSystemFeaturesPdf } from "@/lib/system-features-pdf";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sobre")({ component: Sobre });

const ICONS: Record<string, any> = {
  LayoutDashboard, FolderKanban, ListChecks, Mail, ShoppingCart, Truck, Warehouse,
  Users, Clock, Calendar, BookOpen, Tags, Briefcase, Info, Sparkles, Palette,
};

function Sobre() {
  const [active, setActive] = useState<string>(FEATURE_GROUPS[0].group);
  const groups = FEATURE_GROUPS;
  const stats = useMemo(
    () => [
      { k: "Versão", v: SYSTEM_VERSION },
      { k: "Módulos ativos", v: String(totalModules()) },
      { k: "Capacidades", v: String(totalCapabilities()) },
      { k: "Atualizado em", v: SYSTEM_UPDATED },
    ],
    [],
  );

  const activeGroup = groups.find((g) => g.group === active) ?? groups[0];

  return (
    <>
      <PageHeader
        title="Sobre o Sistema"
        subtitle="Documentação funcional do Globaltec ERP — tudo o que já está implementado e em operação."
      />

      {/* HERO */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 md:p-8 mb-6">
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary mb-3">
              <Layers className="size-3.5" /> Catálogo executivo · v{SYSTEM_VERSION}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight">
              Tudo o que o Globaltec ERP já entrega, em um só lugar.
            </h2>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              Plataforma interna da Globaltec Educacional para gestão de projetos, pessoas, suprimentos e
              inteligência operacional. Esta página é a fonte oficial das funcionalidades em produção —
              navegue pelas áreas ou exporte um PDF executivo para apresentar à diretoria.
            </p>
            <div className="flex flex-wrap gap-2 mt-5">
              <button
                onClick={() => exportSystemFeaturesPdf()}
                className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <FileDown className="size-4" /> Exportar PDF executivo
              </button>
              <a
                href="https://globalteceducacional.com.br"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card/60 px-4 py-2 text-sm hover:bg-muted/40 transition-colors"
              >
                Site institucional <ArrowUpRight className="size-3.5" />
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 min-w-[260px]">
            {stats.map((s) => (
              <div key={s.k} className="rounded-xl border border-border bg-background/60 p-4">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.k}</div>
                <div className="text-2xl font-bold text-foreground tabular-nums mt-1">{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMPANY */}
      <section className="rounded-xl border border-border bg-card p-6 mb-6">
        <div className="flex items-center gap-2 mb-2">
          <Info className="size-4 text-primary" />
          <h3 className="font-semibold text-foreground">Sobre a Globaltec Educacional</h3>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          Empresa brasileira sediada em São Luís (MA), especializada em tecnologias educacionais
          sustentáveis e inclusivas — robótica, inteligência artificial, realidade aumentada e
          metodologias ativas. Atua em todo o Brasil e América Latina com produtos como o
          <strong className="text-foreground"> ByLAB</strong> e a
          <strong className="text-foreground"> Biblioteca Móvel</strong>, atendendo principalmente
          escolas públicas e instituições educacionais.
        </p>
      </section>

      {/* FEATURE EXPLORER */}
      <section className="rounded-xl border border-border bg-card overflow-hidden mb-6">
        <div className="flex flex-wrap items-end justify-between gap-3 px-6 pt-6 pb-3 border-b border-border/60">
          <div>
            <h3 className="font-semibold text-foreground">Funcionalidades implementadas</h3>
            <p className="text-sm text-muted-foreground">
              {totalModules()} módulos · {totalCapabilities()} capacidades documentadas
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {groups.map((g) => (
              <button
                key={g.group}
                onClick={() => setActive(g.group)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium border transition-colors",
                  g.group === active
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted/30 text-foreground/70 border-border hover:bg-muted/50",
                )}
              >
                {g.group}
              </button>
            ))}
          </div>
        </div>

        <div className="px-6 pt-4 pb-2">
          <p className="text-sm text-muted-foreground italic">{activeGroup.blurb}</p>
        </div>

        <div className="px-6 pb-6 grid lg:grid-cols-2 gap-4">
          {activeGroup.items.map((m) => {
            const Icon = ICONS[m.icon] ?? Info;
            return (
              <article key={m.title} className="rounded-xl border border-border bg-background/40 p-5">
                <header className="flex items-start gap-3 mb-3">
                  <div className="size-10 rounded-lg bg-primary/12 text-primary flex items-center justify-center shrink-0">
                    <Icon className="size-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-semibold text-foreground">{m.title}</h4>
                      {m.route && (
                        <code className="text-[10px] text-primary/90 bg-primary/10 px-1.5 py-0.5 rounded">
                          {m.route}
                        </code>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{m.tagline}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground/70 mt-1">
                      Público: {m.audience}
                    </p>
                  </div>
                </header>

                <div className="space-y-3">
                  {m.details.map((d) => (
                    <div key={d.title}>
                      <div className="text-xs font-semibold text-foreground">{d.title}</div>
                      <p className="text-[11px] text-muted-foreground mb-1.5">{d.description}</p>
                      <ul className="space-y-1">
                        {d.items.map((it) => (
                          <li key={it} className="flex items-start gap-1.5 text-[12px] text-foreground/90">
                            <CheckCircle2 className="size-3.5 text-success shrink-0 mt-0.5" />
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
