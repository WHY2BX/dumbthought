'use client'

import { useState, useTransition } from 'react'
import { signInWithEmail, signUpWithEmail, signInWithGoogle } from '@/lib/actions/auth'
import { toast } from 'sonner'

export default function LoginPage() {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [loadingMode, setLoadingMode] = useState<'email' | 'google' | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSubmit(formData: FormData) {
    setLoadingMode('email')
    startTransition(async () => {
      const action = mode === 'signin' ? signInWithEmail : signUpWithEmail
      const result = await action(formData)
      
      setLoadingMode(null)

      if (result && 'error' in result && result.error) {
        toast.error(result.error)
      }

      if (result && 'success' in result && result.success) {
        toast.success(result.success)
      }
    })
  }

  function handleGoogleSignIn() {
    setLoadingMode('google')
    startTransition(async () => {
      const result = await signInWithGoogle()
      
      setLoadingMode(null)

      if (result && 'error' in result && result.error) {
        toast.error(result.error)
      }
    })
  }

  const isFormDisabled = loadingMode !== null || isPending

  return (
    <div className="min-h-[calc(100svh-56px)] flex items-center justify-center px-6 py-12">
      {/* Ambient glow background */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full bg-white/[0.03] blur-[120px]" />
      </div>

      <div className="w-full max-w-sm animate-scale-in">
        {/* Logo mark */}
        <div className="flex justify-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-ink flex items-center justify-center shadow-glow">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-canvas">
              <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <line x1="10" y1="9" x2="8" y2="9" />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-[28px] font-semibold text-center tracking-tight text-ink mb-1">
          {mode === 'signin' ? 'Welcome back' : 'Create account'}
        </h1>
        <p className="text-muted text-center text-[14px] mb-8">
          {mode === 'signin'
            ? 'Sign in to continue to DumbThought'
            : 'Start capturing your thoughts'}
        </p>

        {/* Form */}
        <form action={handleSubmit} className="space-y-3">
          <input
            id="login-email"
            name="email"
            type="email"
            placeholder="Email address"
            required
            disabled={isFormDisabled}
            className="w-full px-4 py-3.5 rounded-card bg-surface-2 border border-line text-ink placeholder:text-muted outline-none focus:ring-1 focus:ring-ink text-[16px] sm:text-[14px] transition-all duration-200 touch-manipulation disabled:opacity-50"
          />
          <input
            id="login-password"
            name="password"
            type="password"
            placeholder="Password"
            required
            minLength={6}
            disabled={isFormDisabled}
            className="w-full px-4 py-3.5 rounded-card bg-surface-2 border border-line text-ink placeholder:text-muted outline-none focus:ring-1 focus:ring-ink text-[16px] sm:text-[14px] transition-all duration-200 touch-manipulation disabled:opacity-50"
          />
          <button
            id="login-submit"
            type="submit"
            disabled={isFormDisabled}
            className="w-full py-3.5 rounded-card bg-ink text-canvas font-semibold text-[14px] sm:text-[15px] disabled:opacity-70 hover:bg-ink/90 active:scale-[0.98] transition-all duration-150 shadow-card flex items-center justify-center gap-2 touch-manipulation"
          >
            {loadingMode === 'email' && (
              <svg className="animate-spin h-4 w-4 text-canvas" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            )}
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="h-px flex-1 bg-line" />
          <span className="text-[11px] text-muted uppercase tracking-wider">or</span>
          <div className="h-px flex-1 bg-line" />
        </div>

        {/* Google sign-in */}
        <button
          id="google-signin"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isFormDisabled}
          className="w-full py-3.5 rounded-card border border-line bg-surface text-ink font-medium text-[14px] sm:text-[15px] flex items-center justify-center gap-2.5 hover:bg-surface-2 active:scale-[0.98] disabled:opacity-70 disabled:hover:bg-surface transition-all duration-150 touch-manipulation"
        >
          {loadingMode === 'google' ? (
            <svg className="animate-spin h-4 w-4 text-ink" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden>
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
          )}
          Continue with Google
        </button>

        {/* Toggle mode */}
        <button
          id="toggle-auth-mode"
          type="button"
          disabled={isFormDisabled}
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
          className="w-full text-center text-[13px] text-muted mt-6 hover:text-ink transition-colors duration-150 disabled:opacity-50 touch-manipulation"
        >
          {mode === 'signin' ? "Don't have an account? " : 'Already have an account? '}
          <span className="text-ink font-semibold">
            {mode === 'signin' ? 'Sign up' : 'Sign in'}
          </span>
        </button>
      </div>
    </div>
  )
}
