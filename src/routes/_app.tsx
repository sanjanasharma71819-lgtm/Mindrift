import { Outlet, createFileRoute } from "@tanstack/react-router";
import { Sidebar } from "@/components/mindrift/Sidebar";
import AvatarPanel from "@/components/mindrift/AvatarPanel";
import { CompanionProvider, useCompanion } from "@/context/CompanionContext";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayoutInner() {
  const { speaking, emergency, emotion, lastMessage, highStressDetected } = useCompanion();

  return (
    <div className="min-h-screen flex bg-background overflow-hidden">
      {/* Left Panel (Sidebar) */}
      <Sidebar />
      
      {/* Center Panel (Active Router View) */}
      <main className="flex-1 min-w-0 overflow-y-auto relative h-screen">
        <Outlet />
      </main>

      {/* Right Panel (Persistent 3D Aura Companion) */}
      <div className="w-[28%] min-w-[300px] max-w-[360px] border-l border-white/5 p-6 hidden lg:flex flex-col relative glass-strong shadow-elegant z-10 h-screen sticky top-0">
        <AvatarPanel
          speaking={speaking}
          emergency={emergency}
          emotion={emotion}
          lastMessage={lastMessage}
          highStressDetected={highStressDetected}
        />
      </div>
    </div>
  );
}

function AppLayout() {
  return (
    <CompanionProvider>
      <AppLayoutInner />
    </CompanionProvider>
  );
}
