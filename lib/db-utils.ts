import { createClient } from '@/lib/supabase/server'

export type Post = {
  id: string
  user_id: string
  content: string
  media_urls: string[] | null
  media_type: string | null
  likes_count: number
  reposts_count: number
  replies_count: number
  created_at: string
  profiles: {
    id: string
    username: string
    full_name: string | null
    avatar_url: string | null
    verified: boolean
  }
}

export type Profile = {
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

export async function getPosts() {
  const supabase = await createClient()
  
  const { data: posts, error } = await supabase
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
    .order('created_at', { ascending: false })
    .limit(50)

  if (error) {
    console.error('[v0] Error fetching posts:', error)
    throw error
  }

  return posts as Post[]
}

export async function createPost(content: string, mediaUrls?: string[], mediaType?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated')
  }

  const { data, error } = await supabase
    .from('posts')
    .insert({
      user_id: user.id,
      content,
      media_urls: mediaUrls || null,
      media_type: mediaType || null,
    })
    .select()
    .single()

  if (error) {
    console.error('[v0] Error creating post:', error)
    throw error
  }

  return data
}

export async function toggleLike(postId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated')
  }

  // Check if already liked
  const { data: existingLike } = await supabase
    .from('post_likes')
    .select('id')
    .eq('post_id', postId)
    .eq('user_id', user.id)
    .single()

  if (existingLike) {
    // Unlike
    const { error } = await supabase
      .from('post_likes')
      .delete()
      .eq('id', existingLike.id)

    if (error) throw error
    return false
  } else {
    // Like
    const { error } = await supabase
      .from('post_likes')
      .insert({
        post_id: postId,
        user_id: user.id,
      })

    if (error) throw error
    return true
  }
}

export async function getUserProfile(userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    console.error('[v0] Error fetching profile:', error)
    throw error
  }

  return data as Profile
}

export async function updateProfile(updates: Partial<Profile>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated')
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', user.id)
    .select()
    .single()

  if (error) {
    console.error('[v0] Error updating profile:', error)
    throw error
  }

  return data
}

export async function getFollowerStats(userId: string) {
  const supabase = await createClient()

  const [followersResult, followingResult] = await Promise.all([
    supabase
      .from('follows')
      .select('id', { count: 'exact', head: true })
      .eq('following_id', userId),
    supabase
      .from('follows')
      .select('id', { count: 'exact', head: true })
      .eq('follower_id', userId),
  ])

  return {
    followers: followersResult.count || 0,
    following: followingResult.count || 0,
  }
}

export async function isFollowing(followerId: string, followingId: string) {
  const supabase = await createClient()

  const { data } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .single()

  return !!data
}

export async function toggleFollow(followingId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('User not authenticated')
  }

  const { data: existingFollow } = await supabase
    .from('follows')
    .select('id')
    .eq('follower_id', user.id)
    .eq('following_id', followingId)
    .single()

  if (existingFollow) {
    // Unfollow
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('id', existingFollow.id)

    if (error) throw error
    return false
  } else {
    // Follow
    const { error } = await supabase
      .from('follows')
      .insert({
        follower_id: user.id,
        following_id: followingId,
      })

    if (error) throw error
    return true
  }
}
