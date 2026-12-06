import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { CompanyProvider } from "@/hooks/useCompany";
import { ThemeProvider } from "@/hooks/useTheme";
import { CurrencyProvider } from "@/hooks/useCurrency";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import Auth from "./pages/Auth";
import CompanySelect from "./pages/CompanySelect";
import DashboardHome from "./pages/dashboard/DashboardHome";
import InvoicesPage from "./pages/dashboard/InvoicesPage";
import QuotesPage from "./pages/dashboard/QuotesPage";
import LetterheadPage from "./pages/dashboard/LetterheadPage";
import TasksPage from "./pages/dashboard/TasksPage";
import AIAgentPage from "./pages/dashboard/AIAgentPage";
import SettingsPage from "./pages/dashboard/SettingsPage";
import ClientsPage from "./pages/dashboard/ClientsPage";
import FilesPage from "./pages/dashboard/FilesPage";
import PurchaseOrdersPage from "./pages/dashboard/PurchaseOrdersPage";
import StatementsPage from "./pages/dashboard/StatementsPage";
import ReportsPage from "./pages/dashboard/ReportsPage";
import ReferralsPage from "./pages/dashboard/ReferralsPage";
import AdminAffiliatesPage from "./pages/dashboard/AdminAffiliatesPage";
import NotFound from "./pages/NotFound";
import SharedFilePage from "./pages/SharedFilePage";
import ResetPassword from "./pages/ResetPassword";
import TermsPage from "./pages/TermsPage";
import InvestorPage from "./pages/InvestorPage";
import InstallPage from "./pages/InstallPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <CurrencyProvider>
        <AuthProvider>
          <CompanyProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Auth />} />
                  <Route path="/auth" element={<Navigate to="/" replace />} />
                  <Route path="/select-company" element={<CompanySelect />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/investors" element={<InvestorPage />} />
                  <Route path="/install" element={<InstallPage />} />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<DashboardHome />} />
                    <Route path="invoices" element={<InvoicesPage />} />
                    <Route path="quotes" element={<QuotesPage />} />
                    <Route path="purchase-orders" element={<PurchaseOrdersPage />} />
                    <Route path="statements" element={<StatementsPage />} />
                    <Route path="reports" element={<ReportsPage />} />
                    <Route path="letterhead" element={<LetterheadPage />} />
                    <Route path="clients" element={<ClientsPage />} />
                    <Route path="files" element={<FilesPage />} />
                    <Route path="tasks" element={<TasksPage />} />
                    <Route path="referrals" element={<ReferralsPage />} />
                    <Route path="ai" element={<AIAgentPage />} />
                    <Route path="billing" element={<Navigate to="/dashboard" replace />} />
                    <Route path="settings" element={<SettingsPage />} />
                    <Route path="admin/affiliates" element={<AdminAffiliatesPage />} />
                  </Route>
                  <Route path="/shared/:token" element={<SharedFilePage />} />
                  <Route path="/share/:token" element={<SharedFilePage />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </BrowserRouter>
            </TooltipProvider>
          </CompanyProvider>
        </AuthProvider>
      </CurrencyProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
