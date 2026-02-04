'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Textarea } from '@/components/ui/textarea'
import { formatDistanceToNow } from 'date-fns'
import Link from 'next/link'
import { Heart, MessageCircle, MoreHorizontal } from 'lucide-react'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu'

interface Comment {
  id: string
  content: string
  created_at: string
  user_id: string
  likes_count: number
  profiles: {
    username: string
    full_name: string
    avatar_url: string | null
  } | null
  comment_likes?: { id: string }[]
}

export function CommentSection({
  postId,
  currentUserId,
}: {
  postId: string
  currentUserId: string
}) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [likedComments, setLikedComments] = useState<Set<string>>(new Set())
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    loadComments()
  }, [postId])

  const loadComments = async () => {
    try {
      const { data } = await supabase
        .from('comments')
        .select(`
          *,
          profiles:user_id(username, full_name, avatar_url)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: false })

      if (data) {
        // Get likes for each comment
        const commentsWithLikes = await Promise.all(
          data.map(async (comment) => {
            const { count } = await supabase
              .from('comment_likes')
              .select('*', { count: 'exact', head: true })
              .eq('comment_id', comment.id)

            return {
              ...comment,
              likes_count: count || 0,
            }
          })
        )

        setComments(commentsWithLikes as Comment[])
        
        // Check which comments current user has liked
        const likedCommentIds = new Set<string>()
        for (const comment of commentsWithLikes) {
          const { data: userLike } = await supabase
            .from('comment_likes')
            .select('id')
            .eq('comment_id', comment.id)
            .eq('user_id', currentUserId)
            .maybeSingle()
          
          if (userLike) {
            likedCommentIds.add(comment.id)
          }
        }
        setLikedComments(likedCommentIds)
      }
    } catch (error) {
      console.log('[v0] Error loading comments:', error)
    }
  }

  const handleAddComment = async () => {
    if (!newComment.trim() || isLoading) return

    setIsLoading(true)
    try {
      const commentContent = replyingTo 
        ? `@${comments.find(c => c.id === replyingTo)?.profiles?.username} ${newComment}`
        : newComment

      const { data, error } = await supabase
        .from('comments')
        .insert({
          post_id: postId,
          user_id: currentUserId,
          content: commentContent,
          parent_id: replyingTo || null,
        })
        .select(`
          *,
          profiles:user_id(username, full_name, avatar_url)
        `)

      if (!error && data) {
        setComments([{ ...data[0], likes_count: 0 } as Comment, ...comments])
        setNewComment('')
        setReplyingTo(null)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    try {
      await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', currentUserId)

      setComments(comments.filter(c => c.id !== commentId))
    } catch (error) {
      console.log('[v0] Error deleting comment:', error)
    }
  }

  const handleLikeComment = async (commentId: string) => {
    if (likedComments.has(commentId)) {
      // Unlike - use post_likes table for comments
      await supabase
        .from('comment_likes')
        .delete()
        .eq('comment_id', commentId)
        .eq('user_id', currentUserId)
      
      setLikedComments(prev => {
        const newSet = new Set(prev)
        newSet.delete(commentId)
        return newSet
      })
    } else {
      // Like - use post_likes table for comments
      await supabase
        .from('comment_likes')
        .insert({
          comment_id: commentId,
          user_id: currentUserId,
        })
      
      setLikedComments(prev => new Set(prev).add(commentId))
    }
  }

  return (
    <Card className="border-0 rounded-none lg:rounded-lg lg:m-4 lg:border">
      <CardHeader>
        <h3 className="text-lg font-semibold text-foreground">Comments</h3>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Comment Input */}
        <div className="space-y-2">
          {replyingTo && (
            <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-lg mb-2">
              <span className="text-sm text-muted-foreground">
                Replying to <span className="font-semibold text-foreground">@{comments.find(c => c.id === replyingTo)?.profiles?.username}</span>
              </span>
              <button 
                onClick={() => setReplyingTo(null)}
                className="ml-auto text-xs text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          )}
          <div className="flex gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                U
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <Textarea
                placeholder={replyingTo ? `Reply to comment...` : `Add a comment...`}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="min-h-20 resize-none"
              />
              <div className="flex justify-end gap-2 mt-2">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    setNewComment('')
                    setReplyingTo(null)
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  size="sm"
                  onClick={handleAddComment}
                  disabled={!newComment.trim() || isLoading}
                >
                  {isLoading ? 'Posting...' : 'Post'}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-4 border-t border-border pt-4">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No comments yet. Be the first!</p>
          ) : (
            comments.map(comment => (
              <div key={comment.id} className="flex gap-3">
                <Link href={`/profile/${comment.profiles?.username}`}>
                  <Avatar className="h-10 w-10 cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0">
                    <AvatarImage src={comment.profiles?.avatar_url || undefined} alt={comment.profiles?.full_name} />
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {(comment.profiles?.full_name || 'U').charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </Link>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 justify-between">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/profile/${comment.profiles?.username}`}
                        className="hover:underline"
                      >
                        <p className="font-semibold text-sm">
                          {comment.profiles?.full_name}
                        </p>
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        @{comment.profiles?.username}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(comment.created_at), {
                          addSuffix: true,
                        })}
                      </p>
                    </div>
                    
                    {/* Comment Menu - Only for comment owner */}
                    {comment.user_id === currentUserId && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-red-600"
                          >
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed mb-2 whitespace-pre-wrap break-words">
                    {comment.content}
                  </p>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-xs text-muted-foreground hover:text-primary"
                      onClick={() => handleLikeComment(comment.id)}
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          likedComments.has(comment.id)
                            ? 'fill-primary text-primary'
                            : ''
                        }`}
                      />
                      {comment.likes_count || 0}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1 text-xs text-muted-foreground hover:text-primary"
                      onClick={() => setReplyingTo(comment.id)}
                    >
                      <MessageCircle className="h-4 w-4" />
                      Reply
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
