'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export function SignOutButton() {
  const router = useRouter()
  return (
    <button
      type="button"
      className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4"
      onClick={async () => {
        await createClient().auth.signOut()
        router.push('/')
        router.refresh()
      }}
    >
      ログアウト
    </button>
  )
}
