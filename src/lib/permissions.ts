export type Profile = "Administrador" | "Gestor" | "Funcionario";

export const PROFILES: Profile[] = ["Administrador", "Gestor", "Funcionario"];

export const PROFILE_LABEL: Record<Profile, string> = {
  Administrador: "Administrador",
  Gestor: "Gestor de Projeto",
  Funcionario: "Funcionário",
};

/**
 * Top-level route → list of profiles allowed to access it.
 * "/" (dashboard) is shown to everyone but its content varies by profile.
 */
export const ROUTE_PERMISSIONS: Record<string, Profile[]> = {
  "/": ["Administrador", "Gestor", "Funcionario"],
  "/projetos": ["Administrador", "Gestor", "Funcionario"],
  "/meu-trabalho": ["Administrador", "Gestor", "Funcionario"],
  "/requerimentos": ["Administrador", "Gestor"],
  "/assistente": ["Administrador", "Gestor", "Funcionario"],
  "/compras": ["Administrador", "Gestor"],
  "/fornecedores": ["Administrador"],
  "/almoxarifado": ["Administrador"],
  "/rh": ["Administrador"],
  "/ponto": ["Administrador", "Gestor", "Funcionario"],
  "/calendario": ["Administrador", "Gestor", "Funcionario"],
  "/curadoria": ["Administrador", "Gestor"],
  "/cargos": ["Administrador"],
  "/categorias": ["Administrador"],
  "/sobre": ["Administrador", "Gestor", "Funcionario"],
};

function matchKey(path: string): string {
  const keys = Object.keys(ROUTE_PERMISSIONS).sort((a, b) => b.length - a.length);
  return keys.find((k) => path === k || (k !== "/" && path.startsWith(k + "/"))) ?? "/";
}

export function canAccess(path: string, profile: Profile): boolean {
  const key = matchKey(path);
  return ROUTE_PERMISSIONS[key].includes(profile);
}

/** Profile-level capability checks used across screens. */
export const CAPS = {
  managesUsers: (p: Profile) => p === "Administrador",
  seesFinancials: (p: Profile) => p === "Administrador",
  seesAllProjects: (p: Profile) => p === "Administrador",
  managesProjects: (p: Profile) => p === "Administrador" || p === "Gestor",
  writesPurchases: (p: Profile) => p === "Administrador",
  seesTeamLoad: (p: Profile) => p === "Administrador" || p === "Gestor",
};