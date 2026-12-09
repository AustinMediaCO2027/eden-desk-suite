import { useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import authBanner from "@/assets/z_boys_banner_wide.png.asset.json";
import { lovable } from "@/integrations/lovable/index";
import { normalizeLoginIdentifier } from "@/lib/auth-identifier";

const BUSINESSES = [
  { slug: "kzn-executive-protection", name: "KZN Executive Protection", logo: "https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fkzn-executive-protection.jpg" },
  { slug: "z-boyz-towing-recovery", name: "Z Boyz Towing & Recovery", logo: "https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fz-boyz-towing-recovery.png" },
  { slug: "w-zameko-logistics", name: "W Zameko Logistics", logo: "https://ezbgywgmcowmhwmyrldm.supabase.co/storage/v1/object/public/logos/companies%2Fw-zameko-logistics.png" },
];
export const PENDING_COMPANY_KEY = "eden_pending_company";

const Auth = () => {
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();
  const [business, setBusiness] = useState<string>(() => localStorage.getItem(PENDING_COMPANY_KEY) || BUSINESSES[0].slug);
  const chooseBusiness = (slug: string) => { setBusiness(slug); localStorage.setItem(PENDING_COMPANY_KEY, slug); };

  const handleGoogle = async () => {
    localStorage.setItem(PENDING_COMPANY_KEY, business);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin, extraParams: { prompt: "select_account" } });
    if (result.error) toast({ title: "Error", description: result.error.message || "Google sign-in failed", variant: "destructive" });
  };

  if (user) return <Navigate to="/select-company" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast({ title: "Check your email", description: "Password reset link sent." });
      } else {
        localStorage.setItem(PENDING_COMPANY_KEY, business);
        const { error } = await supabase.auth.signInWithPassword({ email: normalizeLoginIdentifier(email), password });
        if (error) throw error;
      }
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-white dark:bg-background">
      <div className="hidden lg:block lg:w-[55%] relative rounded-r-[2rem] overflow-hidden bg-foreground">
        <img src={authBanner.url} alt="Send quotes, invoices and letterheads — developed for Z Boyz, KZN Executive Protection and W Zameko Logistics" className="absolute inset-0 w-full h-full object-contain object-center" />
      </div>

      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-[380px] space-y-8">
          <div className="flex justify-center">
            <Link to="/" aria-label="Eden Desk sign in">
              <img
                alt="Eden Desk"
                className="h-14 Light:invert"
                src="/lovable-uploads/3206295e-c9e5-4ce4-88bf-4d1a6264de00.png"
              />
            </Link>
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {mode === "forgot" ? "Reset password" : "Private Business Sign In"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">Authorised owner access only</p>
          </div>

          {mode === "login" ? (
            <>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">Business</Label>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Business">
                {BUSINESSES.map((b) => (
                  <button key={b.slug} type="button" role="radio" aria-checked={business === b.slug} onClick={() => chooseBusiness(b.slug)}
                    className={`flex flex-col items-center gap-2 rounded-lg border-2 p-3 text-xs font-medium transition ${business === b.slug ? "border-[hsl(210,100%,50%)] bg-[hsl(210,100%,50%)]/5" : "border-border hover:border-muted-foreground/40"}`}>
                    <span className="flex h-10 w-full items-center justify-center rounded bg-white p-1"><img src={b.logo} alt="" className="max-h-full max-w-full object-contain" /></span>
                    <span className="text-center text-foreground">{b.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <Button type="button" variant="outline" onClick={handleGoogle} className="w-full h-12 rounded-lg text-sm font-medium gap-3">
              <svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>
              Continue with Google
            </Button>
            <div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-sm font-medium text-foreground">Email or username</Label>
                <Input
                  id="email"
                  type="text"
                  placeholder="Email or username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="username"
                  className="h-12 bg-[hsl(0,0%,96%)] dark:bg-muted/50 border-0 rounded-lg text-sm placeholder:text-muted-foreground/60"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-sm font-medium text-foreground">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    className="h-12 bg-[hsl(0,0%,96%)] dark:bg-muted/50 border-0 rounded-lg text-sm pr-10 placeholder:text-muted-foreground/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Switch id="remember" />
                  <Label htmlFor="remember" className="text-sm text-muted-foreground cursor-pointer">Remember me</Label>
                </div>
                <button
                  type="button"
                  onClick={() => setMode("forgot")}
                  className="text-sm text-[hsl(210,100%,50%)] hover:underline font-medium"
                >
                  Forgot password?
                </button>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold rounded-lg bg-[hsl(210,100%,50%)] hover:bg-[hsl(210,100%,45%)] text-white"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Sign in"}
              </Button>
            </form>
            </>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="reset-email" className="text-sm font-medium">Email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-12 bg-[hsl(0,0%,96%)] dark:bg-muted/50 border-0 rounded-lg text-sm"
                />
              </div>
              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold rounded-lg bg-[hsl(210,100%,50%)] hover:bg-[hsl(210,100%,45%)] text-white"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Send Reset Link"}
              </Button>
              <div className="text-center">
                <button type="button" onClick={() => setMode("login")} className="text-sm text-[hsl(210,100%,50%)] font-medium hover:underline">
                  Back to sign in
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
