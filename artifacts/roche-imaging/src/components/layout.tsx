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
  Map as MapIcon,
  Radio,
  BookOpen,
  Activity,
  Crosshair,
  Cpu,
  BadgeCheck,
  LayoutGrid,
  ScanLine,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { section: "Platform", items: [
    { name: "Command Center", href: "/", icon: LayoutDashboard },
    { name: "Dashboards", href: "/dashboards", icon: LayoutGrid },
    { name: "Control Tower", href: "/control-tower", icon: Crosshair },
  ]},
  { section: "Data Acquisition", items: [
    { name: "Study Onboarding", href: "/onboarding", icon: Files },
    { name: "Ingestion Hub", href: "/ingestion", icon: UploadCloud },
    { name: "Streaming Monitor", href: "/streaming", icon: Radio },
  ]},
  { section: "Data Quality & FAIR", items: [
    { name: "AI Quality Checks", href: "/quality-checks", icon: BadgeCheck },
    { name: "FAIR Standardization", href: "/fair", icon: Scale },
  ]},
  { section: "Data Access", items: [
    { name: "Imaging Lakehouse", href: "/lakehouse", icon: Database },
    { name: "Image Viewer", href: "/viewer", icon: ScanLine },
    { name: "Data Catalog", href: "/catalog", icon: BookOpen },
  ]},
  { section: "AI & Automation", items: [
    { name: "AI Factory", href: "/ai-factory", icon: BrainCircuit },
    { name: "Agentic Workflows", href: "/agentic", icon: Cpu },
    { name: "Research Assistant", href: "/assistant", icon: MessageSquare },
  ]},
  { section: "Operations", items: [
    { name: "Observability", href: "/observability", icon: Activity },
    { name: "Governance & Audit", href: "/governance", icon: ShieldCheck },
  ]},
  { section: "Strategic", items: [
    { name: "Architecture", href: "/architecture", icon: Network },
    { name: "Business Value", href: "/business-value", icon: TrendingUp },
    { name: "Roadmap", href: "/roadmap", icon: MapIcon },
  ]},
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="flex h-full w-60 flex-col border-r bg-card shadow-sm z-10 relative">
      <div className="flex h-14 shrink-0 items-center px-4 border-b">
        <div className="flex items-center gap-2 font-bold text-base text-primary tracking-tight">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-primary-foreground">
            <Network className="w-3.5 h-3.5" />
          </div>
          Roche Imaging
        </div>
      </div>
      <div className="flex-1 overflow-y-auto py-3 flex flex-col px-2">
        {navigation.map((group) => (
          <div key={group.section} className="mb-3">
            <p className="px-3 py-1 text-xs font-semibold uppercase tracking-widest text-slate-400">{group.section}</p>
            {group.items.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <div
                    className={cn(
                      "group flex items-center px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors",
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "mr-2.5 h-4 w-4 flex-shrink-0",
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
        ))}
      </div>
      <div className="p-3 border-t text-xs text-muted-foreground">
        <p>Enterprise Prototype v0.2.0</p>
        <p className="mt-0.5">CONFIDENTIAL</p>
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
          <footer className="mt-auto py-5 px-8 text-center text-xs text-muted-foreground border-t bg-card/50">
            <p>Illustrative prototype for solution demonstration only. Not for diagnosis, treatment, or clinical decision-making.</p>
          </footer>
        </main>
      </div>
    </div>
  );
}
