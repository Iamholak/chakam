'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { X, Settings, MessageCircle, LogOut } from 'lucide-react'

interface Profile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
}

export function MobileProfileSidebar() {
  const [isOpen, setIsOpen] = useState(false)
  const [profile, setProfile] = useState<Profile | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url')
        .eq('id', user.id)
        .single()

      if (data) {
        setProfile(data as Profile)
      }
    }

    loadProfile()
  }, [])

  if (!profile) return null

  const initials = (profile.full_name || 'U')
    .split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <>
      {/* Top Sticky Header - Mobile Only */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40 bg-card border-b border-border">
        <div className="h-16 flex items-center justify-between px-4">
          {/* Left: Logo/Home Text */}
          <Link href="/home" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="text-lg font-bold text-foreground">Home</span>
            </div>
          </Link>

          {/* Right: Profile Avatar Button to open sidebar */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-full hover:opacity-80 transition-opacity"
          >
            <Avatar className="h-10 w-10 border border-border cursor-pointer">
              <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
              <AvatarFallback className="bg-primary text-primary-foreground font-bold text-xs">
                {initials}
              </AvatarFallback>
            </Avatar>
          </button>
        </div>
      </div>

      {/* Mobile Sidebar - Covers half screen from right */}
      {isOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 z-40 bg-black/50"
            onClick={() => setIsOpen(false)}
          />

          {/* Sidebar - slides in from right, covers 50% of screen */}
          <div className="fixed top-0 right-0 bottom-0 z-50 w-1/2 bg-card border-l border-border shadow-xl">
            {/* Header */}
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-bold text-lg text-foreground">Menu</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Profile Section */}
            <div className="p-4 border-b border-border">
              <Link
                href={`/profile/${profile.username}`}
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                <Avatar className="h-12 w-12">
                  <AvatarImage src={profile.avatar_url || undefined} alt={profile.full_name} />
                  <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{profile.full_name}</p>
                  <p className="text-xs text-muted-foreground truncate">@{profile.username}</p>
                </div>
              </Link>
            </div>

            {/* Menu Items */}
            <div className="p-2 space-y-2">
              <Link
                href="/profile"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-muted transition-colors"
              >
                <Avatar className="h-6 w-6 flex-shrink-0">
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-foreground">My Profile</span>
              </Link>

              <Link
                href="/messages"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-muted transition-colors"
              >
                <MessageCircle className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Messages</span>
              </Link>

              <Link
                href="/settings"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-muted transition-colors"
              >
                <Settings className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">Settings</span>
              </Link>

              <button
                onClick={async () => {
                  await supabase.auth.signOut()
                  setIsOpen(false)
                }}
                className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-950 transition-colors w-full text-left"
              >
                <LogOut className="h-5 w-5 text-red-600" />
                <span className="text-sm font-medium text-red-600">Logout</span>
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}
