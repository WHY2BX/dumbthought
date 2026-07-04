'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'
import { FileText, FolderOpen, LogOut } from 'lucide-react'
import { signOut } from '@/lib/actions/auth'
import { useCurrentUser } from '@/components/hooks/useCurrentUser'

const tabs = [
  { href: '/', label: 'Notes', icon: FileText },
  { href: '/categories', label: 'Categories', icon: FolderOpen },
]

export function NavBar() {
  const pathname = usePathname()
  const user = useCurrentUser()

  return (
    <>
      {/* ── Desktop top bar ─────────────────────────────────── */}
      <header className="hidden sm:flex items-center justify-between px-6 h-14 sticky top-0 z-40 border-b border-line glass">
        {/* Brand */}
        <span className="text-sm font-semibold tracking-tight text-ink">
          Dumb<span className="text-muted font-normal">Thought</span>
        </span>

        {user ? (
          <>
            {/* Nav tabs */}
            <nav className="absolute left-1/2 -translate-x-1/2 flex items-center gap-1 bg-surface-2 rounded-pill p-1">
              {tabs.map((tab) => {
                const active = pathname === tab.href
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className={clsx(
                      'px-4 py-1.5 rounded-pill text-sm font-medium transition-all duration-200',
                      active
                        ? 'bg-ink text-canvas shadow-card'
                        : 'text-muted hover:text-ink'
                    )}
                  >
                    {tab.label}
                  </Link>
                )
              })}
            </nav>
            <form action={signOut}>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-medium text-muted hover:text-ink hover:bg-surface-2 transition-all duration-200"
                aria-label="Logout"
              >
                <LogOut size={13} />
                Logout
              </button>
            </form>
          </>
        ) : (
          <Link
            href="/login"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-pill text-xs font-medium text-muted hover:text-ink hover:bg-surface-2 transition-all duration-200"
            aria-label="Login"
          >
            Login
          </Link>
        )}
      </header>

      {/* ── Mobile bottom tab bar ───────────────────────────── */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-40 pb-[env(safe-area-inset-bottom)]">
        {/* glass background */}
        <div className="glass border-t border-line h-[60px] flex items-stretch">
          {user ? (
            <>
              {tabs.map((tab) => {
                const active = pathname === tab.href
                const Icon = tab.icon
                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    className="flex-1 flex flex-col items-center justify-center gap-1 relative"
                  >
                    <div
                      className={clsx(
                        'w-9 h-9 flex items-center justify-center rounded-xl transition-all duration-200',
                        active ? 'bg-ink text-canvas' : 'text-muted'
                      )}
                    >
                      <Icon size={19} strokeWidth={active ? 2.4 : 1.8} />
                    </div>
                    <span
                      className={clsx(
                        'text-[10px] font-medium transition-colors duration-200',
                        active ? 'text-ink' : 'text-muted'
                      )}
                    >
                      {tab.label}
                    </span>
                  </Link>
                )
              })}
              <form action={signOut} className="flex-1 flex items-center justify-center">
                <button type="submit" className="flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink">
                  <LogOut size={13} />
                </button>
              </form>
            </>
          ) : (
            <Link href="/login" className="flex-1 flex items-center justify-center text-xs font-medium text-muted hover:text-ink">
              Login
            </Link>
          )}
        </div>
      </nav>
    </>
  )
}
