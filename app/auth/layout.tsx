import { SetupNotice } from '@/components/setup-notice'
import { SiteHeader } from '@/components/site-header'
import { isSupabaseConfigured } from '@/lib/env'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader signedIn={false} />
      <main className="mx-auto flex max-w-sm flex-col gap-4 px-4 py-12">
        {!isSupabaseConfigured ? <SetupNotice /> : null}
        {children}
      </main>
    </>
  )
}
