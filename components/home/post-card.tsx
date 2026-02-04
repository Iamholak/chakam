'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { formatDistanceToNow } from 'date-fns'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { MoreHorizontal, Heart, MessageCircle, Share2, Pin, Bookmark, Flag, Trash2, BarChart3 } from 'lucide-react'

interface PostCardProps {
  post: {
    id: string
    content: string
    created_at: string
    user_id: string
    media_urls?: string[] | null
    media_type?: string | null
    likes_count: number
    profiles: {
      username: string
      full_name: string
      avatar_url: string | null
    } | null
    likes: { count: number }[]
    comments: { count: number }[]
  }
}

export function PostCard({ post }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(post.likes_count || 0)
  const [commentsCount, setCommentsCount] = useState(post.comments?.[0]?.count || 0)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  // Set up real-time subscription for comment updates
  useEffect(() => {
    const channel = supabase
      .channel(`post-comments-${post.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${post.id}`,
        },
        async () => {
          // Refetch comment count
          const { count } = await supabase
            .from('comments')
            .select('*', { count: 'exact', head: true })
            .eq('post_id', post.id)
          setCommentsCount(count || 0)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [post.id, supabase])

  useEffect(() => {
    async function checkLikeStatus() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      
      setCurrentUserId(user.id)

      const { data } = await supabase
        .from('post_likes')
        .select('id')
        .eq('post_id', post.id)
        .eq('user_id', user.id)
        .maybeSingle()

      setIsLiked(!!data)
    }
    checkLikeStatus()
  }, [post.id, supabase])

  const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (isLiked) {
      await supabase
        .from('post_likes')
        .delete()
        .eq('post_id', post.id)
        .eq('user_id', user.id)
      setLikesCount(prev => Math.max(0, prev - 1))
      setIsLiked(false)
    } else {
      await supabase
        .from('post_likes')
        .insert({ post_id: post.id, user_id: user.id })
      setLikesCount(prev => prev + 1)
      setIsLiked(true)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this post?')) return
    
    await supabase.from('posts').delete().eq('id', post.id)
    router.refresh()
  }

  const handleShare = async () => {
    const postUrl = `${window.location.origin}/posts/${post.id}`
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Check out this post',
          text: post.content,
          url: postUrl,
        })
      } catch (error) {
        // User cancelled or share failed, fallback to clipboard
        if ((error as Error).name !== 'AbortError') {
          await navigator.clipboard.writeText(postUrl)
        }
      }
    } else {
      await navigator.clipboard.writeText(postUrl)
    }
  }

  const profile = post.profiles
  const username = profile?.username || 'Anonymous'
  const fullName = profile?.full_name || 'Anonymous User'
  const avatarUrl = profile?.avatar_url
  const initials = fullName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const isOwner = currentUserId === post.user_id

  const mediaUrls = post.media_urls || []
  const hasMedia = mediaUrls.length > 0

  return (
    <Card 
      className="cursor-pointer transition-shadow hover:shadow-md w-full min-w-0"
      onClick={() => router.push(`/posts/${post.id}`)}
    >
      <CardHeader className="flex flex-row items-start gap-4 space-y-0 pb-3 pointer-events-none">
        <Avatar className="h-10 w-10">
          <AvatarImage src={avatarUrl || undefined} alt={fullName} />
          <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-foreground">{fullName}</p>
              <p className="text-sm text-muted-foreground">@{username}</p>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}
              </span>
              
              {/* Post Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full pointer-events-auto">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  {isOwner ? (
                    <>
                      <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Pin className="mr-2 h-4 w-4" />
                        Pin to your profile
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <BarChart3 className="mr-2 h-4 w-4" />
                        View post analytics
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem>
                        <Flag className="mr-2 h-4 w-4" />
                        Report post
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Not interested in this post
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem>
                        Follow @{username}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Mute @{username}
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        Block @{username}
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Bookmark className="mr-2 h-4 w-4" />
                    Save post
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 pb-0">
        {post.content && post.content !== '📷' && (
          <p className="text-pretty leading-relaxed text-foreground line-clamp-3">{post.content}</p>
        )}

        {hasMedia && (
          <div className={`grid gap-2 overflow-hidden rounded-xl w-full ${
            mediaUrls.length === 1 ? 'grid-cols-1' :
            mediaUrls.length === 2 ? 'grid-cols-2' :
            mediaUrls.length === 3 ? 'grid-cols-2' :
            'grid-cols-2'
          }`}>
            {mediaUrls.slice(0, 4).map((url, index) => (
              <div 
                key={url} 
                className={`relative overflow-hidden rounded-lg bg-muted ${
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
                  priority={false}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 600px"
                  onLoadingComplete={() => {}}
                />
              </div>
            ))}
          </div>
        )}

        {/* Action Buttons with minimal spacing */}
        <div className="flex items-center justify-between border-t border-border pt-1.5 pb-1">
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-primary transition-colors pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation()
              handleLike()
            }}
          >
            <Heart className={`h-5 w-5 ${isLiked ? 'fill-primary text-primary' : ''}`} />
            <span className="text-sm font-medium">{likesCount}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-accent transition-colors pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation()
              router.push(`/posts/${post.id}#comments`)
            }}
          >
            <MessageCircle className="h-5 w-5" />
            <span className="text-sm font-medium">{commentsCount}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-secondary transition-colors pointer-events-auto"
            onClick={(e) => {
              e.stopPropagation()
              handleShare()
            }}
          >
            <Share2 className="h-5 w-5" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
