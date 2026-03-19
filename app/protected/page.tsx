import { redirect } from 'next/navigation'

import { LogoutButton } from '@/components/logout-button'
import { UserAvatar } from '@/components/user-avatar'
import { getProfile } from '@/services/profile'

export default async function ProtectedPage() {
  const profile = await getProfile()
  if (!profile) {
    redirect('/auth/login')
  }

  const displayName = profile.full_name || 'User'

  return (
    <div className="flex h-svh w-full items-center justify-center gap-4">
      <UserAvatar fullName={profile.full_name} avatarUrl={profile.avatar_url} />
      <p>
        Hello <span>{displayName}</span>
      </p>
      <LogoutButton />
    </div>
  )
}
