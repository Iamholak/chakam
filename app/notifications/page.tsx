import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bell, Heart, UserPlus, MessageCircle, Repeat2 } from 'lucide-react'
import { DesktopHeader } from '@/components/layout/desktop-header'
import { MobileNav } from '@/components/layout/mobile-nav'

export default async function NotificationsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  const { data: userProfile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle()

  const { data: notifications } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(50)

  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="h-4 w-4 text-red-500" />
      case 'follow':
        return <UserPlus className="h-4 w-4 text-primary" />
      case 'reply':
        return <MessageCircle className="h-4 w-4 text-accent" />
      case 'repost':
        return <Repeat2 className="h-4 w-4 text-secondary" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  return (
    <div className="min-h-screen bg-background pb-16 lg:pb-0">
      <DesktopHeader user={userProfile || undefined} />
      
      <div className="mx-auto max-w-2xl">
        <div className="sticky top-14 z-10 border-b border-border/60 bg-background/95 p-4 backdrop-blur-md lg:top-14">
          <h1 className="text-2xl font-bold">Notifications</h1>
        </div>

        <div className="p-4">
          {!notifications || notifications.length === 0 ? (
            <Card className="p-12">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <Bell className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold">No notifications yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  When someone likes or comments on your posts, you'll see it here
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-2">
              {notifications.map((notification) => (
                <Card
                  key={notification.id}
                  className={`p-4 transition-colors hover:bg-muted/50 ${
                    !notification.read ? 'border-l-4 border-l-primary' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-muted">
                      {getIcon(notification.type)}
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm leading-relaxed">
                        {notification.content}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(notification.created_at).toLocaleDateString(
                          'en-US',
                          {
                            month: 'short',
                            day: 'numeric',
                            hour: 'numeric',
                            minute: '2-digit',
                          }
                        )}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <MobileNav />
    </div>
  )
}
