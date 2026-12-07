import { Navigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useCompany } from "@/hooks/useCompany";

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { selectedCompany, loading, isOwner } = useCompany();
  const hasCurrentCompany = Boolean(user && selectedCompany?.user_id === user.id);

  // A background refresh must not unmount an active document form. Only show
  // the full-page loader when there is no company belonging to this account.
  if (authLoading || (loading && !hasCurrentCompany)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;

  if (!isOwner) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
          <h1 className="text-xl font-bold">Private access</h1>
          <p className="mt-2 text-sm text-muted-foreground">This account is not authorised to access company records.</p>
          <Button variant="outline" className="mt-6" onClick={signOut}>Return to sign in</Button>
        </div>
      </div>
    );
  }

  if (!selectedCompany || !hasCurrentCompany) return <Navigate to="/select-company" replace />;
  return <>{children}</>;
};
