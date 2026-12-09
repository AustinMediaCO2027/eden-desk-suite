import { useState } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useCompany } from "@/hooks/useCompany";
import {
  LayoutDashboard,
  FileSpreadsheet,
  FileText,
  Mail,
  CalendarDays,
  Bot,
  Settings,
  LogOut,
  Menu,
  X,
  Users,
  FolderOpen,
  ClipboardList,
  Receipt,
  BarChart3,
  ArrowLeftRight,
  Building2,
} from "lucide-react";
import kznLogo from "@/assets/kzn_executive_protection_logo.png.asset.json";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import wZamekoLogo from "@/assets/w_zameko_logistics_logo.png.asset.json";
import zBoyzLogo from "@/assets/z_boyz_logo.png.asset.json";
import aiAgentIcon from "@/assets/ai-agent-icon.png.asset.json";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/dashboard/invoices", icon: FileSpreadsheet, label: "Invoices" },
  { to: "/dashboard/quotes", icon: FileText, label: "Quotes" },
  { to: "/dashboard/purchase-orders", icon: ClipboardList, label: "Purchase Orders" },
  { to: "/dashboard/statements", icon: Receipt, label: "Client Statements" },
  { to: "/dashboard/reports", icon: BarChart3, label: "Accounting Reports" },
  { to: "/dashboard/letterhead", icon: Mail, label: "Letterheads" },
  { to: "/dashboard/clients", icon: Users, label: "Clients" },
  { to: "/dashboard/files", icon: FolderOpen, label: "Files" },
  { to: "/dashboard/tasks", icon: CalendarDays, label: "Tasks" },
  { to: "/dashboard/ai", icon: Bot, iconSrc: aiAgentIcon.url, label: "AI Agent" },
  { to: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export const DashboardLayout = () => {
  const { signOut } = useAuth();
  const { selectedCompany, clearSelectedCompany } = useCompany();

  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const switchCompany = () => {
    clearSelectedCompany();
    setSidebarOpen(false);
    navigate("/select-company");
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col w-[240px] shrink-0 transform transition-transform duration-300 lg:translate-x-0 bg-sidebar border-r border-sidebar-border ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2.5 px-5 pt-5 pb-4">
          {selectedCompany?.slug === "w-zameko-logistics" ? (
            <img src={wZamekoLogo.url} alt="W Zameko Logistics" className="h-12 w-auto max-w-[160px] object-contain object-left" />
          ) : selectedCompany?.slug === "z-boyz-towing-recovery" ? (
            <img src={zBoyzLogo.url} alt="Z Boyz Towing & Recovery" className="h-12 w-[150px] object-cover object-center" />
          ) : (
            <img src={kznLogo.url} alt="KZN Executive Protection" className="h-12 w-auto max-w-[150px] object-contain object-left" />
          )}
          <div className="ml-auto flex items-center gap-1">
            <NotificationBell />
            <button className="lg:hidden text-sidebar-foreground/60" onClick={() => setSidebarOpen(false)} aria-label="Close navigation">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="mx-3 mb-3">
          <button
            type="button"
            onClick={switchCompany}
            className="w-full rounded-lg border border-sidebar-border bg-sidebar-accent/40 p-3 text-left hover:bg-sidebar-accent/70 transition-colors"
            aria-label="Switch company"
          >
            <span className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-wide text-sidebar-foreground/50">
              <Building2 className="h-3.5 w-3.5" /> Current company
            </span>
            <span className="mt-1 block text-sm font-semibold leading-tight text-sidebar-foreground">{selectedCompany?.company_name}</span>
            <span className="mt-2 flex items-center gap-1.5 text-xs text-sidebar-foreground/60">
              <ArrowLeftRight className="h-3.5 w-3.5" /> Switch company
            </span>
          </button>
        </div>

        <nav className="flex-1 px-3 pt-2 overflow-y-auto space-y-1">
          {navItems.map(({ to, icon: Icon, label, iconSrc }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 text-left ${
                  isActive
                    ? "bg-sidebar-primary/10 text-sidebar-primary border-l-[3px] border-sidebar-primary -ml-[3px] pl-[calc(0.75rem+3px)]"
                    : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
                }`}
              >
                {iconSrc ? (
                  <img src={iconSrc} alt="" aria-hidden className="h-[18px] w-[18px] shrink-0 object-contain" />
                ) : (
                  <Icon className={`h-[18px] w-[18px] shrink-0 ${isActive ? "text-sidebar-primary" : ""}`} />
                )}
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="px-3 pb-4 space-y-3 mt-auto">
          <button
            onClick={signOut}
            className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm font-medium bg-sidebar-accent/60 text-sidebar-foreground/70 hover:bg-destructive/10 hover:text-destructive transition-all duration-150"
          >
            <LogOut className="h-[18px] w-[18px]" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="lg:hidden h-14 border-b border-border flex items-center px-4 gap-3">
          <button onClick={() => setSidebarOpen(true)} aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
          <button type="button" onClick={switchCompany} className="mx-auto flex min-w-0 items-center gap-2 text-sm font-semibold">
            {selectedCompany?.slug === "w-zameko-logistics" ? (
              <img src={wZamekoLogo.url} alt="W Zameko Logistics" className="h-8 w-auto max-w-[100px] shrink-0 object-contain" />
            ) : selectedCompany?.slug === "z-boyz-towing-recovery" ? (
              <img src={zBoyzLogo.url} alt="Z Boyz Towing & Recovery" className="h-8 w-[80px] shrink-0 object-cover object-center" />
            ) : (
              <img src={kznLogo.url} alt="KZN Executive Protection" className="h-8 w-auto shrink-0 object-contain" />
            )}
            <span className="truncate">{selectedCompany?.company_name}</span>
            <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
