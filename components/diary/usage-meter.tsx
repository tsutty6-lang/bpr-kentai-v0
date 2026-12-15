import Link from 'next/link'
import type { Account } from '@/lib/diary'

export function UsageMeter({ account }: { account: Account }) {
  const remaining = Math.max(account.limit - account.used, 0)
  const percent = Math.min((account.used / account.limit) * 100, 100)

  return (
    <section aria-labelledby="usage-heading" className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="usage-heading" className="text-sm font-medium">
          今月の AI コメント
        </h2>
        <span className="text-xs text-muted-foreground">
          {account.plan === 'pro' ? 'プラスプラン' : '無料プラン'}
        </span>
      </div>
      <p className="text-sm">
        残り <span className="font-serif text-2xl font-semibold">{remaining}</span> 回
        <span className="text-muted-foreground">
          {' '}
          / {account.limit} 回
        </span>
      </p>
      <div
        role="progressbar"
        aria-label="今月の利用回数"
        aria-valuemin={0}
        aria-valuemax={account.limit}
        aria-valuenow={account.used}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      {account.plan === 'free' ? (
        <Link href="/plan" className="text-sm text-primary underline underline-offset-4">
          月500円で月100回まで使えます
        </Link>
      ) : null}
    </section>
  )
}
