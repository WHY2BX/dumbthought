import type { Metadata, Viewport } from 'next'
import { ThemeProvider } from '@/components/ThemeProvider'
import { NavBar } from '@/components/NavBar'
import { Toaster } from 'sonner'
import './globals.css'

export const metadata: Metadata = {
  title: 'Dumb Thought',
  description: 'A dumb-simple, markdown-supported note app.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#000000',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} forcedTheme="dark">
          <NavBar />
          <main className="max-w-2xl mx-auto px-4 pb-28 sm:pb-12 pt-4">
            {children}
          </main>
          <Toaster
            position="top-center"
            theme="dark"
            toastOptions={{
              style: {
                background: 'rgb(14 14 14)',
                border: '1px solid rgb(32 32 32)',
                color: 'rgb(245 245 245)',
                borderRadius: '12px',
                fontSize: '14px',
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  )
}
