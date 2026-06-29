import * as React from "react";
import { Skeleton as BoneSkeleton, type SkeletonProps } from "boneyard-js/react";
import { useRouterState } from "@tanstack/react-router";

import "@/lib/boneyard";

export interface AutoSkeletonProps extends Omit<SkeletonProps, "loading" | "name"> {
  /** Stable name used by `npx boneyard-js build` to capture this region. */
  name: string;
  /** Force loading on/off. When omitted, AutoSkeleton infers loading itself. */
  loading?: boolean;
  /** Hold the skeleton visible for at least this many ms once shown. */
  minDurationMs?: number;
}

/**
 * AutoSkeleton — the project-wide skeleton wrapper.
 *
 * - SSR-safe: renders children on the server and only hydrates the bones layer on the client.
 * - Honors an explicit `loading` prop when provided, otherwise renders children.
 * - Enforces `minDurationMs` so brief flashes don't ship a jittery loader.
 */
export function AutoSkeleton({
  name,
  loading,
  minDurationMs = 220,
  children,
  ...rest
}: AutoSkeletonProps) {
  const [mounted, setMounted] = React.useState(false);
  const [holding, setHolding] = React.useState(false);
  const lastShownAt = React.useRef<number | null>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const want = !!loading;
  React.useEffect(() => {
    if (want) {
      lastShownAt.current = Date.now();
      setHolding(true);
      return;
    }
    if (lastShownAt.current == null) {
      setHolding(false);
      return;
    }
    const elapsed = Date.now() - lastShownAt.current;
    const remaining = Math.max(0, minDurationMs - elapsed);
    if (remaining === 0) {
      setHolding(false);
      lastShownAt.current = null;
      return;
    }
    const t = setTimeout(() => {
      setHolding(false);
      lastShownAt.current = null;
    }, remaining);
    return () => clearTimeout(t);
  }, [want, minDurationMs]);

  // Avoid SSR hydration mismatch — boneyard measures DOM on the client.
  if (!mounted) return <>{children}</>;

  return (
    <BoneSkeleton name={name} loading={holding || want} {...rest}>
      {children}
    </BoneSkeleton>
  );
}

/**
 * RouteSkeleton — wraps the router Outlet. Shows a skeleton for the
 * currently-loading route. Works for every existing and future route file
 * without per-route changes.
 */
export function RouteSkeleton({ children }: { children: React.ReactNode }) {
  const isLoading = useRouterState({
    select: (s) => s.status === "pending" || s.isLoading || s.isTransitioning,
  });
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const name = `route:${pathname === "/" ? "index" : pathname.replace(/^\//, "").replace(/\//g, ".")}`;

  return (
    <AutoSkeleton name={name} loading={isLoading} minDurationMs={180}>
      {children}
    </AutoSkeleton>
  );
}
