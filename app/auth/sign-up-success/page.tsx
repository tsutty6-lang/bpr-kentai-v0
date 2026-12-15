import Link from 'next/link'

export default function SignUpSuccessPage() {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-6">
      <h1 className="font-serif text-2xl font-semibold">メールを確認してください</h1>
      <p className="leading-relaxed text-muted-foreground">
        登録したメールアドレスに確認リンクを送りました。リンクを開くと日記を書きはじめられます。
      </p>
      <Link href="/auth/login" className="text-sm text-primary underline underline-offset-4">
        ログイン画面へ
      </Link>
    </div>
  )
}
