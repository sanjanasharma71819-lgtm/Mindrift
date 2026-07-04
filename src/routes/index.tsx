import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Brain, Sparkles, BarChart3, MessageSquare, Trophy, ShieldCheck, ArrowRight, Star } from "lucide-react";
import { Navbar } from "@/components/mindrift/Navbar";
import { testimonials } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MINDRIFT — AI Self-Awareness & Human Insight Engine" },
      { name: "description", content: "An AI that understands you before you speak. Track mood, decode stress, and grow with personalized human insight." },
      { property: "og:title", content: "MINDRIFT — AI Self-Awareness Engine" },
      { property: "og:description", content: "AI that understands you before you speak." },
    ],
  }),
  component: Landing,
});

const features = [
  { icon: Brain, title: "Predictive Empathy", desc: "MINDRIFT learns your patterns and surfaces feelings you haven't named yet." },
  { icon: MessageSquare, title: "Conversational Coach", desc: "A non-judgmental AI that reflects, reframes, and gently challenges your thinking." },
  { icon: BarChart3, title: "Insight Analytics", desc: "Mood, stress and productivity trends so you can see yourself clearly." },
  { icon: Trophy, title: "Growth Rewards", desc: "Earn XP, streaks and badges for showing up — even on the hard days." },
  { icon: Sparkles, title: "Daily Rituals", desc: "Two-minute check-ins that compound into real self-awareness." },
  { icon: ShieldCheck, title: "Private by Design", desc: "Your reflections are encrypted and never sold. Ever." },
];

const steps = [
  { n: "01", title: "Sign in & onboard", desc: "Answer a few questions so MINDRIFT can calibrate to you." },
  { n: "02", title: "Check in daily", desc: "A 90-second ritual captures mood, energy and context." },
  { n: "03", title: "Talk it out", desc: "Chat with an AI that remembers, reflects and guides." },
  { n: "04", title: "See yourself clearly", desc: "Personal analytics turn feelings into patterns you can act on." },
];

function Landing() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <Navbar />

      {/* HERO */}
      <section className="hero-bg pt-36 pb-24 px-4 sm:px-6 relative">
        <div className="absolute top-32 left-10 h-72 w-72 rounded-full bg-primary/30 blur-3xl animate-blob" />
        <div className="absolute top-48 right-10 h-80 w-80 rounded-full bg-accent/20 blur-3xl animate-blob" style={{ animationDelay: "3s" }} />

        <div className="max-w-6xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-muted-foreground"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            Now in private beta · Built for Hackathon 2026
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mt-6 leading-[1.05]"
          >
            AI That Understands You
            <br />
            <span className="text-gradient">Before You Speak</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto"
          >
            MINDRIFT is your private self-awareness engine — a calm, intelligent companion that learns
            your emotional patterns and helps you understand yourself a little more, every day.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3"
          >
            <Link
              to="/signup"
              className="gradient-primary text-white px-7 py-3.5 rounded-xl font-medium shadow-glow flex items-center gap-2 hover:opacity-90 transition"
            >
              Get Started Free <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/dashboard"
              className="glass px-7 py-3.5 rounded-xl font-medium hover:bg-white/10 transition"
            >
              See live demo
            </Link>
          </motion.div>

          {/* dashboard preview */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-20 glass-strong rounded-3xl p-3 shadow-elegant max-w-5xl mx-auto"
          >
            <div className="rounded-2xl bg-background/80 p-6 grid md:grid-cols-3 gap-4">
              {[
                { label: "Today's Mood", val: "Calm", color: "from-primary to-secondary" },
                { label: "Stress Score", val: "24 / Low", color: "from-accent to-primary" },
                { label: "Streak", val: "14 days", color: "from-secondary to-accent" },
              ].map((c) => (
                <div key={c.label} className="glass rounded-2xl p-4 text-left">
                  <div className="text-xs text-muted-foreground">{c.label}</div>
                  <div className={`text-2xl font-bold mt-2 bg-gradient-to-r ${c.color} bg-clip-text text-transparent`}>
                    {c.val}
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${c.color}`} style={{ width: "72%" }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center">
            <div className="text-xs uppercase tracking-widest text-accent">Features</div>
            <h2 className="text-3xl sm:text-5xl font-bold mt-3">Built to help you actually feel better.</h2>
            <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
              Six core capabilities engineered to turn invisible feelings into visible growth.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-14">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="glass rounded-2xl p-6 hover:bg-white/5 transition group"
              >
                <div className="h-11 w-11 rounded-xl gradient-primary grid place-items-center shadow-glow group-hover:scale-110 transition">
                  <f.icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold mt-5">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="py-24 px-4 sm:px-6 bg-card/30">
        <div className="max-w-6xl mx-auto">
          <div className="text-center">
            <div className="text-xs uppercase tracking-widest text-accent">How it works</div>
            <h2 className="text-3xl sm:text-5xl font-bold mt-3">Four steps to deeper self-awareness.</h2>
          </div>
          <div className="grid md:grid-cols-4 gap-5 mt-14">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-2xl p-6"
              >
                <div className="text-4xl font-bold text-gradient">{s.n}</div>
                <h3 className="font-semibold mt-4">{s.title}</h3>
                <p className="text-sm text-muted-foreground mt-2">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center">
            <div className="text-xs uppercase tracking-widest text-accent">Loved by early users</div>
            <h2 className="text-3xl sm:text-5xl font-bold mt-3">Real reflections, real growth.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5 mt-14">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="glass rounded-2xl p-6"
              >
                <div className="flex gap-0.5 text-accent">
                  {Array.from({ length: 5 }).map((_, k) => <Star key={k} className="h-4 w-4 fill-current" />)}
                </div>
                <p className="text-sm mt-4 leading-relaxed">"{t.text}"</p>
                <div className="flex items-center gap-3 mt-5 pt-5 border-t border-border">
                  <div className="h-10 w-10 rounded-full gradient-primary grid place-items-center text-sm font-bold text-white">{t.avatar}</div>
                  <div>
                    <div className="text-sm font-semibold">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto glass-strong rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden shadow-elegant">
          <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
          <h2 className="relative text-3xl sm:text-5xl font-bold">Meet the version of you that's been waiting.</h2>
          <p className="relative text-muted-foreground mt-4 max-w-xl mx-auto">
            Start your first reflection in less than 60 seconds. No card required.
          </p>
          <Link
            to="/signup"
            className="relative inline-flex mt-8 gradient-primary text-white px-7 py-3.5 rounded-xl font-medium shadow-glow items-center gap-2"
          >
            Start Free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="px-4 sm:px-6 py-10 border-t border-border">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg gradient-primary grid place-items-center">
              <Brain className="h-4 w-4 text-white" />
            </div>
            <span className="font-bold">MINDRIFT</span>
            <span className="text-xs text-muted-foreground ml-2">© 2026 · Hackathon Project</span>
          </div>
          <div className="flex gap-6 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
