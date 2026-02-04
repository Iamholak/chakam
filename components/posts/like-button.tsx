'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Heart } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface LikeButtonProps {
  postId: string
  initialLikesCount: number
}

export function LikeButton({ postId, initialLikesCount }: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(false)
  const [likesCount, setLikesCount] = useState(initialLikesCount)
  const supabase = createClient()

  useEffect(() => {
    async function checkLikeStatus() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('post_likes')
        .select('id')
        .eq('post_id', postId)
        .eq('user_id', user.id)
        .maybeSingle()

      setIsLiked(!!data)
    }
    checkLikeStatus()
  }, [postId, supabase])

  const handleLike = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    if (isLiked) {
      await supabase
        .from('post_likes')
        .delete()
        .eq('post_id', postId)
        .eq('user_id', user.id)
      setLikesCount(prev => Math.max(0, prev - 1))
      setIsLiked(false)
    } else {
      await supabase
        .from('post_likes')
        .insert({ post_id: postId, user_id: user.id })
      setLikesCount(prev => prev + 1)
      setIsLiked(true)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      className="gap-2 text-muted-foreground hover:text-primary transition-colors"
      onClick={handleLike}
    >
      <Heart className={`h-5 w-5 ${isLiked ? 'fill-primary text-primary' : ''}`} />
      <span className="font-bold text-foreground">{likesCount}</span>
      <span>Likes</span>
    </Button>
  )
}
