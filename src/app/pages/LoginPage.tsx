import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Building2 } from 'lucide-react';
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
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    const result = await login(email.trim(), password);

    if (result.success) {
      navigate('/dashboard');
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
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-0">
      <div className="flex w-full h-screen">
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#2563EB] to-[#1E40AF] p-12 flex-col justify-center items-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-20 left-20 w-64 h-64 bg-white rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          </div>

          <div className="relative z-10 max-w-md text-center">
            <div className="mb-8">
              <Building2 className="w-20 h-20 mx-auto mb-6" />
            </div>
            <h1 className="text-4xl font-bold mb-4"> Condominium </h1>
            <p className="text-xl text-blue-100"></p>

            
          </div>
        </div>

        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
          <Card className="w-full max-w-md shadow-xl border-0">
            <CardHeader className="space-y-3 text-center">
              <div className="mx-auto w-16 h-16 bg-[#2563EB] rounded-2xl flex items-center justify-center mb-2 shadow-lg shadow-blue-500/30">
                <Building2 className="w-9 h-9 text-white" />
              </div>
              <CardTitle className="text-2xl text-[#0F172A]">Welcome Back</CardTitle>
              
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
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
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      autoComplete="current-password"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0F172A] transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="text-sm text-[#EF4444] bg-red-50 border border-red-200 rounded-md p-3">
                    {error}
                  </div>
                )}

                {notice && (
                  <div className="text-sm text-[#15803D] bg-green-50 border border-green-200 rounded-md p-3">
                    {notice}
                  </div>
                )}

                {configError && (
                  <div className="text-sm text-[#B45309] bg-amber-50 border border-amber-200 rounded-md p-3">
                    {configError}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full bg-[#2563EB] hover:bg-[#1E40AF] transition-all duration-200"
                  disabled={loading || !!configError}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    className="text-sm text-[#2563EB] hover:text-[#1E40AF] hover:underline transition-colors"
                    onClick={handlePasswordReset}
                    disabled={resetLoading || !!configError}
                  >
                    {resetLoading ? 'Sending reset email...' : 'Forgot Password?'}
                  </button>
                </div>

                <div className="text-center text-sm text-[#64748B]">
                  No customer account yet?{' '}
                  <button
                    type="button"
                    className="text-[#2563EB] hover:text-[#1E40AF] hover:underline transition-colors"
                    onClick={() => navigate('/signup')}
                  >
                    Create one
                  </button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
