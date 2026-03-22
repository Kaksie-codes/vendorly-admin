// -----------------------------------------------------------------------------
// File: page.tsx
// Path: app/login/page.tsx
// Admin-only login — no sign-up link
// -----------------------------------------------------------------------------

'use client'

import React, { useState } from 'react'
import Link                from 'next/link'
import { useRouter }       from 'next/navigation'
import { apiClient }       from '@/lib/api/client'
import { useAuthStore }    from '@/store/authStore'

export default function AdminLoginPage() {
  const router  = useRouter()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) return
    setError('')

    try {
      setLoading(true)
      const res = await apiClient.post<{ user: { id: string; firstName: string; lastName: string; email: string; role: string }; token: string }>(
        '/auth/login',
        { email, password },
      )

      if (res.user.role !== 'admin') {
        setError('This account does not have admin access.')
        return
      }

      setAuth(res.user, res.token)
      router.replace('/admin/dashboard')
    } catch (err: any) {
      setError(err.message ?? 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left dark panel ─────────────────────────────────────────────────── */}
      <div className="hidden lg:flex w-[44%] xl:w-[40%] bg-[#0c0c0c] flex-col relative overflow-hidden shrink-0">
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '28px 28px' }}
        />
        {/* Red glow */}
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-[#ef4444] opacity-[0.06] rounded-full blur-3xl" />

        <div className="relative z-10 flex flex-col h-full p-12">
          {/* Logo */}
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl font-bold text-white">Vendorly</span>
            <span className="text-[0.45rem] tracking-[0.35em] uppercase text-[#ef4444] mt-0.5 font-semibold">Admin Console</span>
          </div>

          {/* Copy */}
          <div className="flex-1 flex flex-col justify-center max-w-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#ef4444]/10 border border-[#ef4444]/20 flex items-center justify-center mb-8">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.75">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-white leading-snug mb-4">
              Restricted<br />access only.
            </h2>
            <p className="text-[#6b7280] text-sm leading-relaxed">
              This portal is for authorised Vendorly administrators. If you need access, contact your super admin.
            </p>
          </div>

          <p className="text-xs text-[#4b5563] pt-8 border-t border-white/[0.06]">
            © {new Date().getFullYear()} Vendorly — Admin Console
          </p>
        </div>
      </div>

      {/* ── Right form panel ────────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-[380px]">

          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-10">
            <span className="font-serif text-2xl font-bold text-[#111827]">Vendorly</span>
            <p className="text-[0.45rem] tracking-[0.3em] uppercase text-[#ef4444] mt-0.5 font-semibold">Admin Console</p>
          </div>

          <h1 className="text-2xl font-bold text-[#111827] mb-1">Admin sign in</h1>
          <p className="text-[#6b7280] text-sm mb-8">Enter your admin credentials to continue.</p>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">

            {/* API error */}
            {error && (
              <div className="flex items-start gap-2.5 px-3.5 py-3 bg-[#fef2f2] border border-[#fecaca] rounded-xl text-sm text-[#dc2626]">
                <svg className="shrink-0 mt-0.5" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                {error}
              </div>
            )}

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                placeholder="admin@vendorly.com"
                autoComplete="email"
                autoFocus
                className="w-full px-4 py-3 text-sm border border-[#e5e7eb] rounded-xl outline-none transition bg-white placeholder:text-[#9ca3af] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/15"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6b7280]">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError('') }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-3 pr-11 text-sm border border-[#e5e7eb] rounded-xl outline-none transition bg-white placeholder:text-[#9ca3af] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#6b7280]"
                >
                  {showPwd
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !email.trim() || !password}
              className="w-full py-3 bg-[#111827] text-white font-semibold text-sm rounded-xl hover:bg-[#1f2937] disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.99] flex items-center justify-center gap-2 mt-1"
            >
              {loading && (
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12a9 9 0 00-9-9" strokeLinecap="round"/>
                </svg>
              )}
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-xs text-[#9ca3af] mt-8">
            Not an admin?{' '}
            <Link href="http://localhost:3000/login" className="text-[#6b7280] hover:text-[#111827] underline underline-offset-2 transition-colors">
              Go to storefront
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
