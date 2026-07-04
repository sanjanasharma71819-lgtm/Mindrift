import { motion } from "framer-motion";

export function LoadingSpinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <motion.div
        className="h-10 w-10 rounded-full border-2 border-white/10 border-t-accent"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
    </div>
  );
}
