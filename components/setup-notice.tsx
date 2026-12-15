export function SetupNotice() {
  return (
    <div role="status" className="rounded-lg border border-dashed border-redpen/50 bg-card p-4 text-sm leading-relaxed">
      <p className="font-medium text-redpen">準備中: Supabase の設定がまだです</p>
      <p className="mt-1 text-muted-foreground text-pretty">
        <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> と{' '}
        <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{' '}
        を設定すると、ログインと日記の保存が使えるようになります（設定項目は{' '}
        <code className="font-mono">.env.example</code> を参照）。
      </p>
    </div>
  )
}
