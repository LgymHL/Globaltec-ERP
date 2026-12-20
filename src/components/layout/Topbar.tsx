import { useEffect, useRef, useState } from "react";
import { GlobaltecMark } from "@/components/brand/GlobaltecMark";
import { Bell, Search, ChevronRight, User as UserIcon, Pencil, ImagePlus, Repeat, LogOut, Clock, CheckCircle2, Sun, Moon } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { canAccess } from "@/lib/permissions";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUser, UserAvatar } from "@/context/UserContext";
import { useAssistant } from "@/context/AssistantContext";
import { useTheme } from "@/context/ThemeContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const titles: Record<string, string> = {
  "/": "Dashboard",
  "/projetos": "Projetos",
  "/meu-trabalho": "Meu Trabalho",
  "/requerimentos": "Requerimentos",
  "/compras": "Compras & Estoque",
  "/fornecedores": "Fornecedores",
  "/almoxarifado": "Almoxarifado",
  "/rh": "RH",
  "/ponto": "Ponto",
  "/calendario": "Calendário",
  "/curadoria": "Curadoria",
  "/cargos": "Cargos",
  "/categorias": "Categorias",
  "/sobre": "Sobre",
  "/assistente": "Assistente IA",
};

const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Título da seção pelo começo do caminho, para subpáginas também terem nome
// (antes, /projetos/Robô Zak v2 aparecia como "Dashboard").
function pageTrail(pathname: string): string[] {
  if (pathname === "/") return ["Dashboard"];
  const section = Object.keys(titles).filter((k) => k !== "/" && (pathname === k || pathname.startsWith(`${k}/`))).sort((a, b) => b.length - a.length)[0];
  if (!section) return ["Dashboard"];
  const rest = pathname.slice(section.length).split("/").filter(Boolean).map((p) => (p === "editar" ? "Editar" : decodeURIComponent(p)));
  return [titles[section], ...rest];
}

