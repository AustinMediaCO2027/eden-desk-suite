import { Navigate, useNavigate } from "react-router-dom";
import { Building2, Check, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useCompany, type Company } from "@/hooks/useCompany";
import edenLogo from "@/assets/eden_desk_logo.png";

const CompanySelect = () => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { companies, selectedCompany, loading, isOwner, error, selectCompany } = useCompany();
  const navigate = useNavigate();

  if (!authLoading && !user) return <Navigate to="/" replace />;

  const choose = (company: Company) => {
    selectCompany(company);
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex items-center justify-between">
          <img src={edenLogo} alt="Eden Desk" className="h-9 w-auto dark:invert" />
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </header>

        {loading ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
          </div>
        ) : !isOwner ? (
          <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
            <ShieldCheck className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
            <h1 className="text-xl font-bold">Private access</h1>
            <p className="mt-2 text-sm text-muted-foreground">This account is not authorised to access the private business dashboard.</p>
            <Button className="mt-6" variant="outline" onClick={signOut}>Return to sign in</Button>
          </div>
        ) : (
          <>
            <div className="mb-8 text-center">
              <p className="mb-2 text-sm font-medium text-muted-foreground">Private business workspace</p>
              <h1 className="text-3xl font-bold tracking-tight">Select a company</h1>
              <p className="mt-2 text-sm text-muted-foreground">Choose the business you want to manage. Its saved details and branding will be used automatically.</p>
              {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {companies.map((company) => {
                const active = selectedCompany?.id === company.id;
                return (
                  <button
                    key={company.id}
                    type="button"
                    onClick={() => choose(company)}
                    className={`group rounded-2xl border bg-card p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ${active ? "border-foreground" : "border-border"}`}
                  >
                    <div className="flex h-36 items-center justify-center rounded-xl bg-secondary/60 p-5">
                      {company.logo_url ? (
                        <img src={company.logo_url} alt={`${company.company_name} logo`} className="max-h-full max-w-full object-contain" />
                      ) : (
                        <Building2 className="h-12 w-12 text-muted-foreground" />
                      )}
                    </div>
                    <div className="mt-5 flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold">{company.company_name}</h2>
                        <p className="mt-1 text-sm text-muted-foreground">{company.company_address}</p>
                      </div>
                      {active && <Check className="h-5 w-5 shrink-0 text-foreground" aria-label="Currently selected" />}
                    </div>
                    <span className="mt-5 inline-flex text-sm font-medium text-foreground">Open dashboard →</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CompanySelect;
