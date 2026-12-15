import Link from 'next/link'

export default function AuthErrorPage() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-6">
      <h1 className="font-serif text-2xl font-semibold">ログインできませんでした</h1>
      <p className="leading-relaxed text-muted-foreground">
        リンクの有効期限が切れているか、すでに使われています。もう一度お試しください。
      </p>
      <Link href="/auth/login" className="text-sm text-primary underline underline-offset-4">
        ログイン画面へ
      </Link>
    </div>
  )
}
