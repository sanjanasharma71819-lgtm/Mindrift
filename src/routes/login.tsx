import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { Brain, Mail, Lock, ArrowRight, Github } from "lucide-react";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in · MINDRIFT" }] }),
  component: Login,
});

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://10.11.17.200:5000/api";

      const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        throw new Error("Invalid credentials");
      }

      const data = await res.json();
      localStorage.setItem("token", data.token);
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-bg grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-primary/30 blur-3xl animate-blob" />
        <div className="absolute bottom-10 right-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl animate-blob" />
        <Link to="/" className="flex items-center gap-2 relative">
          <div className="h-10 w-10 rounded-xl gradient-primary grid place-items-center shadow-glow">
            <Brain className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl">MINDRIFT</span>
        </Link>
        <div className="relative">
          <h2 className="text-4xl font-bold leading-tight">"It feels like journaling, only the page actually understands you."</h2>
          <p className="text-muted-foreground mt-5">— Lena R., Product Designer</p>
        </div>
        <div className="text-xs text-muted-foreground relative">© 2026 MINDRIFT</div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-elegant"
        >
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl gradient-primary grid place-items-center shadow-glow">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold">MINDRIFT</span>
          </Link>

          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="text-sm text-muted-foreground mt-1">Sign in to continue your reflection.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Field icon={<Mail className="h-4 w-4" />} label="Email" type="email" placeholder="you@mindrift.ai" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field icon={<Lock className="h-4 w-4" />} label="Password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />

            {error && <p className="text-red-400 text-xs">{error}</p>}

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-muted-foreground">
                <input type="checkbox" className="accent-[var(--primary)]" />
                Remember me
              </label>
              <a href="#" className="text-accent hover:underline">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-primary text-white py-3 rounded-xl font-medium shadow-glow flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          <button className="w-full glass py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-white/10">
            <Github className="h-4 w-4" /> Continue with GitHub
          </button>

          <p className="text-sm text-muted-foreground text-center mt-8">
            New here?{" "}
            <Link to="/signup" className="text-accent hover:underline">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function Field({
  icon, label, type, placeholder, value, onChange,
}: {
  icon: React.ReactNode;
  label: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <div>
      <label className="text-xs text-muted-foreground">{label}</label>
      <div className="mt-1.5 flex items-center gap-2 glass rounded-xl px-3 py-2.5 focus-within:ring-2 focus-within:ring-accent/40">
        <span className="text-muted-foreground">{icon}</span>
        <input
          type={type}
          required
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
        />
      </div>
    </div>
  );
}