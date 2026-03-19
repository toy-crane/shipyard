'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const SORT_OPTIONS = [
  { value: 'latest', label: '최신순' },
  { value: 'upvotes', label: '업보트순' },
  { value: 'comments', label: '댓글 많은 순' },
] as const

export function SortTabs({ current }: { current: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('sort', value)
    router.push(`/?${params.toString()}`)
  }

  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-sm text-muted-foreground">정렬:</span>
      <Tabs value={current} onValueChange={handleChange}>
        <TabsList>
          {SORT_OPTIONS.map((opt) => (
            <TabsTrigger key={opt.value} value={opt.value}>
              {opt.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  )
}
