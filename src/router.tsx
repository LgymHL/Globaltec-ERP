import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    // Começa a baixar o código da tela quando o mouse passa sobre o link
    // (ou o dedo toca), então o clique abre a tela sem espera.
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });

  return router;
};
