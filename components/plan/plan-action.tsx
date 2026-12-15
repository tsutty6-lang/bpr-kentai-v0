'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function PlanAction({ kind }: { kind: 'checkout' | 'portal' }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function go() {
    setPending(true)
    setError(null)
    try {
      const res = await fetch(`/api/billing/${kind}`, { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.url) {
        setError(data.error ?? 'うまくいきませんでした')
        return
      }
      if (window.self !== window.top) window.open(data.url, '_blank', 'noopener')
      else window.location.href = data.url
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button size="lg" variant={kind === 'checkout' ? 'default' : 'outline'} onClick={go} disabled={pending}>
        {pending ? '移動しています…' : kind === 'checkout' ? 'プラスプランに加入する' : 'お支払い・解約の管理'}
      </Button>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
