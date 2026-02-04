'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp as Trending } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

interface Profile {
  id: string
  username: string
  full_name: string
  avatar_url: string | null
  bio: string | null
}

const trendingTopics = [
  {
    topic: '#NaijaVibes',
    posts: '2.5k posts',
  },
  {
    topic: '#TechTalk',
    posts: '1.8k posts',
  },
  {
    topic: '#WeekendVibes',
    posts: '3.2k posts',
  },
  {
    topic: '#AfroBeats',
    posts: '4.1k posts',
  },
  {
    topic: '#StartupLife',
    posts: '1.2k posts',
  },
]

export function TrendingSidebar() {
  const [suggestedUsers, setSuggestedUsers] = useState<Profile[]>([])
  const supabase = createClient()

  useEffect(() => {
    async function loadSuggestedUsers() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url, bio')
        .neq('id', user.id)
        .limit(3)

      if (data) {
        setSuggestedUsers(data as Profile[])
      }
    }

    loadSuggestedUsers()
  }, [])

  return (
    <div className="space-y-4">
      {/* Professional Profile Cards - Featured Section */}
      <div className="space-y-2">
        {suggestedUsers.length === 0 ? (
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">Loading suggestions...</p>
          </Card>
        ) : (
          suggestedUsers.slice(0, 2).map((user) => {
            const initials = (user.full_name || 'U')
              .split(' ')
              .map(n => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()

            return (
              <Card key={user.id} className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.location.href = `/profile/${user.username}`}>
                {/* Header Background */}
                <div className="h-24 bg-gradient-to-r from-blue-200 via-cyan-100 to-blue-100" />
                
                <CardContent className="px-4 pt-0 pb-4">
                  {/* Profile Avatar */}
                  <div className="flex items-start justify-between -mt-12 mb-3">
                    <Avatar className="h-20 w-20 border-4 border-background flex-shrink-0">
                      <AvatarImage src={user.avatar_url || undefined} alt={user.full_name} />
                      <AvatarFallback className="bg-primary/10 text-sm font-semibold text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  {/* User Info */}
                  <Link 
                    href={`/profile/${user.username}`}
                    className="block hover:opacity-80 transition-opacity mb-2"
                  >
                    <h3 className="font-bold text-sm text-foreground line-clamp-1">{user.full_name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-2">{user.bio}</p>
                  </Link>

                  {/* Action Button */}
                  <div className="mt-3">
                    <Button 
                      size="sm"
                      variant="outline"
                      className="w-full text-xs font-bold rounded-full bg-transparent"
                      onClick={(e) => {
                        e.stopPropagation()
                      }}
                    >
                      Follow
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      {/* Trending Topics Card */}
      <Card className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="px-0 pt-0 pb-4">
          {/* Title with Icon */}
          <div className="px-6 pt-4 pb-3 flex items-center gap-2">
            <Trending className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-foreground">Trending Topics</h2>
          </div>

          {/* Topics List */}
          <div className="space-y-0">
            {trendingTopics.map((item, idx) => (
              <button
                key={idx}
                className="group w-full text-left transition-colors hover:bg-primary/5 px-6 py-4 border-t border-border/40 first:border-t-0"
              >
                <p className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
                  {item.topic}
                </p>
                <p className="text-sm text-muted-foreground mt-1">{item.posts}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Who to Follow Card */}
      <Card className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
        <CardContent className="px-0 pt-0 pb-4">
          <div className="px-6 pt-4 pb-4">
            <h2 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <Trending className="h-5 w-5 text-primary" />
              Who to Follow
            </h2>
            
            {suggestedUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No suggestions available</p>
            ) : (
              <div className="space-y-3">
                {suggestedUsers.map((user) => {
                  const initials = (user.full_name || 'U')
                    .split(' ')
                    .map(n => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()

                  return (
                    <div key={user.id} className="flex items-center justify-between">
                      <Link 
                        href={`/profile/${user.username}`}
                        className="flex items-center gap-3 flex-1 hover:opacity-80 transition-opacity"
                      >
                        <Avatar className="h-10 w-10 flex-shrink-0">
                          <AvatarImage src={user.avatar_url || undefined} alt={user.full_name} />
                          <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">{user.full_name}</p>
                          <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                          {user.bio && <p className="text-xs text-muted-foreground truncate line-clamp-1">{user.bio}</p>}
                        </div>
                      </Link>
                      <Button 
                        size="sm"
                        variant="outline"
                        className="text-xs font-bold px-3 py-1.5 rounded-full flex-shrink-0 bg-transparent"
                      >
                        Follow
                      </Button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>


    </div>
  )
}
