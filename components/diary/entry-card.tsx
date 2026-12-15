import type { ReactNode } from 'react'

const dateFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
})

export function EntryCard({
  body,
  aiComment,
  createdAt,
  action,
}: {
  body: string
  aiComment: string | null
  createdAt: string
  action?: ReactNode
}) {
  return (
    <article className="rounded-lg border border-border bg-card px-5 py-4">
      <header className="flex items-center justify-between gap-2">
        <time dateTime={createdAt} className="text-sm text-muted-foreground">
          {dateFormatter.format(new Date(createdAt))}
        </time>
        {action}
      </header>
      <p className="ruled-paper mt-1 font-serif text-lg whitespace-pre-wrap break-words">{body}</p>
      {aiComment ? (
        <aside
          aria-label="AI からのひとこと"
          className="mt-3 flex items-start gap-3 font-serif text-redpen"
        >
          <span
            aria-hidden="true"
            className="mt-0.5 flex size-8 shrink-0 -rotate-6 items-center justify-center rounded-full border-2 border-redpen text-xs font-semibold"
          >
            AI
          </span>
          <p className="-rotate-1 text-base leading-relaxed text-pretty">{aiComment}</p>
        </aside>
      ) : null}
    </article>
  )
}
