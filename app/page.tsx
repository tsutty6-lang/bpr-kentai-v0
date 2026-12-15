import Link from 'next/link'
import { redirect } from 'next/navigation'
import { EntryCard } from '@/components/diary/entry-card'
import { SetupNotice } from '@/components/setup-notice'
import { SiteHeader } from '@/components/site-header'
import { isSupabaseConfigured } from '@/lib/env'
import { FREE_MONTHLY_LIMIT, PRO_MONTHLY_LIMIT, PRO_PRICE_JPY } from '@/lib/plans'
import { createClient } from '@/lib/supabase/server'

export default async function HomePage() {
  if (isSupabaseConfigured) {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    if (data.user) redirect('/diary')
  }

  return (
    <>
      <SiteHeader signedIn={false} />
      <main className="mx-auto flex max-w-3xl flex-col gap-12 px-4 py-12 md:py-20">
        {!isSupabaseConfigured ? <SetupNotice /> : null}

        <section className="flex flex-col gap-10 md:flex-row md:items-center">
          <div className="flex flex-1 flex-col gap-5">
            <h1 className="font-serif text-4xl font-semibold leading-tight text-balance md:text-5xl">
              一行だけ書く。
              <br />
              ひとこと、返ってくる。
            </h1>
            <p className="leading-relaxed text-muted-foreground text-pretty">
              ひとこと日記は、その日のことを短く残すための日記帳です。保存すると AI
              が赤ペンで一言コメントを添えてくれます。ブラウザでも、スマホアプリでも。
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/auth/sign-up"
                className="rounded-md bg-primary px-5 py-2.5 font-medium text-primary-foreground hover:bg-primary/90"
              >
                無料ではじめる
              </Link>
              <Link href="/auth/login" className="text-sm underline underline-offset-4">
                ログインはこちら
              </Link>
            </div>
          </div>
          <div className="flex-1 md:rotate-1">
            <EntryCard
              body={'雨だったけど、帰り道のパン屋さんで焼きたてのメロンパンを買えた。'}
              aiComment="雨の日のごほうび、最高ですね。"
              createdAt="2026-12-15T09:00:00+09:00"
            />
          </div>
        </section>

        <section aria-labelledby="pricing-heading" className="flex flex-col gap-4">
          <h2 id="pricing-heading" className="font-serif text-xl font-semibold">
            料金
          </h2>
          <dl className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
            <div className="flex flex-col gap-1 bg-card p-5">
              <dt className="text-sm text-muted-foreground">無料</dt>
              <dd className="leading-relaxed">AI コメント 月 {FREE_MONTHLY_LIMIT} 回まで</dd>
            </div>
            <div className="flex flex-col gap-1 bg-card p-5">
              <dt className="text-sm text-primary">プラス 月 {PRO_PRICE_JPY} 円</dt>
              <dd className="leading-relaxed">AI コメント 月 {PRO_MONTHLY_LIMIT} 回まで</dd>
            </div>
          </dl>
        </section>
      </main>
    </>
  )
}
