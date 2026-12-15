import Link from 'next/link'
import { SignOutButton } from '@/components/sign-out-button'

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link href={signedIn ? '/diary' : '/'} className="font-serif text-xl font-semibold">
          ひとこと日記
        </Link>
        <nav aria-label="メイン" className="flex items-center gap-4 text-sm">
          {signedIn ? (
            <>
              <Link href="/diary" className="hover:underline underline-offset-4">
                日記
              </Link>
              <Link href="/plan" className="hover:underline underline-offset-4">
                プラン
              </Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/auth/login" className="hover:underline underline-offset-4">
                ログイン
              </Link>
              <Link
                href="/auth/sign-up"
                className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground hover:bg-primary/90"
              >
                はじめる
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
