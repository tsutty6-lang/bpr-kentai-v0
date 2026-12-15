import { redirect } from 'next/navigation'
import { Composer } from '@/components/diary/composer'
import { DeleteEntryButton } from '@/components/diary/delete-entry-button'
import { EntryCard } from '@/components/diary/entry-card'
import { UsageMeter } from '@/components/diary/usage-meter'
import { SetupNotice } from '@/components/setup-notice'
import { SiteHeader } from '@/components/site-header'
import { getAccount, listEntries } from '@/lib/diary'
import { isSupabaseConfigured } from '@/lib/env'
import { createClient } from '@/lib/supabase/server'

export const metadata = { title: '日記 | ひとこと日記' }

export default async function DiaryPage() {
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

  const [entries, account] = await Promise.all([
    listEntries(supabase),
    getAccount(supabase, data.user.id),
  ])

  return (
    <>
      <SiteHeader signedIn />
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 md:flex-row md:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <Composer />
          <section aria-labelledby="entries-heading" className="flex flex-col gap-4">
            <h2 id="entries-heading" className="font-serif text-lg font-semibold">
              これまでの日記
            </h2>
            {entries.length === 0 ? (
              <p className="text-sm text-muted-foreground">まだ日記はありません。最初のひとことを書いてみましょう。</p>
            ) : (
              entries.map((entry) => (
                <EntryCard
                  key={entry.id}
                  body={entry.body}
                  aiComment={entry.ai_comment}
                  createdAt={entry.created_at}
                  action={<DeleteEntryButton id={entry.id} />}
                />
              ))
            )}
          </section>
        </div>
        <aside className="md:sticky md:top-6 md:w-56">
          <UsageMeter account={account} />
        </aside>
      </main>
    </>
  )
}
