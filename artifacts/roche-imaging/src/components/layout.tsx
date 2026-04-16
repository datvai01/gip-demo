import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Files, 
  UploadCloud, 
  Scale, 
  Database, 
  BrainCircuit, 
  MessageSquare, 
  ShieldCheck, 
  Network, 
  TrendingUp, 
  Map as MapIcon 
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Command Center", href: "/", icon: LayoutDashboard },
  { name: "Study Onboarding", href: "/onboarding", icon: Files },
  { name: "Ingestion Hub", href: "/ingestion", icon: UploadCloud },
  { name: "FAIR Standardization", href: "/fair", icon: Scale },
  { name: "Imaging Lakehouse", href: "/lakehouse", icon: Database },
  { name: "AI Factory", href: "/ai-factory", icon: BrainCircuit },
  { name: "Research Assistant", href: "/assistant", icon: MessageSquare },
  { name: "Governance & Audit", href: "/governance", icon: ShieldCheck },
  { name: "Architecture", href: "/architecture", icon: Network },
  { name: "Business Value", href: "/business-value", icon: TrendingUp },
  { name: "Roadmap", href: "/roadmap", icon: MapIcon },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-full w-64 flex-col border-r bg-card shadow-sm z-10 relative">
      <div className="flex h-16 shrink-0 items-center px-6 border-b">
        <div className="flex items-center gap-2 font-bold text-lg text-primary tracking-tight">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-primary-foreground">
            <Network className="w-4 h-4" />
          </div>
          Roche Imaging
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-1 px-3">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div
                className={cn(
                  "group flex items-center px-3 py-2 text-sm font-medium rounded-md cursor-pointer transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </div>
            </Link>
          );
        })}
      </div>
      <div className="p-4 border-t text-xs text-muted-foreground">
        <p>Enterprise Prototype v0.1.0</p>
        <p className="mt-1">CONFIDENTIAL</p>
      </div>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden font-sans">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <main className="flex-1 overflow-y-auto focus:outline-none">
          {children}
          <footer className="mt-auto py-6 px-8 text-center text-xs text-muted-foreground border-t bg-card/50">
            <p>Illustrative prototype for solution demonstration only. Not for diagnosis, treatment, or clinical decision-making.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}