import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";

export function BadgeCard({
  name,
  desc,
  icon,
  earned,
  delay = 0,
}: {
  name: string;
  desc: string;
  icon: string;
  earned: boolean;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay }}
      className={cn(
        "glass rounded-2xl p-5 text-center relative overflow-hidden",
        earned ? "" : "opacity-60",
      )}
    >
      {earned && (
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-accent/10 pointer-events-none" />
      )}
      <div
        className={cn(
          "relative h-16 w-16 mx-auto rounded-2xl grid place-items-center text-3xl mb-3",
          earned ? "gradient-primary shadow-glow" : "bg-white/5",
        )}
      >
        {earned ? icon : <Lock className="h-6 w-6 text-muted-foreground" />}
      </div>
      <div className="font-semibold text-sm relative">{name}</div>
      <div className="text-xs text-muted-foreground mt-1 relative">{desc}</div>
    </motion.div>
  );
}

export function RewardCard({
  title,
  value,
  total,
  delay = 0,
}: {
  title: string;
  value: number;
  total: number;
  delay?: number;
}) {
  const pct = Math.min(100, (value / total) * 100);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="glass rounded-2xl p-5"
    >
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{title}</span>
        <span className="font-semibold">
          {value}<span className="text-muted-foreground">/{total}</span>
        </span>
      </div>
      <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, delay: delay + 0.2 }}
          className="h-full gradient-accent"
        />
      </div>
    </motion.div>
  );
}
