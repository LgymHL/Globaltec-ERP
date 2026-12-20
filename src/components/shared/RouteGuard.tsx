import { useEffect, useRef } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { toast } from "sonner";
import { useUser } from "@/context/UserContext";
import { canAccess } from "@/lib/permissions";

/**
 * Redirects to "/" if the current user's profile cannot access the current route.
 * Sits at the AppShell level so it runs on every navigation.
 */
export function RouteGuard() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { current } = useUser();
  const navigate = useNavigate();
  const lastDenied = useRef<string | null>(null);

  useEffect(() => {
    if (!canAccess(pathname, current.profile)) {
      if (lastDenied.current !== pathname) {
        lastDenied.current = pathname;
        toast.error("Você não tem permissão para acessar esta área.");
      }
      navigate({ to: "/" });
    } else {
      lastDenied.current = null;
    }
  }, [pathname, current.profile, navigate]);

  return null;
}