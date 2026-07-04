/**
 * ClientOnly.tsx
 * Renders children ONLY on the client (after first mount).
 * Prevents SSR crashes for Three.js / WebGL components.
 */
import { useEffect, useState, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

export default function ClientOnly({ children, fallback = null }: Props) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <>{fallback}</>;
  return <>{children}</>;
}
