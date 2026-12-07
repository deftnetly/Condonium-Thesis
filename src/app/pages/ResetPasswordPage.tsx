import { BrandMark } from '../components/BrandMark';
import { ThemeToggle } from '../components/ThemeToggle';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Eye, EyeOff } from 'lucide-react';
import { supabase, supabaseConfigError } from '../lib/supabase';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';

export function ResetPasswordPage({ invitation = false }: { invitation?: boolean }) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteToken] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('token_hash'));
  const [invitedUserId, setInvitedUserId] = useState<string | null>(null);
  const missingInvitation = invitation && !inviteToken;
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (loading || notice || missingInvitation) return;
    setError('');
    setNotice('');

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!supabase) {
      setError(supabaseConfigError ?? 'Supabase is not configured.');
      return;
    }

    setLoading(true);
    try {
      if (invitation && inviteToken) {
        if (!invitedUserId) {
          const { data, error: inviteError } = await supabase.auth.verifyOtp({
            token_hash: inviteToken,
            type: 'invite',
          });
          if (inviteError || !data.session) {
            setError('This invitation is invalid or expired. Ask the administrator for a new link.');
            return;
          }
          setInvitedUserId(data.session.user.id);
          window.history.replaceState(window.history.state, '', window.location.pathname);
        } else {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user.id !== invitedUserId) {
            setError('Your invitation session ended. Use Forgot password on the sign-in page to set your password.');
            return;
          }
        }
      }

      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        return;
      }

      await supabase.auth.signOut();
      setNotice(invitation ? 'Invitation accepted. You can now sign in.' : 'Password updated. You can now sign in with your new password.');
    } catch {
      setError('Unable to set your password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-8 pt-20">
      <ThemeToggle className="absolute right-5 top-5 sm:right-8" />
      <Card className="w-full max-w-md shadow-xl border-0">
        <CardHeader className="space-y-3 text-center">
          <BrandMark className="mx-auto mb-2 h-16 w-16" />
          <CardTitle className="text-2xl text-foreground">{invitation ? 'Accept Invitation' : 'Reset Password'}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">New Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter a new password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  autoComplete="new-password"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                autoComplete="new-password"
              />
            </div>

            {(error || missingInvitation) && (
              <div role="alert" className="text-sm text-danger-ink bg-danger-soft border border-danger-border rounded-md p-3">
                {error || 'Open the link in your invitation email. If you already accepted it, use Forgot password on the sign-in page.'}
              </div>
            )}

            {notice && (
              <div className="text-sm text-success-ink bg-success-soft border border-success-border rounded-md p-3">
                {notice}
              </div>
            )}

            <Button
              type="submit"
              className="w-full"
              disabled={loading || !!notice || missingInvitation}
            >
              {loading ? 'Updating password…' : invitation ? 'Set Password' : 'Update Password'}
            </Button>

            <Button
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => navigate('/login')}
            >
              Back to Login
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
