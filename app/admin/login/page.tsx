'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Laptop, Eye, EyeOff, AlertCircle, ArrowRight, Info } from 'lucide-react';
import { useAuth } from '@/components/admin/AuthProvider';
import { Button } from '@/components/ui/button';

export default function AdminLoginPage() {
  const { signIn, isDemoMode } = useAuth();
  const router = useRouter();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { error: signInError } = await signIn(email, password);
      if (signInError) {
        setError(signInError.message);
      } else {
        router.push('/admin');
      }
    } catch {
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('admin@cimlet.com');
    setPassword('password');
    setError('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-off-white via-white to-off-white px-4 py-12 relative overflow-hidden">
      {/* Subtle background decoration */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        <div className="absolute top-[-200px] right-[-200px] w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-[-150px] left-[-150px] w-[500px] h-[500px] rounded-full bg-primary/3 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Card */}
        <div className="rounded-[var(--radius-card)] border border-light-border bg-white/90 backdrop-blur-xl shadow-[0_8px_40px_rgba(0,0,0,0.06)] p-8 sm:p-10">
          {/* Logo & Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 18 }}
              className="flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/15 mb-5"
            >
              <Laptop className="h-6 w-6 text-primary" />
            </motion.div>

            <h1 className="text-xl font-bold tracking-tight text-black-accent font-sans">
              Admin Access
            </h1>
            <p className="mt-1.5 text-sm text-gray-accent font-sans">
              Sign in to manage your inventory
            </p>
          </div>

          {/* Demo Mode Notice */}
          {isDemoMode && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mb-6 rounded-xl bg-primary/8 border border-primary/15 p-4"
            >
              <div className="flex items-start gap-3">
                <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-semibold text-black-accent font-sans">
                    Demo Mode Active
                  </p>
                  <p className="mt-1 text-[11px] text-gray-accent font-sans leading-relaxed">
                    Supabase is not configured. Use the demo credentials below to explore the admin panel.
                  </p>
                  <button
                    type="button"
                    onClick={fillDemoCredentials}
                    className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-bold text-primary hover:brightness-90 transition-all cursor-pointer font-sans"
                  >
                    <span>Fill demo credentials</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-100 p-3.5"
            >
              <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
              <p className="text-xs text-red-700 font-medium font-sans">{error}</p>
            </motion.div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            {/* Email Field */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="login-email"
                className="text-[11px] font-bold uppercase tracking-wider text-black-accent/70 font-sans"
              >
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@cimlet.com"
                required
                autoComplete="email"
                className="h-11 w-full rounded-[var(--radius-input)] border border-light-border bg-off-white px-4 text-sm text-black-accent font-sans placeholder:text-gray-accent/50 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-2">
              <label
                htmlFor="login-password"
                className="text-[11px] font-bold uppercase tracking-wider text-black-accent/70 font-sans"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="h-11 w-full rounded-[var(--radius-input)] border border-light-border bg-off-white px-4 pr-11 text-sm text-black-accent font-sans placeholder:text-gray-accent/50 transition-all focus:border-primary focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-accent/50 hover:text-gray-accent transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              variant="primary"
              className="w-full h-11 text-sm font-semibold mt-1 cursor-pointer font-sans"
              isLoading={isLoading}
              disabled={isLoading || !email || !password}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          {/* Footer hint */}
          {isDemoMode && (
            <div className="mt-6 text-center">
              <p className="text-[10px] text-gray-accent/60 font-sans">
                Demo credentials: <span className="font-mono font-medium text-gray-accent/80">admin@cimlet.com</span> / <span className="font-mono font-medium text-gray-accent/80">password</span>
              </p>
            </div>
          )}
        </div>

        {/* Back to catalog */}
        <div className="mt-6 text-center">
          <a
            href="/"
            className="text-xs text-gray-accent hover:text-primary transition-colors font-sans font-medium"
          >
            ← Back to public catalog
          </a>
        </div>
      </motion.div>
    </div>
  );
}
