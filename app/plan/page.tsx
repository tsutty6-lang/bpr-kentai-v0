import { redirect } from 'next/navigation'
import { PlanAction } from '@/components/plan/plan-action'
import { SetupNotice } from '@/components/setup-notice'
import { SiteHeader } from '@/components/site-header'
import { getAccount } from '@/lib/diary'
import { isSupabaseConfigured } from '@/lib/env'
import { FREE_MONTHLY_LIMIT, PRO_MONTHLY_LIMIT, PRO_PRICE_JPY } from '@/lib/plans'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: 'プラン | ひとこと日記' }

const periodFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})

export default async function PlanPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>
}) {
  if (!isSupabaseConfigured) {
    return (
      <>
        <SiteHeader signedIn={false} />
        <main className="mx-auto max-w-3xl px-4 py-10">
          <SetupNotice />
        </main>
      </>
    )
  }

  const supabase = await createClient()
  const { data } = await supabase.auth.getUser()
  if (!data.user) redirect('/auth/login')

  const [{ checkout }, account] = await Promise.all([searchParams, getAccount(supabase, data.user.id)])
  const isPro = account.plan === 'pro'

  return (
    <>
      <SiteHeader signedIn />
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
        <h1 className="font-serif text-2xl font-semibold">プラン</h1>

        {checkout === 'success' && !isPro ? (
          <p role="status" className="rounded-lg bg-secondary p-3 text-sm">
            お支払いを確認しています。反映まで少し時間がかかることがあります。
          </p>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2">
          <section
            aria-labelledby="free-heading"
            className="flex flex-col gap-3 rounded-lg border border-border bg-card p-5"
          >
            <h2 id="free-heading" className="text-sm font-medium text-muted-foreground">
              無料プラン
            </h2>
            <p className="font-serif text-3xl font-semibold">¥0</p>
            <p className="text-sm leading-relaxed">
              日記は何件でも保存できます。AI コメントは月 {FREE_MONTHLY_LIMIT} 回まで。
            </p>
            {!isPro ? <p className="mt-auto text-sm text-muted-foreground">ご利用中</p> : null}
          </section>

          <section
            aria-labelledby="pro-heading"
            className="flex flex-col gap-3 rounded-lg border-2 border-primary bg-card p-5"
          >
            <h2 id="pro-heading" className="text-sm font-medium text-primary">
              プラスプラン
            </h2>
            <p className="font-serif text-3xl font-semibold">
              ¥{PRO_PRICE_JPY}
              <span className="text-base font-normal text-muted-foreground"> / 月</span>
            </p>
            <p className="text-sm leading-relaxed">
              AI コメントが月 {PRO_MONTHLY_LIMIT} 回まで。毎日書いても足ります。
            </p>
            <div className="mt-auto pt-2">
              {isPro ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm">
                    ご利用中
                    {account.currentPeriodEnd
                      ? `（次回更新 ${periodFormatter.format(new Date(account.currentPeriodEnd))}）`
                      : ''}
                  </p>
                  <PlanAction kind="portal" />
                </div>
              ) : (
                <PlanAction kind="checkout" />
              )}
            </div>
          </section>
        </div>

        <p className="text-sm text-muted-foreground">
          今月は {account.used} / {account.limit} 回使いました。回数は毎月1日（日本時間）にリセットされます。
        </p>
      </main>
    </>
  )
}
