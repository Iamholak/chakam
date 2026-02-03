import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { PostCard } from '@/components/home/post-card'
import { DesktopHeader } from '@/components/layout/desktop-header'
import { MobileNav } from '@/components/layout/mobile-nav'
import Image from 'next/image'

export default async function Page() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  let { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  // Create profile if it doesn't exist
  if (!profile) {
    const { data: newProfile } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        username: user.email?.split('@')[0] || `user${user.id.slice(0, 8)}`,
        full_name: user.user_metadata?.full_name || 'User',
        avatar_url: user.user_metadata?.avatar_url || null,
      })
      .select()
      .single()
    
    profile = newProfile
  }

  const { data: followersData } = await supabase
    .from('follows')
    .select('follower_id', { count: 'exact' })
    .eq('following_id', user.id)

  const { data: followingData } = await supabase
    .from('follows')
    .select('following_id', { count: 'exact' })
    .eq('follower_id', user.id)

  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:user_id (
        id,
        username,
        full_name,
        avatar_url
      ),
      likes:post_likes(count),
      comments(count)
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const followersCount = followersData?.length || 0
  const followingCount = followingData?.length || 0

  return (
    <div className="min-h-svh bg-background pb-16 lg:pb-0">
      <DesktopHeader user={profile || undefined} />

      {/* Mobile Header */}
      <div className="sticky top-0 z-40 flex items-center gap-4 border-b border-border bg-background/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link href="/home">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Button>
        </Link>
        <div>
          <h1 className="font-bold text-foreground">{profile?.full_name || 'Profile'}</h1>
          <p className="text-xs text-muted-foreground">{posts?.length || 0} posts</p>
        </div>
        <div className="ml-auto flex gap-2">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl">
        {/* Cover Image */}
        <div className="relative h-48 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 lg:h-64">
          {profile?.cover_url && (
            <Image
              src={profile.cover_url || "/placeholder.svg"}
              alt="Cover"
              fill
              className="object-cover"
            />
          )}
        </div>

        {/* Profile Info */}
        <div className="px-4">
          {/* Avatar */}
          <div className="relative -mt-16 mb-4 flex items-end justify-between lg:-mt-20">
            <Avatar className="h-32 w-32 border-4 border-background ring-2 ring-border/20 lg:h-40 lg:w-40">
              <AvatarImage src={profile?.avatar_url || undefined} alt={profile?.full_name || 'User'} />
              <AvatarFallback className="bg-primary text-4xl font-bold text-primary-foreground lg:text-5xl">
                {profile?.full_name?.charAt(0) || profile?.username?.charAt(0) || 'U'}
              </AvatarFallback>
            </Avatar>
            <Link href="/settings" className="mb-3">
              <Button variant="outline" className="rounded-full font-semibold bg-transparent">
                Edit profile
              </Button>
            </Link>
          </div>

          {/* Name and Username */}
          <div className="mb-3">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">{profile?.full_name}</h1>
              {profile?.verified && (
                <svg className="h-5 w-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8.52 3.59a2 2 0 013.48 0l1.51 2.62 3.03.44a2 2 0 011.11 3.41l-2.19 2.14.52 3.01a2 2 0 01-2.9 2.11L12 16.27l-2.7 1.42a2 2 0 01-2.91-2.11l.52-3.01-2.19-2.14a2 2 0 011.11-3.41l3.03-.44 1.51-2.62z" />
                </svg>
              )}
            </div>
            <p className="text-muted-foreground">@{profile?.username}</p>
          </div>

          {/* Bio */}
          {profile?.bio && (
            <p className="mb-3 text-foreground">{profile.bio}</p>
          )}

          {/* Meta Information */}
          <div className="mb-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
            {profile?.location && (
              <div className="flex items-center gap-1">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{profile.location}</span>
              </div>
            )}
            {profile?.website && (
              <div className="flex items-center gap-1">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <Link href={profile.website} className="text-primary hover:underline">
                  {profile.website.replace(/^https?:\/\//, '')}
                </Link>
              </div>
            )}
            <div className="flex items-center gap-1">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Joined {new Date(profile?.created_at || '').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
            </div>
          </div>

          {/* Follower Stats */}
          <div className="mb-4 flex gap-4 text-sm">
            <button className="hover:underline">
              <span className="font-bold text-foreground">{followingCount}</span>
              <span className="text-muted-foreground"> Following</span>
            </button>
            <button className="hover:underline">
              <span className="font-bold text-foreground">{followersCount}</span>
              <span className="text-muted-foreground"> Followers</span>
            </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-border">
            <div className="flex -mb-px">
              <button className="relative flex-1 border-b-2 border-primary py-4 text-center text-sm font-semibold text-primary lg:flex-none lg:px-8">
                Posts
              </button>
              <button className="flex-1 border-b-2 border-transparent py-4 text-center text-sm font-semibold text-muted-foreground hover:bg-muted/50 lg:flex-none lg:px-8">
                Replies
              </button>
              <button className="flex-1 border-b-2 border-transparent py-4 text-center text-sm font-semibold text-muted-foreground hover:bg-muted/50 lg:flex-none lg:px-8">
                Media
              </button>
              <button className="flex-1 border-b-2 border-transparent py-4 text-center text-sm font-semibold text-muted-foreground hover:bg-muted/50 lg:flex-none lg:px-8">
                Likes
              </button>
            </div>
          </div>
        </div>

        {/* Posts */}
        <div className="divide-y divide-border">
          {posts && posts.length > 0 ? (
            posts.map((post) => (
              <div key={post.id} className="px-4 py-4 hover:bg-muted/30 transition-colors">
                <PostCard post={post} />
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <svg
                  className="h-8 w-8 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-foreground">No posts yet</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Posts you create will show up here
              </p>
            </div>
          )}
        </div>
      </div>

      <MobileNav />
    </div>
  )
}
