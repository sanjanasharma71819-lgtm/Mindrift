import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import avatar from "@/assets/avatar.png";

export function ChatBubble({
  role,
  text,
  time,
  userInitials,
  detectedLanguage,
}: {
  role: "user" | "ai";
  text: string;
  time: string;
  userInitials?: string;
  detectedLanguage?: string;
}) {
  const isUser = role === "user";
  const initials = userInitials ?? "Me";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "flex gap-4 w-full p-5 rounded-3xl mb-4 transition-all border",
        isUser 
          ? "bg-gradient-to-br from-primary/20 to-secondary/20 border-primary/30 shadow-[0_0_15px_rgba(108,99,255,0.15)] ml-auto" 
          : "glass border-white/10 mr-auto"
      )}
    >
      {/* Avatar column */}
      <div className="shrink-0 mt-1">
        {isUser ? (
          <div className="h-8 w-8 rounded-lg gradient-primary grid place-items-center text-white text-xs font-bold shadow-glow">
            {initials.slice(0, 2).toUpperCase()}
          </div>
        ) : (
          <img
            src={avatar}
            alt="MINDRIFT"
            className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/10 shadow-glow"
          />
        )}
      </div>

      {/* Content column */}
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">{isUser ? "You" : "MINDRIFT Aura"}</span>
            {time && <span className="text-[10px] text-muted-foreground">{time}</span>}
          </div>
          
          {!isUser && detectedLanguage && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex items-center gap-1 text-[10px] bg-white/5 text-muted-foreground border border-white/10 px-2 py-0.5 rounded-full font-medium"
            >
              <span>🌐 Responding in {detectedLanguage}</span>
            </motion.div>
          )}
        </div>
        <div 
          dir="auto"
          className="text-sm leading-relaxed text-gray-200 whitespace-pre-wrap break-words font-sans selection:bg-accent/30"
        >
          {text}
        </div>
      </div>
    </motion.div>
  );
}

export function TypingBubble() {
  return (
    <div className="flex gap-4 w-full p-5 rounded-3xl glass border border-white/10 mr-auto mb-4 w-[fit-content] min-w-[200px]">
      <div className="shrink-0 mt-1 relative">
        <div className="absolute inset-0 bg-accent/20 rounded-lg blur-md animate-pulse-glow" />
        <img
          src={avatar}
          alt="MINDRIFT"
          className="h-8 w-8 rounded-lg object-cover ring-1 ring-white/10 shadow-glow relative z-10"
        />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-2">
          <span className="font-semibold text-sm">MINDRIFT Aura</span>
        </div>
        <div className="flex gap-1.5 items-center h-5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-accent"
              animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
