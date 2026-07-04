import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AnalyticsCard({
  title,
  value,
  hint,
  icon,
  accent = "primary",
  delay = 0,
}: {
  title: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
  accent?: "primary" | "accent" | "secondary";
  delay?: number;
}) {
  const ring =
    accent === "accent"
      ? "from-accent/40 to-transparent"
      : accent === "secondary"
        ? "from-secondary/40 to-transparent"
        : "from-primary/40 to-transparent";

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="glass rounded-2xl p-5 relative overflow-hidden group"
    >
      <div className={cn("absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br blur-2xl opacity-50 group-hover:opacity-80 transition", ring)} />
      <div className="flex items-start justify-between relative">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{title}</div>
          <div className="text-3xl font-bold mt-2">{value}</div>
          {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
        </div>
        {icon && (
          <div className="h-10 w-10 rounded-xl glass grid place-items-center text-accent">{icon}</div>
        )}
      </div>
    </motion.div>
  );
}
