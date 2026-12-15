'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export function DeleteEntryButton({ id }: { id: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  return (
    <button
      type="button"
      disabled={pending}
      aria-label="この日記を削除"
      className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-50"
      onClick={async () => {
        if (!window.confirm('この日記を削除しますか？')) return
        setPending(true)
        await fetch(`/api/entries/${id}`, { method: 'DELETE' })
        setPending(false)
        router.refresh()
      }}
    >
      <Trash2 className="size-4" aria-hidden="true" />
    </button>
  )
}
