import { Link, useRouterState } from "@tanstack/react-router";
import { Brain, Menu, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Home" },
  { to: "/#features", label: "Features" },
  { to: "/#how", label: "How it Works" },
  { to: "/#testimonials", label: "Testimonials" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <header className="fixed top-0 inset-x-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 mt-4">
        <div className="glass-strong rounded-2xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl gradient-primary grid place-items-center shadow-glow">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">MINDRIFT</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7">
            {links.map((l) => (
              <a
                key={l.to}
                href={l.to}
                className={cn(
                  "text-sm transition-colors",
                  pathname === l.to ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">Login</Link>
            <Link
              to="/signup"
              className="text-sm font-medium px-4 py-2 rounded-lg gradient-primary text-white shadow-glow hover:opacity-90 transition"
            >
              Get Started
            </Link>
          </div>

          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="md:hidden glass-strong rounded-2xl mt-2 p-4 flex flex-col gap-3 animate-fade-in">
            {links.map((l) => (
              <a key={l.to} href={l.to} className="text-sm text-muted-foreground" onClick={() => setOpen(false)}>
                {l.label}
              </a>
            ))}
            <Link to="/login" className="text-sm">Login</Link>
            <Link to="/signup" className="text-sm font-medium px-4 py-2 rounded-lg gradient-primary text-white text-center">
              Get Started
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
