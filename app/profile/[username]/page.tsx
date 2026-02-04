'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter, useParams } from 'next/navigation'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import { ChakamLogo } from '@/components/chakam-logo'
import { useEffect, useState } from 'react'
import 'use client'

type Profile = {
  id: string
  username: string
  full_name: string | null
  bio: string | null
  avatar_url: string | null
  cover_url: string | null
  location: string | null
  website: string | null
  verified: boolean
  created_at: string
}

type Post = {
  id: string
  content: string
  media_urls: string[] | null
  created_at: string
  likes_count: number
  profiles: Profile
}

export default function ProfilePage() {
  const router = useRouter()
  const params = useParams()
  const username = params.username as string
  
  const [profile, setProfile] = useState<Profile | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [mediaPosts, setMediaPosts] = useState<Post[]>([])
  const [likedPosts, setLikedPosts] = useState<Post[]>([])
  const [followersCount, setFollowersCount] = useState(0)
  const [followingCount, setFollowingCount] = useState(0)
  const [postsCount, setPostsCount] = useState(0)
  const [isOwnProfile, setIsOwnProfile] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push('/auth/login')
        return
      }

      // Get profile by username
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .maybeSingle()

      if (!profileData) {
        router.push('/home')
        return
      }

      setProfile(profileData)
      setIsOwnProfile(user.id === profileData.id)

      // Get follower counts
      const { count: followers } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', profileData.id)

      const { count: following } = await supabase
        .from('follows')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', profileData.id)

      setFollowersCount(followers || 0)
      setFollowingCount(following || 0)

      // Get user posts
      const { data: postsData, count } = await supabase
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
        `, { count: 'exact' })
        .eq('user_id', profileData.id)
        .order('created_at', { ascending: false })

      setPosts(postsData || [])
      setPostsCount(count || 0)

      // Filter media posts
      const mediaOnly = (postsData || []).filter(post => post.media_urls && post.media_urls.length > 0)
      setMediaPosts(mediaOnly)

      // Get liked posts if own profile
      if (user.id === profileData.id) {
        const { data: likes } = await supabase
          .from('post_likes')
          .select(`
            posts (
              *,
              profiles:user_id (
                id,
                username,
                full_name,
                avatar_url,
                verified
              )
            )
          `)
          .eq('user_id', profileData.id)
          .order('created_at', { ascending: false })

        setLikedPosts(likes?.map(like => like.posts).filter(Boolean) || [])
      }
      
      setLoading(false)
    }

    loadProfile()
  }, [router, username])

  if (loading || !profile) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="container mx-auto flex h-16 items-center gap-8 px-4">
          <Link href="/home" className="flex items-center gap-3">
            <ChakamLogo className="h-10 w-10 text-primary" />
            <span className="text-xl font-bold text-foreground">Chakam</span>
          </Link>
          <div className="flex items-center gap-2">
            <button onClick={() => router.back()} className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-muted">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <div>
              <h1 className="font-bold text-foreground">{profile.full_name || profile.username}</h1>
              <p className="text-xs text-muted-foreground">{postsCount} posts</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto max-w-5xl">
        {/* Cover Image */}
        <div className="relative h-48 w-full overflow-hidden bg-gradient-to-r from-primary/20 via-accent/20 to-secondary/20 md:h-64">
          {profile.cover_url && (
            <img src={profile.cover_url || "/placeholder.svg"} alt="Cover" className="h-full w-full object-cover" />
          )}
        </div>

        {/* Profile Header */}
        <div className="border-b border-border px-4 pb-4">
          <div className="relative -mt-16 mb-4 md:-mt-20">
            <Avatar className="h-32 w-32 border-4 border-background md:h-40 md:w-40">
              <AvatarImage src={profile.avatar_url || undefined} />
              <AvatarFallback className="bg-primary text-4xl text-primary-foreground">
                {profile.full_name?.charAt(0) || profile.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </div>

          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-foreground">{profile.full_name || profile.username}</h1>
                {profile.verified && (
                  <svg className="h-5 w-5 text-primary" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
              </div>
              <p className="text-sm text-muted-foreground">@{profile.username}</p>
              
              {profile.bio && (
                <p className="mt-3 text-sm text-foreground">{profile.bio}</p>
              )}
              
              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {profile.location && (
                  <div className="flex items-center gap-1">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {profile.location}
                  </div>
                )}
                {profile.website && (
                  <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    {profile.website}
                  </a>
                )}
                <div className="flex items-center gap-1">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Joined {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </div>
              </div>
              
              <div className="mt-3 flex items-center gap-4 text-sm">
                <button className="hover:underline">
                  <span className="font-semibold text-foreground">{followingCount}</span>
                  <span className="ml-1 text-muted-foreground">Following</span>
                </button>
                <button className="hover:underline">
                  <span className="font-semibold text-foreground">{followersCount}</span>
                  <span className="ml-1 text-muted-foreground">Followers</span>
                </button>
              </div>
            </div>
            
            <div className="flex gap-2">
              {isOwnProfile ? (
                <Link href="/settings">
                  <Button variant="outline">Edit Profile</Button>
                </Link>
              ) : (
                <Button>Follow</Button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="w-full justify-start rounded-none border-b border-border bg-transparent p-0">
            <TabsTrigger value="posts" className="rounded-none border-b-2 border-transparent px-6 data-[state=active]:border-primary data-[state=active]:bg-transparent">
              Posts
            </TabsTrigger>
            <TabsTrigger value="replies" className="rounded-none border-b-2 border-transparent px-6 data-[state=active]:border-primary data-[state=active]:bg-transparent">
              Replies
            </TabsTrigger>
            <TabsTrigger value="media" className="rounded-none border-b-2 border-transparent px-6 data-[state=active]:border-primary data-[state=active]:bg-transparent">
              Media
            </TabsTrigger>
            {isOwnProfile && (
              <TabsTrigger value="likes" className="rounded-none border-b-2 border-transparent px-6 data-[state=active]:border-primary data-[state=active]:bg-transparent">
                Likes
              </TabsTrigger>
            )}
          </TabsList>
          
          <TabsContent value="posts" className="px-0">
            {posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground">No posts yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {posts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="replies" className="px-0">
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground">No replies yet</p>
            </div>
          </TabsContent>
          
          <TabsContent value="media" className="p-4">
            {mediaPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12">
                <p className="text-muted-foreground">No media posts yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {mediaPosts.map(post => (
                  post.media_urls?.map((url, idx) => (
                    <div key={`${post.id}-${idx}`} className="aspect-square overflow-hidden rounded-lg bg-muted">
                      <img src={url || "/placeholder.svg"} alt="" className="h-full w-full object-cover transition-transform hover:scale-105" />
                    </div>
                  ))
                ))}
              </div>
            )}
          </TabsContent>
          
          {isOwnProfile && (
            <TabsContent value="likes" className="px-0">
              {likedPosts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <p className="text-muted-foreground">No liked posts yet</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {likedPosts.map(post => (
                    <PostCard key={post.id} post={post} />
                  ))}
                </div>
              )}
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  )
}

function PostCard({ post }: { post: Post }) {
  const router = useRouter()
  const [showMenu, setShowMenu] = useState(false)

  return (
    <div 
      className="p-4 hover:bg-muted/50 transition-colors cursor-pointer border-b border-border last:border-b-0"
      onClick={() => router.push(`/posts/${post.id}`)}
    >
      <div className="flex gap-3">
        <Link href={`/profile/${post.profiles.username}`} onClick={(e) => e.stopPropagation()}>
          <Avatar className="h-10 w-10">
            <AvatarImage src={post.profiles.avatar_url || undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {post.profiles.full_name?.charAt(0) || post.profiles.username.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Link>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 justify-between">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Link href={`/profile/${post.profiles.username}`} onClick={(e) => e.stopPropagation()} className="font-semibold text-foreground hover:underline truncate">
                {post.profiles.full_name || post.profiles.username}
              </Link>
              {post.profiles.verified && (
                <svg className="h-4 w-4 text-primary flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
              <span className="text-sm text-muted-foreground truncate">@{post.profiles.username}</span>
              <span className="text-sm text-muted-foreground">·</span>
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {new Date(post.created_at).toLocaleDateString()}
              </span>
            </div>
            
            {/* 3-Dot Menu */}
            <div className="relative" onClick={(e) => e.stopPropagation()}>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6"
                onClick={() => setShowMenu(!showMenu)}
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </Button>
              {showMenu && (
                <div className="absolute right-0 mt-2 w-48 rounded-lg bg-card border border-border shadow-lg z-10">
                  <button className="w-full text-left px-4 py-2 hover:bg-muted text-sm text-foreground">Share</button>
                  <button className="w-full text-left px-4 py-2 hover:bg-muted text-sm text-foreground border-t border-border">Save</button>
                </div>
              )}
            </div>
          </div>
          
          <p className="mt-2 whitespace-pre-wrap break-words text-sm text-foreground">{post.content}</p>
          
          {post.media_urls && post.media_urls.length > 0 && (
            <div className={`mt-3 grid gap-2 ${
              post.media_urls.length === 1 ? 'grid-cols-1' :
              post.media_urls.length === 2 ? 'grid-cols-2' :
              post.media_urls.length === 3 ? 'grid-cols-2' :
              'grid-cols-2'
            }`} onClick={(e) => e.stopPropagation()}>
              {post.media_urls.slice(0, 4).map((url, idx) => (
                <div 
                  key={idx} 
                  className={`relative aspect-square overflow-hidden rounded-lg bg-muted cursor-pointer hover:opacity-80 transition-opacity ${
                    post.media_urls.length === 3 && idx === 0 ? 'col-span-2' : ''
                  }`}
                  onClick={() => router.push(`/posts/${post.id}`)}
                >
                  <img src={url || "/placeholder.svg"} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
          
          <div className="mt-3 flex items-center gap-6 text-sm text-muted-foreground" onClick={(e) => e.stopPropagation()}>
            <button className="flex items-center gap-1 hover:text-primary transition-colors">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {post.likes_count}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
