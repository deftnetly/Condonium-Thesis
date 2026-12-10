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
  const [verificationEmail, setVerificationEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState<'signup' | 'verify' | 'resend' | null>(null);
  const { signup, verifySignupCode, resendSignupCode, configError } = useAuth();
  const navigate = useNavigate();
  const passwordTooLong = signupPasswordExceedsLimit(password);
  const isVerifying = !!verificationEmail;

  const handleSignup = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pending || configError) return;
    setError('');

    const passwordError = signupPasswordError(password);
    if (passwordError) {
      if (!passwordTooLong) setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const signupEmail = email.trim();
    setPending('signup');
    const result = await signup(name, signupEmail, password);
    setPending(null);
    if (!result.success) {
      setError(result.error ?? 'Unable to create your account.');
      return;
    }
    if (!result.needsEmailConfirmation) {
      navigate('/dashboard', { replace: true });
      return;
    }

    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setVerificationEmail(signupEmail);
  };

  const handleVerify = async (event: React.FormEvent) => {
    event.preventDefault();
    if (pending || configError || !isVerifying) return;
    setError('');
    setNotice('');
    setPending('verify');

    const result = await verifySignupCode(verificationEmail, code);
    setPending(null);
    if (result.success) {
      navigate('/dashboard', { replace: true });
    } else {
      setError(result.error ?? 'Unable to verify your email.');
    }
  };

  const handleResend = async () => {
    if (pending || configError || !isVerifying) return;
    setError('');
    setNotice('');
    setPending('resend');

    const result = await resendSignupCode(verificationEmail);
    setPending(null);
    if (result.success) {
      setCode('');
      setNotice('Check your email for the new code.');
    } else {
      setError(result.error ?? 'Unable to resend the code.');
    }
  };

  const handleChangeEmail = () => {
    setVerificationEmail('');
    setCode('');
    setError('');
    setNotice('');
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-8 pt-20">
      <ThemeToggle className="absolute right-5 top-5 sm:right-8" />
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="space-y-3 text-center">
          <BrandMark className="mx-auto mb-2 h-16 w-16" />
          <CardTitle className="text-2xl text-foreground">{isVerifying ? 'Verify your email' : 'Create account'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={isVerifying ? handleVerify : handleSignup} className="space-y-4">
            <fieldset hidden={isVerifying} disabled={isVerifying || !!pending} className="space-y-4">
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
            </fieldset>

            {isVerifying && (
              <div className="space-y-2">
                <p id="signup-code-instructions" className="break-words text-sm text-muted-foreground">
                  Enter the verification code sent to <strong>{verificationEmail}</strong>.
                </p>
                <Label htmlFor="signup-code">Verification code</Label>
                <Input
                  id="signup-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  aria-describedby="signup-code-instructions"
                  pattern="[0-9]{6,10}"
                  maxLength={10}
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                  disabled={!!pending}
                  required
                  autoFocus
                />
              </div>
            )}

            {error && (
              <div role="alert" className="text-sm text-danger-ink bg-danger-soft border border-danger-border rounded-md p-3">
                {error}
              </div>
            )}

            {notice && (
              <div role="status" className="text-sm text-success-ink bg-success-soft border border-success-border rounded-md p-3">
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
              disabled={!!pending || !!configError}
            >
              {isVerifying
                ? (pending === 'verify' ? 'Verifying...' : 'Verify email')
                : (pending === 'signup' ? 'Sending code...' : 'Sign up')}
            </Button>

            {isVerifying && (
              <div className="flex flex-wrap justify-between gap-2">
                <Button type="button" variant="outline" onClick={handleChangeEmail} disabled={!!pending}>
                  Change email
                </Button>
                <Button type="button" variant="outline" onClick={handleResend} disabled={!!pending || !!configError}>
                  {pending === 'resend' ? 'Sending...' : 'Resend code'}
                </Button>
              </div>
            )}

            <Button type="button" variant="ghost" className="w-full" disabled={!!pending} onClick={() => navigate('/login')}>
              Back to Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
