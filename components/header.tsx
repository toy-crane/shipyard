'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PlusIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { createClient } from '@/lib/supabase/client'

function getInitials(name: string | null): string {
  if (!name) return 'U'
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

interface HeaderProps {
  user: {
    id: string
    full_name: string | null
    avatar_url: string | null
  } | null
}

export function Header({ user }: HeaderProps) {
  const router = useRouter()

  const handleRegisterClick = () => {
    if (!user) {
      router.push('/auth/login')
    } else {
      router.push('/projects/new')
    }
  }

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/auth/login')
    router.refresh()
  }

  return (
    <header className="border-b">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex flex-col">
          <span className="text-xl font-bold">Shipyard</span>
          <span className="text-xs text-muted-foreground">Claude Code로 만든 프로젝트 자랑하기</span>
        </Link>

        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={handleRegisterClick}>
            <PlusIcon data-icon="inline-start" />
            프로젝트 등록
          </Button>

          {user && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button aria-label="사용자 메뉴">
                  <Avatar className="size-8 cursor-pointer">
                    <AvatarImage src={user.avatar_url ?? undefined} alt={user.full_name ?? '사용자'} />
                    <AvatarFallback>{getInitials(user.full_name)}</AvatarFallback>
                  </Avatar>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/my">마이페이지</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>
                  로그아웃
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  )
}