/** Busca do topo: encontra e abre telas do sistema (antes o campo não fazia nada). */
function PageSearch({ profile }: { profile: Parameters<typeof canAccess>[1] }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const pages = Object.entries(titles).filter(([to]) => canAccess(to, profile));
  const results = q.trim() ? pages.filter(([, t]) => normalize(t).includes(normalize(q.trim()))) : pages;

  function go(to: string) {
    navigate({ to });
    setQ("");
    setOpen(false);
    (document.activeElement as HTMLElement | null)?.blur();
  }

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
      <input
        type="text"
        value={q}
        onChange={(e) => { setQ(e.target.value); setIndex(0); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
          else if (e.key === "Enter" && results[index]) go(results[index][0]);
          else if (e.key === "Escape") { setOpen(false); (e.target as HTMLInputElement).blur(); }
        }}
        placeholder="Ir para uma tela..."
        aria-label="Buscar tela"
        className="w-full h-9 rounded-lg bg-muted/40 border border-border pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 focus:bg-card transition-colors"
      />
      {/* Lista sem animação: aparece a cada foco, dezenas de vezes por dia. */}
      {open && (
        <ul role="listbox" className="absolute left-0 right-0 top-full mt-1.5 z-50 max-h-80 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-xl">
          {results.length === 0 ? (
            <li className="px-3 py-2 text-sm text-muted-foreground">Nenhuma tela encontrada.</li>
          ) : results.map(([to, title], i) => (
            <li key={to} role="option" aria-selected={i === index}>
              <button
                type="button"
                data-no-press
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setIndex(i)}
                onClick={() => go(to)}
                className={cn("w-full text-left rounded-md px-3 py-1.5 text-sm", i === index ? "bg-muted text-foreground" : "text-muted-foreground")}
              >
                {title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Topbar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { getThread } = useAssistant();
  // Em /assistente/<id>, mostra o título da conversa no lugar do código interno.
  const threadId = pathname.startsWith("/assistente/") ? decodeURIComponent(pathname.slice("/assistente/".length)) : null;
  const trail = threadId ? ["Assistente IA", getThread(threadId)?.title ?? "Conversa"] : pageTrail(pathname);
  const { current: user, accounts, switchAccount, updateName, updatePhoto, logout } = useUser();
  const { theme, toggle: toggleTheme } = useTheme();

  // ---- Notifications ----
  const today = new Date().toISOString().slice(0, 10);
  const [pontoCheckedDate, setPontoCheckedDate] = useState<string | null>(null);
  const [seenIds, setSeenIds] = useState<string[]>([]);
  const [openNotif, setOpenNotif] = useState(false);

  useEffect(() => {
    try {
      setPontoCheckedDate(localStorage.getItem("globaltec.ponto.lastCheckDate"));
      const s = localStorage.getItem("globaltec.notif.seen");
      if (s) setSeenIds(JSON.parse(s));
    } catch {}
  }, []);

  const notifications = [
    ...(pontoCheckedDate !== today
      ? [{
          id: `ponto-${today}`,
          icon: Clock,
          title: "Você ainda não registrou seu ponto hoje",
          desc: "Acesse a tela Ponto para registrar entrada.",
          tone: "warning" as const,
        }]
      : []),
    { id: "proj-zak", icon: Bell, title: "Projeto Robô Zak v2 com risco alto", desc: "Risco de atraso 68% — revisar dependências.", tone: "destructive" as const },
    { id: "req-23", icon: Bell, title: "Novo requerimento aguardando aprovação", desc: "Compra de equipamentos · Almoxarifado.", tone: "primary" as const },
  ];
  const unread = notifications.filter((n) => !seenIds.includes(n.id)).length;

  function onOpenNotifChange(open: boolean) {
    setOpenNotif(open);
    if (open && unread > 0) {
      const all = Array.from(new Set([...seenIds, ...notifications.map((n) => n.id)]));
      setSeenIds(all);
      try { localStorage.setItem("globaltec.notif.seen", JSON.stringify(all)); } catch {}
    }
  }

  // ---- Dialogs ----
  const [nameOpen, setNameOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [draftName, setDraftName] = useState(user.name);
  useEffect(() => setDraftName(user.name), [user.name]);
  const fileRef = useRef<HTMLInputElement>(null);

  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      updatePhoto(typeof reader.result === "string" ? reader.result : undefined);
      toast.success("Foto atualizada");
    };
    reader.readAsDataURL(f);
    e.target.value = "";
  }

  return (
    <>
    <header className="sticky top-0 z-30 h-14 border-b border-border bg-topbar/90 backdrop-blur-md">
      <div className="flex h-full items-center gap-3 px-3 sm:px-5">
        <SidebarTrigger className="hidden lg:inline-flex text-muted-foreground hover:text-foreground" />
        {/* No celular e no tablet não há menu lateral: o logo leva ao início. */}
        <Link to="/" aria-label="Início" className="lg:hidden shrink-0">
          <GlobaltecMark className="size-8" />
        </Link>
        {/* Onde estou: a marca já está no menu lateral, aqui fica só a tela. */}
        <div className="hidden sm:flex min-w-0 items-center gap-1.5 text-sm">
          {trail.map((t, i) => (
            <span key={i} className={cn("flex items-center gap-1.5", i === 0 || i === trail.length - 1 ? "shrink-0" : "hidden xl:flex min-w-20")}>
              {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />}
              <span className={cn("whitespace-nowrap", i > 0 && "truncate max-w-[16rem]", i === trail.length - 1 ? "font-medium text-foreground" : "text-muted-foreground")}>{t}</span>
            </span>
          ))}
        </div>
        <div className="flex-1 min-w-40 flex justify-center px-2">
          <PageSearch profile={user.profile} />
        </div>

        <Popover open={openNotif} onOpenChange={onOpenNotifChange}>
          <PopoverTrigger asChild>
            <button
              aria-label="Notificações"
              className="relative size-9 rounded-lg hover:bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Bell className="size-4" />
              {unread > 0 && (
                <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-topbar" />
              )}
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            sideOffset={8}
            className="w-[340px] p-0 border-border bg-popover shadow-xl"
          >
            <div className="px-4 py-3 border-b border-border/60 flex items-center justify-between">
              <div className="text-sm font-semibold text-foreground">Notificações</div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{notifications.length} no total</span>
            </div>
            <ul className="max-h-[360px] overflow-y-auto divide-y divide-border/40">
              {notifications.length === 0 && (
                <li className="p-6 text-center text-sm text-muted-foreground">Nenhuma notificação.</li>
              )}
              {notifications.map((n) => {
                const Icon = n.icon;
                const tone =
                  n.tone === "destructive" ? "text-destructive bg-destructive/15 border-destructive/30"
                  : n.tone === "warning" ? "text-warning bg-warning/15 border-warning/30"
                  : "text-primary bg-primary/15 border-primary/30";
                return (
                  <li key={n.id} className="flex items-start gap-3 p-3 hover:bg-muted/30 transition-colors">
                    <div className={cn("size-8 rounded-lg border flex items-center justify-center shrink-0", tone)}>
                      <Icon className="size-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium text-foreground leading-snug">{n.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">{n.desc}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </PopoverContent>
        </Popover>

        <button
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
          title={theme === "dark" ? "Tema claro" : "Tema escuro"}
          className="size-9 rounded-lg hover:bg-card flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
        >
          {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 pl-2 border-l border-border h-9 rounded-r-lg hover:bg-card/60 transition-colors pr-1 sm:pr-2">
              <UserAvatar size={32} />
              <span className="hidden sm:block text-sm font-medium text-foreground max-w-[140px] truncate">{user.name}</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            sideOffset={8}
            className="w-60 bg-popover border-border"
          >
            <DropdownMenuLabel className="flex items-center gap-3 py-2.5">
              <UserAvatar size={36} />
              <div className="min-w-0">
                <div className="text-sm font-semibold text-foreground truncate">{user.name}</div>
                <div className="text-xs text-muted-foreground truncate">{user.role}</div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setProfileOpen(true)}>
              <UserIcon className="size-4" /> Ver perfil
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setNameOpen(true)}>
              <Pencil className="size-4" /> Alterar nome
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => fileRef.current?.click()}>
              <ImagePlus className="size-4" /> Alterar foto
            </DropdownMenuItem>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <Repeat className="size-4" /> Trocar conta
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="bg-popover border-border">
                {accounts.map((a) => (
                  <DropdownMenuItem key={a.id} onSelect={() => { switchAccount(a.id); toast.success(`Conta ativa: ${a.name}`); }}>
                    {a.id === user.id ? <CheckCircle2 className="size-4 text-primary" /> : <span className="size-4" />}
                    <span className="truncate">{a.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => { logout(); toast("Sessão encerrada"); }} className="text-destructive focus:text-destructive">
              <LogOut className="size-4" /> Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onPickPhoto} />
      </div>
    </header>

    {/* Alterar nome */}
    <Dialog open={nameOpen} onOpenChange={setNameOpen}>
      <DialogContent>
        <DialogHeader><DialogTitle>Alterar nome</DialogTitle></DialogHeader>
        <input
          autoFocus
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          className="w-full h-10 rounded-lg border border-border bg-card px-3 text-sm text-foreground focus:outline-none focus:border-primary/50"
          placeholder="Seu nome"
        />
        <DialogFooter>
          <button onClick={() => setNameOpen(false)} className="h-9 px-4 rounded-md border border-border text-sm hover:bg-muted">Cancelar</button>
          <button
            onClick={() => {
              const v = draftName.trim();
              if (!v) return;
              updateName(v);
              setNameOpen(false);
              toast.success("Nome atualizado");
            }}
            className="h-9 px-4 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90"
          >Salvar</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* Ver perfil */}
    <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
      <DialogContent>
        <DialogHeader><DialogTitle>Perfil</DialogTitle></DialogHeader>
        <div className="flex items-center gap-4">
          <UserAvatar size={64} />
          <div className="min-w-0">
            <div className="text-base font-semibold text-foreground truncate">{user.name}</div>
            <div className="text-sm text-muted-foreground">{user.role}</div>
            <div className="text-xs text-muted-foreground mt-1">ID: {user.id}</div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
    </>
  );
}