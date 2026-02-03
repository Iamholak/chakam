'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { ConversationsList } from '@/components/messages/conversations-list'
import { ChatInterface } from '@/components/messages/chat-interface'
import { DesktopHeader } from '@/components/layout/desktop-header'
import { MobileNav } from '@/components/layout/mobile-nav'

export default function Page() {
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [selectedConversation, setSelectedConversation] = useState<{
    id: string
    otherUser: any
  } | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/auth/login')
      } else {
        setUser(user)
        
        // Fetch user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle()
        
        setUserProfile(profile)
      }
    }
    checkAuth()
  }, [])

  if (!user) {
    return null
  }

  return (
    <div className="flex h-screen flex-col bg-background pb-16 lg:pb-0">
      <DesktopHeader user={userProfile || undefined} />

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 shrink-0">
          <ConversationsList
            currentUserId={user.id}
            selectedConversationId={selectedConversation?.id || null}
            onSelectConversation={(id, otherUser) =>
              setSelectedConversation({ id, otherUser })
            }
          />
        </div>

        <div className="flex-1">
          {selectedConversation ? (
            <ChatInterface
              conversationId={selectedConversation.id}
              currentUserId={user.id}
              otherUser={selectedConversation.otherUser}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-muted/20">
              <div className="text-center">
                <div className="mb-4 flex justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                    <svg
                      className="h-10 w-10 text-primary"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </div>
                </div>
                <h2 className="text-lg font-semibold text-foreground">Select a conversation</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose a conversation from the left to start chatting
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <MobileNav />
    </div>
  )
}
