'use client'

import React, { useState } from "react" // Consolidated imports
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ChakamLogo } from '@/components/chakam-logo'

export default function Page() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault() // Prevents the browser reload
    
    setIsLoading(true)
    setError(null)
    
    const supabase = createClient()

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) throw error

      // 1. Refresh server context so Middleware sees the new cookie
      router.refresh()
      // 2. Navigate
      router.push('/home')
      
      // Note: We do NOT set isLoading(false) here because we are navigating away.
      
    } catch (error: unknown) {
      console.error(error)
      setError(error instanceof Error ? error.message : 'An error occurred')
      setIsLoading(false)
    }
  }

  // ... rest of your JSX

  return (
    <div className="flex min-h-svh w-full">
      {/* Branded Panel - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,transparent_25%,rgba(255,0,0,.2)_25%,rgba(255,0,0,.2)_50%,transparent_50%,transparent_75%,rgba(255,0,0,.2)_75%,rgba(255,0,0,.2))] bg-[length:40px_40px]" />
        <div className="relative z-10 flex flex-col items-center justify-center gap-6 px-12 text-center">
          <div className="flex items-center gap-4 justify-center">
            <ChakamLogo className="h-24 w-24 text-white" />
          </div>
          <div>
            <h2 className="text-5xl font-bold text-white mb-2">Welcome to Chakam</h2>
            <p className="text-lg text-white/80">Connect. Share. Inspire.</p>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="flex w-full items-center justify-center bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 p-6 md:p-10 lg:w-1/2 xl:w-2/5">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <div className="mb-4 flex justify-center">
              <ChakamLogo className="h-16 w-16 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Welcome back</h1>
            <p className="mt-2 text-muted-foreground">Sign in to continue to your social hub</p>
          </div>

          <div className="mb-8 text-center hidden lg:block">
            <div className="mb-4 flex justify-center">
              <ChakamLogo className="h-16 w-16 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">Welcome back</h1>
            <p className="mt-2 text-muted-foreground">Sign in to continue to your social hub</p>
          </div>

        <Card className="border-border/50 shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Login</CardTitle>
            <CardDescription>
              Enter your email to access your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin}>
              <div className="flex flex-col gap-6">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11"
                  />
                </div>
                {error && (
                  <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                  </div>
                )}
                <Button type="submit" className="h-11 w-full text-base font-semibold" disabled={isLoading}>
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </Button>
              </div>
              <div className="mt-6 text-center text-sm">
                No account yet?{' '}
                <Link
                  href="/auth/sign-up"
                  className="font-semibold text-primary underline-offset-4 hover:underline"
                >
                  Create account
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  )
}
