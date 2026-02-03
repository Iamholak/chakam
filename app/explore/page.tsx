import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, TrendingUp, Users, Hash, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { DesktopHeader } from '@/components/layout/desktop-header'
import { MobileNav } from '@/components/layout/mobile-nav'

export default async function ExplorePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get trending posts (most liked in last 24 hours)
  const { data: trendingPosts } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:user_id (
        id,
        username,
        full_name,
        avatar_url,
        verified
      )
    `)
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .order('likes_count', { ascending: false })
    .limit(5)

  // Get suggested users to follow
  const { data: suggestedUsers } = await supabase
    .from('profiles')
    .select('id, username, full_name, bio, avatar_url, verified')
    .neq('id', user.id)
    .limit(5)

  // Get user profile for header
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <DesktopHeader user={userProfile || undefined} />
      
      <div className="mx-auto max-w-4xl">
        {/* Mobile Header with Back Button */}
        <div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 p-4 backdrop-blur-md lg:hidden">
          <div className="mb-4 flex items-center gap-3">
            <Link href="/home">
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Explore</h1>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search posts, users, or topics..."
              className="w-full rounded-full border border-border bg-muted/30 py-2 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Desktop Search Bar */}
        <div className="sticky top-14 z-10 hidden border-b border-border/60 bg-background/95 p-4 backdrop-blur-md lg:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search posts, users, or topics..."
              className="w-full rounded-full border border-border bg-muted/30 py-3 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Trending Topics */}
          <section>
            <div className="mb-4 flex items-center gap-2">
              <Hash className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold">Trending Topics</h2>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {[
                { tag: '#NaijaVibes', posts: '2.5k', trend: 'up' },
                { tag: '#TechTalk', posts: '1.8k', trend: 'up' },
                { tag: '#WeekendVibes', posts: '3.2k', trend: 'up' },
                { tag: '#FoodieLife', posts: '1.2k', trend: 'up' },
              ].map((topic) => (
                <Card
                  key={topic.tag}
                  className="p-4 transition-all hover:border-primary/50 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-primary">{topic.tag}</p>
                      <p className="text-sm text-muted-foreground">
                        {topic.posts} posts
                      </p>
                    </div>
                    <TrendingUp className="h-5 w-5 text-secondary" />
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Trending Posts */}
          {trendingPosts && trendingPosts.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-secondary" />
                <h2 className="text-xl font-bold">Trending Posts</h2>
              </div>
              <div className="space-y-3">
                {trendingPosts.map((post) => (
                  <Card key={post.id} className="p-4 transition-all hover:border-primary/50 hover:shadow-md">
                    <div className="flex items-start gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={post.profiles?.avatar_url || undefined} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {post.profiles?.full_name?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">
                            {post.profiles?.full_name || 'User'}
                          </span>
                          {post.profiles?.verified && (
                            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                              ✓
                            </Badge>
                          )}
                          <span className="text-sm text-muted-foreground">
                            @{post.profiles?.username}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed">{post.content}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{post.likes_count} likes</span>
                          <span>{post.replies_count} replies</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Suggested Users */}
          {suggestedUsers && suggestedUsers.length > 0 && (
            <section>
              <div className="mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-accent" />
                <h2 className="text-xl font-bold">Suggested for You</h2>
              </div>
              <div className="space-y-3">
                {suggestedUsers.map((suggestedUser) => (
                  <Card
                    key={suggestedUser.id}
                    className="p-4 transition-all hover:border-primary/50 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={suggestedUser.avatar_url || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {suggestedUser.full_name?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">
                              {suggestedUser.full_name || 'User'}
                            </span>
                            {suggestedUser.verified && (
                              <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                                ✓
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            @{suggestedUser.username}
                          </p>
                          {suggestedUser.bio && (
                            <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                              {suggestedUser.bio}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button size="sm" className="bg-primary hover:bg-primary/90">
                        Follow
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      <MobileNav />
    </div>
  )
}
