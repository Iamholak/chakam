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
  const [expandedUser, setExpandedUser] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function loadSuggestedUsers() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from('profiles')
        .select('id, username, full_name, avatar_url, bio')
        .neq('id', user.id)
        .limit(5)

      if (data) {
        setSuggestedUsers(data as Profile[])
      }
    }

    loadSuggestedUsers()
  }, [])

  return (
    <div className="space-y-4">
      {/* Professional Profile Cards - Trending Section Redesign */}
      <div className="space-y-2">
        <h2 className="px-4 text-lg font-bold text-foreground flex items-center gap-2">
          <Trending className="h-5 w-5 text-primary" />
          Who to Follow
        </h2>
        
        {suggestedUsers.length === 0 ? (
          <Card className="p-4">
            <p className="text-sm text-muted-foreground">No suggestions available</p>
          </Card>
        ) : (
          suggestedUsers.map((user) => {
            const initials = (user.full_name || 'U')
              .split(' ')
              .map(n => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()
            const isExpanded = expandedUser === user.id

            return (
              <Card key={user.id} className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-shadow">
                {/* Header Background */}
                <div className="h-20 bg-gradient-to-r from-blue-200 via-cyan-100 to-blue-100" />
                
                <CardContent className="px-4 pt-0 pb-4">
                  {/* Profile Avatar */}
                  <div className="flex items-start justify-between -mt-10 mb-3">
                    <Avatar className="h-16 w-16 border-4 border-background flex-shrink-0">
                      <AvatarImage src={user.avatar_url || undefined} alt={user.full_name} />
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    
                    {isExpanded && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setExpandedUser(null)}
                        className="text-xs font-bold px-3 py-1.5 rounded-full"
                      >
                        Close
                      </Button>
                    )}
                  </div>

                  {/* User Info */}
                  <Link 
                    href={`/profile/${user.username}`}
                    className="block hover:opacity-80 transition-opacity mb-2"
                  >
                    <h3 className="font-bold text-sm text-foreground line-clamp-1">{user.full_name}</h3>
                    <p className="text-xs text-muted-foreground">@{user.username}</p>
                  </Link>

                  {/* Bio - Show on expand */}
                  {isExpanded && user.bio && (
                    <p className="text-xs text-foreground my-2 line-clamp-2">{user.bio}</p>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-3">
                    <Button 
                      size="sm"
                      variant="outline"
                      className="flex-1 text-xs font-bold rounded-full bg-transparent"
                    >
                      Follow
                    </Button>
                    {!isExpanded && (
                      <Button 
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedUser(user.id)}
                        className="text-xs font-bold px-3 py-1.5 rounded-full"
                      >
                        More
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>


    </div>
  )
}
