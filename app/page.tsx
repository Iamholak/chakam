import Link from 'next/link'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { ChakamLogo } from '@/components/chakam-logo'

export default function Page() {
  return (
    <div className="min-h-svh bg-gradient-to-br from-primary/10 via-background to-accent/10">
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <ChakamLogo className="h-10 w-10 text-primary" />
            <span className="text-xl font-bold text-foreground">Chakam</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost">Sign in</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="container mx-auto px-4 py-20 md:py-32">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="flex flex-col justify-center">
              <h1 className="text-balance text-5xl font-bold leading-tight tracking-tight text-foreground md:text-6xl lg:text-7xl">
                You said it.
                <br />
                <span className="text-primary">We chakam it.</span>
              </h1>
              <p className="mt-6 text-pretty text-lg leading-relaxed text-muted-foreground md:text-xl">
                Connect with friends, share your moments, and build your community in a space designed for authentic conversations and real connections.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/auth/sign-up">
                  <Button size="lg" className="h-12 w-full px-8 text-base font-semibold sm:w-auto">
                    Join Now
                  </Button>
                </Link>
                <Link href="/auth/login">
                  <Button size="lg" variant="outline" className="h-12 w-full px-8 text-base font-semibold sm:w-auto bg-transparent">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-square overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-accent to-secondary p-1">
                <div className="flex h-full w-full items-center justify-center rounded-3xl bg-background">
                  <Image
                    src="/images/image.png"
                    alt="E pain you? Chakam am"
                    width={600}
                    height={600}
                    className="h-full w-full rounded-2xl object-cover"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-border/40 bg-muted/30 py-20">
          <div className="container mx-auto px-4">
            <h2 className="text-center text-3xl font-bold text-foreground md:text-4xl">
              Everything you need to connect
            </h2>
            <div className="mt-16 grid gap-8 md:grid-cols-3">
              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
                  <svg
                    className="h-8 w-8 text-primary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-foreground">Real-time Chat</h3>
                <p className="mt-2 text-muted-foreground">
                  Instant messaging with friends and groups. Never miss a conversation.
                </p>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/10">
                  <svg
                    className="h-8 w-8 text-secondary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-foreground">Share Media</h3>
                <p className="mt-2 text-muted-foreground">
                  Post photos, videos, and stories with your community.
                </p>
              </div>

              <div className="flex flex-col items-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
                  <svg
                    className="h-8 w-8 text-accent"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-foreground">Build Community</h3>
                <p className="mt-2 text-muted-foreground">
                  Follow friends, discover content, and grow your network.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-foreground md:text-4xl">
              Ready to get started?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Join thousands of users already connecting on our platform
            </p>
            <Link href="/auth/sign-up">
              <Button size="lg" className="mt-8 h-12 px-8 text-base font-semibold">
                Create Your Account
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/40 bg-muted/30 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>2026 Chakam. Built with Next.js and Supabase.</p>
        </div>
      </footer>
    </div>
  )
}
