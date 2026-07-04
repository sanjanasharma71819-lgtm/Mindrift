import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Brain, Mail, Lock, User, ArrowRight } from "lucide-react";
import { useState } from "react";
import { authApi } from "@/services/api";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create account · MINDRIFT" }] }),
  component: Signup,
});

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const data = await authApi.signup(name, email, password);
      localStorage.setItem("token", data.token);
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-bg grid lg:grid-cols-2">
      <div className="flex items-center justify-center p-6 sm:p-12 order-2 lg:order-1">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong rounded-3xl p-8 sm:p-10 w-full max-w-md shadow-elegant"
        >
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="h-9 w-9 rounded-xl gradient-primary grid place-items-center shadow-glow">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold">MINDRIFT</span>
          </Link>

          <h1 className="text-2xl font-bold">Create your space</h1>
          <p className="text-sm text-muted-foreground mt-1">90 seconds to your first reflection.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <Field icon={<User className="h-4 w-4" />} label="Full name" type="text" placeholder="Aarav Sharma" value={name} onChange={(e) => setName(e.target.value)} />
            <Field icon={<Mail className="h-4 w-4" />} label="Email" type="email" placeholder="you@mindrift.ai" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Field icon={<Lock className="h-4 w-4" />} label="Password" type="password" placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Field icon={<Lock className="h-4 w-4" />} label="Confirm password" type="password" placeholder="Re-enter password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />

            <label className="flex items-start gap-2 text-xs text-muted-foreground">
              <input type="checkbox" required className="accent-[var(--primary)] mt-0.5" />
              I agree to the Terms and Privacy Policy.
            </label>

            {error && <p className="text-red-400 text-xs">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-primary text-white py-3 rounded-xl font-medium shadow-glow flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "Creating account..." : "Create account"} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-8">
            Already with us?{" "}
            <Link to="/login" className="text-accent hover:underline">Sign in</Link>
          </p>
        </motion.div>
      </div>

      <div className="hidden lg:flex flex-col justify-between p-12 relative overflow-hidden order-1 lg:order-2">
        <div className="absolute top-10 right-10 h-80 w-80 rounded-full bg-accent/25 blur-3xl animate-blob" />
        <div className="absolute bottom-10 left-10 h-72 w-72 rounded-full bg-primary/30 blur-3xl animate-blob" />
        <div className="relative ml-auto text-right">
          <div className="text-xs uppercase tracking-widest text-accent">Why MINDRIFT</div>
          <h2 className="text-4xl font-bold leading-tight mt-3">A quieter, kinder<br />kind of intelligence.</h2>
        </div>
        <div className="relative space-y-4">
          {[
            { k: "94%", v: "users report lower stress in 2 weeks" },
            { k: "12 min", v: "average daily engagement" },
            { k: "256-bit", v: "end-to-end encryption" },
          ].map((s) => (
            <div key={s.k} className="glass rounded-2xl p-4 flex items-baseline gap-4">
              <div className="text-3xl font-bold text-gradient">{s.k}</div>
              <div className="text-sm text-muted-foreground">{s.v}</div>
            </div>
          ))}
        </div>
        <div />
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
