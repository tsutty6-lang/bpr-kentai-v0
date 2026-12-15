'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { isSupabaseConfigured } from '@/lib/env'
import { createClient } from '@/lib/supabase/client'

type Mode = 'login' | 'sign-up'

function friendlyError(mode: Mode, code: string | undefined, status: number | undefined) {
  if (code === 'email_not_confirmed') return 'メールアドレスの確認がまだです。届いたメールのリンクを開いてください。'
  if (code === 'weak_password') return 'パスワードが弱すぎます。もっと長く、推測されにくいものにしてください。'
  if (status === 429 || code?.startsWith('over_')) return '試行回数が多すぎます。しばらく待ってからお試しください。'
  if (mode === 'login' && code === 'invalid_credentials') return 'メールアドレスかパスワードが正しくありません。'
  if (mode === 'sign-up' && code === 'user_already_exists') return '登録を完了できませんでした。ログインをお試しください。'
  return '予期しないエラーが起きました。時間をおいてお試しください。'
}

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)
    const supabase = createClient()
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) return setError(friendlyError(mode, error.code, error.status))
        router.push('/diary')
        router.refresh()
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
          },
        })
        if (error) return setError(friendlyError(mode, error.code, error.status))
        router.push('/auth/sign-up-success')
      }
    } finally {
      setPending(false)
    }
  }

  const isLogin = mode === 'login'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-lg border border-border bg-card p-6">
      <h1 className="font-serif text-2xl font-semibold">{isLogin ? 'ログイン' : 'アカウント作成'}</h1>
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-medium">
          メールアドレス
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11 rounded-md border border-input bg-background px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-sm font-medium">
          パスワード
        </label>
        <input
          id="password"
          type="password"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          required
          minLength={isLogin ? undefined : 8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby={isLogin ? undefined : 'password-hint'}
          className="h-11 rounded-md border border-input bg-background px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        {!isLogin ? (
          <p id="password-hint" className="text-xs text-muted-foreground">
            8文字以上
          </p>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={pending || !isSupabaseConfigured}>
        {pending ? '送信しています…' : isLogin ? 'ログイン' : '登録する'}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {isLogin ? (
          <>
            はじめての方は{' '}
            <Link href="/auth/sign-up" className="text-primary underline underline-offset-4">
              アカウント作成
            </Link>
          </>
        ) : (
          <>
            登録済みの方は{' '}
            <Link href="/auth/login" className="text-primary underline underline-offset-4">
              ログイン
            </Link>
          </>
        )}
      </p>
    </form>
  )
}
