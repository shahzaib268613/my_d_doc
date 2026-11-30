import { User } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

type Props = {
  src?: string | null
  initials?: string
  alt?: string
  className?: string
  textClassName?: string
}

/** Circular avatar with image fallback to initials. */
export function ProfileAvatar({
  src,
  initials,
  alt = '',
  className,
  textClassName,
}: Props) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={cn(
          'size-10 shrink-0 rounded-full object-cover ring-1 ring-border',
          className,
        )}
      />
    )
  }

  return (
    <span
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-soft text-sm font-bold text-primary ring-1 ring-border',
        className,
        textClassName,
      )}
      aria-hidden={alt ? undefined : true}
      aria-label={alt || undefined}
    >
      {initials || <User className="size-4" aria-hidden="true" />}
    </span>
  )
}
