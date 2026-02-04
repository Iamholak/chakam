import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { HomeFeed } from '@/components/home/home-feed'
import { CreatePost } from '@/components/home/create-post'
import { Sidebar } from '@/components/home/sidebar'
import { TrendingSidebar } from '@/components/home/trending-sidebar'
import { DesktopHeader } from '@/components/layout/desktop-header'
import { MobileNav } from '@/components/layout/mobile-nav'
import { MobileProfileSidebar } from '@/components/layout/mobile-profile-sidebar'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Ensure profile exists
  const { data: profile } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile) {
    // Create profile if it doesn't exist
    await supabase
      .from('profiles')
      .insert({
        id: user.id,
        username: user.email?.split('@')[0] || `user${user.id.slice(0, 8)}`,
        full_name: user.user_metadata?.full_name || 'User',
        avatar_url: user.user_metadata?.avatar_url || null,
      })
  }

  // Get user profile for header
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="min-h-svh bg-background pb-16 lg:pb-0">
      <DesktopHeader user={userProfile || undefined} />

      <div className="w-full px-4 py-6 lg:py-6 pt-20 lg:pt-6">
        <div className="mx-auto grid gap-6 max-w-7xl lg:grid-cols-[240px_1fr_340px]">
          <aside className="hidden lg:block sticky top-20 h-fit">
            <Sidebar />
          </aside>
          <main className="space-y-6 min-w-0">
            <CreatePost />
            <HomeFeed />
          </main>
          <aside className="hidden lg:block sticky top-20 h-fit">
            <TrendingSidebar />
          </aside>
        </div>
      </div>

      <MobileNav />
      <MobileProfileSidebar />
    </div>
  )
}
