import {
  LayoutDashboard, FolderKanban, ListChecks, Inbox,
  ShoppingCart, Truck, Boxes,
  Users, Clock, Calendar, BookOpen,
  Briefcase, Tag, Info,
} from "lucide-react";
import type { ComponentType } from "react";
import { KosmusMonoIcon } from "@/components/brand/KosmusIcon";

export type NavItem = {
  title: string;
  /** Nome curto para a barra de baixo do celular. */
  short?: string;
  to: string;
  icon: ComponentType<{ className?: string }>;
  badge?: number;
};

/** Telas do sistema, em grupos. Usado pelo menu lateral e pela barra de baixo. */
export const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  { label: "Principal", items: [
    { title: "Dashboard", short: "Início", to: "/", icon: LayoutDashboard },
    { title: "Projetos", to: "/projetos", icon: FolderKanban, badge: 12 },
    { title: "Meu Trabalho", short: "Tarefas", to: "/meu-trabalho", icon: ListChecks, badge: 39 },
    { title: "Requerimentos", to: "/requerimentos", icon: Inbox },
    { title: "Assistente IA", to: "/assistente", icon: KosmusMonoIcon },
  ]},
  { label: "Suprimentos", items: [
    { title: "Compras & Estoque", to: "/compras", icon: ShoppingCart },
    { title: "Fornecedores", to: "/fornecedores", icon: Truck },
    { title: "Almoxarifado", to: "/almoxarifado", icon: Boxes },
  ]},
  { label: "Gestão", items: [
    { title: "RH", to: "/rh", icon: Users },
    { title: "Ponto", to: "/ponto", icon: Clock },
    { title: "Calendário", to: "/calendario", icon: Calendar },
    { title: "Curadoria", to: "/curadoria", icon: BookOpen },
  ]},
  { label: "Sistema", items: [
    { title: "Cargos", to: "/cargos", icon: Briefcase },
    { title: "Categorias", to: "/categorias", icon: Tag },
    { title: "Sobre", to: "/sobre", icon: Info },
  ]},
];

/** As 4 telas fixas na barra de baixo (todos os perfis podem abrir). O resto fica em "Mais". */
export const MOBILE_MAIN = ["/", "/projetos", "/meu-trabalho", "/ponto"];

/** Subpáginas (ex.: /projetos/Robô Zak v2) também marcam o item. */
export function isActivePath(pathname: string, to: string) {
  return to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);
}
