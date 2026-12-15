import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getAuthedContext } from '@/lib/auth'
import { createEntryWithComment, getAccount, listEntries } from '@/lib/diary'

const createSchema = z.object({
  body: z.string().trim().min(1, '日記を入力してください').max(500, '500文字以内で書いてください'),
})

export async function GET(request: Request) {
  const ctx = await getAuthedContext(request)
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  try {
    const entries = await listEntries(ctx.supabase)
    return NextResponse.json({ entries })
  } catch (err) {
    console.error('listEntries failed', err)
    return NextResponse.json({ error: '日記を読み込めませんでした' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const ctx = await getAuthedContext(request)
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const parsed = createSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? '入力内容が正しくありません' },
      { status: 400 },
    )
  }

  try {
    const result = await createEntryWithComment(ctx.supabase, ctx.user.id, parsed.data.body)
    const account = await getAccount(ctx.supabase, ctx.user.id)
    return NextResponse.json({ ...result, account }, { status: 201 })
  } catch (err) {
    console.error('createEntry failed', err)
    return NextResponse.json({ error: '保存できませんでした' }, { status: 500 })
  }
}
