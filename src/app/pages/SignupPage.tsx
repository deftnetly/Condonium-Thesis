import { BrandMark } from '../components/BrandMark';
import { ThemeToggle } from '../components/ThemeToggle';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';
import { profileNameMaxLength, useAuth } from '../context/AuthContext';
import { signupPasswordError, signupPasswordExceedsLimit, signupPasswordMaxBytes, signupPasswordMinLength } from '../lib/signupPassword';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const { signup, configError } = useAuth();
  const navigate = useNavigate();
  const passwordTooLong = signupPasswordExceedsLimit(password);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading || notice) return;
    setError('');
    setNotice('');

    const passwordError = signupPasswordError(password);
    if (passwordError) {
      if (!passwordTooLong) setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    const result = await signup(name, email, password);

    if (!result.success) {
      setError(result.error ?? 'Unable to create your account.');
      setLoading(false);
      return;
    }

    if (result.needsEmailConfirmation) {
      setNotice('Check your email to confirm your account.');
      setLoading(false);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-8 pt-20">
      <ThemeToggle className="absolute right-5 top-5 sm:right-8" />
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="space-y-3 text-center">
          <BrandMark className="mx-auto mb-2 h-16 w-16" />
          <CardTitle className="text-2xl text-foreground">Create account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={profileNameMaxLength}
                autoComplete="name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  onChange={(event) => { setPassword(event.target.value); setError(''); }}
                  required
                  autoComplete="new-password"
                  aria-describedby="signup-password-limit"
                  aria-invalid={passwordTooLong}
                  className="pr-10"
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p id="signup-password-limit" aria-live="polite" className={`text-xs ${passwordTooLong ? 'text-danger-ink' : 'text-muted-foreground'}`}>
                {passwordTooLong ? signupPasswordError(password) : `At least ${signupPasswordMinLength} characters. Maximum ${signupPasswordMaxBytes} bytes (up to ${signupPasswordMaxBytes} characters).`}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            {error && (
              <div className="text-sm text-danger-ink bg-danger-soft border border-danger-border rounded-md p-3">
                {error}
              </div>
            )}

            {notice && (
              <div className="text-sm text-success-ink bg-success-soft border border-success-border rounded-md p-3">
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
              className="w-full"
              disabled={loading || !!notice || !!configError}
            >
              {loading ? 'Creating account...' : 'Sign up'}
            </Button>

            <Button type="button" variant="ghost" className="w-full" onClick={() => navigate('/login')}>
              Back to Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
