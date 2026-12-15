'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

const MAX = 500

const STATUS_MESSAGES: Record<string, string> = {
  quota_exceeded: '保存しました。今月の AI コメントの回数は使い切りました。',
  ai_unavailable: '保存しました。AI コメントは準備中です。',
  ai_error: '保存しました。AI コメントは取得できませんでした（回数は消費していません）。',
}

export function Composer() {
  const router = useRouter()
  const [body, setBody] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState<{ tone: 'info' | 'error'; text: string } | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!body.trim() || pending) return
    setPending(true)
    setMessage(null)
    try {
      const res = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setMessage({ tone: 'error', text: data.error ?? '保存できませんでした' })
        return
      }
      setBody('')
      const statusText = STATUS_MESSAGES[data.commentStatus as string]
      if (statusText) setMessage({ tone: 'info', text: statusText })
      router.refresh()
    } catch {
      setMessage({ tone: 'error', text: '通信に失敗しました。もう一度お試しください。' })
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5">
      <label htmlFor="diary-body" className="text-sm font-medium">
        今日のひとこと
      </label>
      <textarea
        id="diary-body"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            e.currentTarget.form?.requestSubmit()
          }
        }}
        maxLength={MAX}
        rows={3}
        placeholder="今日あったこと、思ったことを一行でも。"
        className="ruled-paper w-full resize-none bg-transparent font-serif text-lg outline-none placeholder:text-muted-foreground/70"
      />
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {body.length} / {MAX}
        </span>
        <Button type="submit" size="lg" className="px-5" disabled={pending || !body.trim()}>
          {pending ? 'AI が読んでいます…' : '保存する'}
        </Button>
      </div>
      {message ? (
        <p
          role={message.tone === 'error' ? 'alert' : 'status'}
          className={message.tone === 'error' ? 'text-sm text-destructive' : 'text-sm text-muted-foreground'}
        >
          {message.text}
        </p>
      ) : null}
    </form>
  )
}
