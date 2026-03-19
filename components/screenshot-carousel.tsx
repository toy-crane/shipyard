'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { isLocalUrl } from '@/lib/utils'
import { type CarouselApi } from '@/components/ui/carousel'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { cn } from '@/lib/utils'

interface ScreenshotCarouselProps {
  urls: string[]
  title: string
}

export function ScreenshotCarousel({ urls, title }: ScreenshotCarouselProps) {
  const [api, setApi] = useState<CarouselApi>()
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!api) return
    api.on('select', () => {
      setCurrent(api.selectedScrollSnap())
    })
  }, [api])

  if (urls.length === 0) {
    return (
      <div className="border rounded-lg h-64 flex items-center justify-center bg-muted mb-4">
        <span className="text-muted-foreground text-sm">스크린샷 없음</span>
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-hidden mb-4">
      <Carousel setApi={setApi} className="w-full">
        <CarouselContent>
          {urls.map((url, i) => (
            <CarouselItem key={i}>
              <div className="h-64 relative p-4">
                <Image
                  src={url}
                  alt={`${title} 스크린샷 ${i + 1}`}
                  fill
                  className="object-contain"
                  unoptimized={isLocalUrl(url)}
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        {urls.length > 1 && (
          <>
            <CarouselPrevious className="left-2" />
            <CarouselNext className="right-2" />
          </>
        )}
      </Carousel>

      {/* Thumbnail indicators */}
      {urls.length > 1 && (
        <div className="flex gap-2 p-3 justify-center">
          {urls.map((url, i) => (
            <button
              key={i}
              onClick={() => api?.scrollTo(i)}
              aria-label={`스크린샷 ${i + 1}`}
              className={cn(
                'rounded overflow-hidden border-2 transition-colors',
                i === current ? 'border-primary' : 'border-transparent'
              )}
              style={{ width: 48, height: 32 }}
            >
              <Image
                src={url}
                alt=""
                width={48}
                height={32}
                className="w-full h-full object-cover"
                unoptimized={isLocalUrl(url)}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
