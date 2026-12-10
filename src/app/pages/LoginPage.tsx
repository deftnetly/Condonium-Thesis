import { BrandMark } from '../components/BrandMark';
import { ThemeToggle } from '../components/ThemeToggle';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, ArrowRight, Mail, LockKeyhole, MapPin, ChartNoAxesCombined } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const { login, sendPasswordReset, configError } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || resetLoading || configError) return;
    setError('');
    setNotice('');
    setLoading(true);

    const result = await login(email.trim(), password);

    if (result.success) {
      navigate({ pathname: '/dashboard', search: state?.dashboardSearch, hash: state?.dashboardHash }, { replace: true });
    } else {
      setError(result.error ?? 'Invalid email or password');
    }

    setLoading(false);
  };

  const handlePasswordReset = async () => {
    setError('');
    setNotice('');
    setResetLoading(true);

    const result = await sendPasswordReset(email);

    if (result.success) {
      setNotice('Password reset email sent. Check your inbox for the reset link.');
    } else {
      setError(result.error ?? 'Unable to send password reset email.');
    }

    setResetLoading(false);
  };

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-2">
        <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-sidebar p-10 text-sidebar-foreground lg:flex xl:p-14">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-24 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="relative z-10 flex items-center gap-3">
            <BrandMark className="h-12 w-12" />
            <div><p className="text-sm font-semibold tracking-wide">NCR Condominium Monitor</p><p className="mt-1 text-xs text-slate-400">Population &amp; occupancy insights</p></div>
          </div>
          <div className="relative z-10 max-w-lg py-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3 py-1.5 text-xs font-medium text-blue-200"><span className="h-1.5 w-1.5 rounded-full bg-teal-300" />Metro Manila, in perspective</span>
            <h1 className="mt-7 text-4xl font-semibold leading-[1.15] tracking-tight xl:text-5xl">A clearer view of<br /><span className="text-blue-300">urban living.</span></h1>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-slate-400">Explore condominium records, understand occupancy, and follow population trends across NCR cities.</p>
            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-xs text-slate-300">
              <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-teal-300" />City-level records</span>
              <span className="flex items-center gap-2"><ChartNoAxesCombined className="h-4 w-4 text-blue-300" />Insights by data year</span>
            </div>
          </div>
          <div className="relative">
            <div aria-hidden="true" className="pointer-events-none flex h-32 items-end gap-2 overflow-hidden border-b border-slate-600/50">
              {[40, 68, 50, 95, 120, 80, 56, 105, 75, 125, 64, 90].map((height, index) => <div key={index} className="min-w-6 flex-1 rounded-t-sm border border-b-0 border-slate-600/30 bg-gradient-to-t from-slate-800/30 to-slate-700/30" style={{ height }}><div className="mx-auto mt-4 h-1 w-1 rounded-full bg-blue-300/30" /></div>)}
            </div>
            <p className="mt-5 text-[11px] tracking-wide text-slate-500">NCR CONDOMINIUM POPULATION MONITORING SYSTEM</p>
          </div>
        </section>

        <div className="relative flex min-h-screen flex-col items-center justify-center px-5 pb-10 pt-20 sm:px-10">
          <ThemeToggle className="absolute right-5 top-5 sm:right-8" />
          <div className="mb-8 flex items-center gap-3 lg:hidden"><BrandMark className="h-10 w-10" /><p className="text-sm font-semibold text-foreground">NCR Condominium Monitor</p></div>
          <Card className="w-full max-w-[440px] gap-0 rounded-2xl border border-border bg-card py-0 shadow-xl shadow-slate-200/50 dark:shadow-black/20">
            <CardHeader className="space-y-3 px-7 pb-7 pt-8 sm:px-9 sm:pt-9">
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl border border-info-border bg-info-soft text-info-ink"><LockKeyhole className="h-5 w-5" strokeWidth={1.7} /></div>
              <CardTitle className="text-3xl font-semibold tracking-tight text-foreground">Welcome back</CardTitle>
              <CardDescription className="text-sm leading-relaxed text-muted-foreground">Sign in to explore your condominium data and insights.</CardDescription>
            </CardHeader>
            <CardContent className="px-7 pb-8 sm:px-9 sm:pb-9">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-medium text-foreground">Email address</Label>
                  <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-4 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className="h-12 rounded-lg border-border bg-card pl-10 text-sm shadow-sm focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2"><Label htmlFor="password" className="text-xs font-medium text-foreground">Password</Label>
                    <button type="button" className="text-xs font-medium text-info-ink hover:text-info-ink hover:underline disabled:opacity-50" onClick={handlePasswordReset} disabled={resetLoading || loading || !!configError}>{resetLoading ? 'Sending…' : 'Forgot password?'}</button>
                  </div>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute left-3.5 top-4 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      className="h-12 rounded-lg border-border bg-card pl-10 pr-12 text-sm shadow-sm focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground focus-visible:outline-blue-500"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div role="alert" className="text-sm text-danger-ink bg-danger-soft border border-danger-border rounded-lg p-3">
                    {error}
                  </div>
                )}

                {notice && (
                  <div role="status" className="text-sm text-success-ink bg-success-soft border border-success-border rounded-lg p-3">
                    {notice}
                  </div>
                )}

                {configError && (
                  <div className="text-sm text-warning-ink bg-warning-soft border border-warning-border rounded-md p-3">
                    {configError}
                  </div>
                )}

                <Button
                  type="submit"
                  className="h-12 w-full gap-2 rounded-lg bg-blue-600 text-sm font-medium text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
                  disabled={loading || resetLoading || !!configError}
                >
                  {loading ? 'Signing in…' : <>Sign in<ArrowRight className="h-4 w-4" /></>}
                </Button>

                <div className="border-t border-border pt-5 text-center text-xs leading-relaxed text-muted-foreground">
                  New to the platform?{' '}
                  <button
                    type="button"
                    className="font-semibold text-info-ink hover:text-info-ink hover:underline"
                    onClick={() => navigate('/signup')}
                  >
                    Create an account
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
          <p className="mt-6 text-center text-xs text-muted-foreground">NCR Condominium Monitor · Metro Manila</p>
        </div>
    </div>
  );
}
