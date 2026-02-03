'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface Conversation {
  id: string
  updated_at: string
  other_user: {
    id: string
    username: string
    full_name: string
    avatar_url: string | null
  }
  last_message?: {
    content: string
    created_at: string
  }
}

interface ConversationsListProps {
  currentUserId: string
  selectedConversationId: string | null
  onSelectConversation: (conversationId: string, otherUser: any) => void
}

export function ConversationsList({
  currentUserId,
  selectedConversationId,
  onSelectConversation,
}: ConversationsListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const supabase = createClient()

  useEffect(() => {
    loadConversations()
  }, [])

  const loadConversations = async () => {
    // Get all conversations the user is part of
    const { data: participantData } = await supabase
      .from('conversation_participants')
      .select('conversation_id')
      .eq('user_id', currentUserId)

    if (!participantData) return

    const conversationIds = participantData.map((p) => p.conversation_id)

    // Get the other participants in these conversations
    const { data: otherParticipants } = await supabase
      .from('conversation_participants')
      .select(`
        conversation_id,
        user:profiles!user_id(id, username, full_name, avatar_url)
      `)
      .in('conversation_id', conversationIds)
      .neq('user_id', currentUserId)

    if (!otherParticipants) return

    // Get last message for each conversation
    const conversationsData: Conversation[] = []
    
    for (const participant of otherParticipants) {
      const { data: lastMessage } = await supabase
        .from('messages')
        .select('content, created_at')
        .eq('conversation_id', participant.conversation_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

      conversationsData.push({
        id: participant.conversation_id,
        updated_at: lastMessage?.created_at || new Date().toISOString(),
        other_user: (participant as any).user,
        last_message: lastMessage || undefined,
      })
    }

    // Sort by most recent
    conversationsData.sort((a, b) => 
      new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    )

    setConversations(conversationsData)
  }

  const filteredConversations = conversations.filter((conv) =>
    conv.other_user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.other_user.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="flex h-full flex-col border-r border-border bg-card">
      <div className="border-b border-border p-4">
        <h2 className="mb-3 text-lg font-semibold text-foreground">Messages</h2>
        <Input
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-9"
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="flex h-full items-center justify-center p-6 text-center">
            <div>
              <p className="text-sm text-muted-foreground">No conversations yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Start a new chat from a user's profile
              </p>
            </div>
          </div>
        ) : (
          filteredConversations.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() =>
                onSelectConversation(conversation.id, conversation.other_user)
              }
              className={`flex w-full items-start gap-3 border-b border-border p-4 text-left transition-colors hover:bg-muted/50 ${
                selectedConversationId === conversation.id ? 'bg-muted' : ''
              }`}
            >
              <Avatar className="h-12 w-12 shrink-0">
                <AvatarImage src={conversation.other_user.avatar_url || undefined} />
                <AvatarFallback className="bg-primary/10 text-primary">
                  {conversation.other_user.full_name?.charAt(0) ||
                    conversation.other_user.username.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate font-semibold text-foreground">
                    {conversation.other_user.full_name || conversation.other_user.username}
                  </p>
                  {conversation.last_message && (
                    <p className="shrink-0 text-xs text-muted-foreground">
                      {new Date(conversation.last_message.created_at).toLocaleDateString([], {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">@{conversation.other_user.username}</p>
                {conversation.last_message && (
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {conversation.last_message.content}
                  </p>
                )}
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
