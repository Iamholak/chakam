import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DesktopHeader } from '@/components/layout/desktop-header'
import { MobileNav } from '@/components/layout/mobile-nav'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import Link from 'next/link'
import { ArrowLeft, MoreHorizontal } from 'lucide-react'
import Image from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import { CommentSection } from '@/components/posts/comment-section'
import { PostImageGallery } from '@/components/posts/post-image-gallery'
import { PostMenu } from '@/components/posts/post-menu'

export default async function PostPage({
  params,
}: {
  params: Promise<{ postId: string }>
}) {
  const { postId } = await params
  
  const supabase = await createClient()

  // Get current user from auth
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/auth/login')
  }

  // Fetch post with user profile and engagement stats
  const { data: post, error: postError } = await supabase
    .from('posts')
    .select(`
      *,
      profiles:user_id(username, full_name, avatar_url),
      post_likes(id),
      comments(id)
    `)
    .eq('id', postId)
    .single()

  if (postError || !post) {
    console.log('[v0] Post not found or error:', postError)
    redirect('/home')
  }

  // Fetch user profile for header
  const { data: userProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  const profile = post.profiles
  const username = profile?.username || 'Anonymous'
  const fullName = profile?.full_name || 'Anonymous User'
  const avatarUrl = profile?.avatar_url
  const initials = fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const mediaUrls = post.media_urls || []
  const hasMedia = mediaUrls.length > 0
  const likesCount = post.post_likes?.length || 0
  const commentsCount = post.comments?.length || 0

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <DesktopHeader user={userProfile || undefined} />

      <div className="mx-auto max-w-2xl">
        {/* Mobile Header */}
        <div className="sticky top-0 z-10 border-b border-border/60 bg-background/95 p-4 backdrop-blur-md lg:hidden">
          <div className="flex items-center gap-3">
            <Link href="/home">
              <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Post</h1>
          </div>
        </div>

        {/* Post Detail */}
        <Card className="border-0 rounded-none lg:rounded-lg lg:m-4 lg:border">
          <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-3">
            <Link href={`/profile/${username}`}>
              <Avatar className="h-12 w-12 cursor-pointer hover:opacity-80 transition-opacity">
                <AvatarImage src={avatarUrl || undefined} alt={fullName} />
                <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Link>
            <div className="flex-1">
              <Link href={`/profile/${username}`} className="hover:underline">
                <p className="font-semibold text-foreground">{fullName}</p>
                <p className="text-sm text-muted-foreground">@{username}</p>
              </Link>
              <p className="text-xs text-muted-foreground mt-2">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </p>
            </div>
            {post.user_id === user.id && <PostMenu postId={postId} />}
          </CardHeader>

          <CardContent className="space-y-4">
            {post.content && post.content !== '📷' && (
              <p className="text-lg leading-relaxed text-foreground whitespace-pre-wrap break-words">
                {post.content}
              </p>
            )}

            {hasMedia && (
              <>
                <div className={`grid gap-2 overflow-hidden rounded-2xl ${
                  mediaUrls.length === 1 ? 'grid-cols-1' :
                  mediaUrls.length === 2 ? 'grid-cols-2' :
                  mediaUrls.length === 3 ? 'grid-cols-2' :
                  'grid-cols-2'
                }`}>
                  {mediaUrls.map((url, index) => (
                    <div 
                      key={url} 
                      className={`relative overflow-hidden rounded-lg cursor-pointer hover:opacity-90 transition-opacity ${
                        mediaUrls.length === 3 && index === 0 ? 'col-span-2' : ''
                      } ${
                        mediaUrls.length === 1 ? 'aspect-video' : 'aspect-square'
                      }`}
                    >
                      <Image
                        src={url || "/placeholder.svg"}
                        alt={`Post image ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                      <PostImageGallery images={mediaUrls} initialIndex={index} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Engagement Stats */}
            <div className="flex gap-4 py-4 border-t border-b border-border text-sm text-muted-foreground">
              <div className="hover:text-primary cursor-pointer transition-colors">
                <span className="font-bold text-foreground">{likesCount}</span> Likes
              </div>
              <div className="hover:text-primary cursor-pointer transition-colors">
                <span className="font-bold text-foreground">{commentsCount}</span> Comments
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Comment Section */}
        <div id="comments">
          <CommentSection postId={postId} currentUserId={user.id} />
        </div>
      </div>

      <MobileNav />
    </div>
  )
}
