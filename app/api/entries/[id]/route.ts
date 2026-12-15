import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getAuthedContext } from '@/lib/auth'

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const ctx = await getAuthedContext(request)
  if (!ctx) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const { id } = await params
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: 'not_found' }, { status: 404 })
  }

  const { error } = await ctx.supabase.from('entries').delete().eq('id', id)
  if (error) return NextResponse.json({ error: '削除できませんでした' }, { status: 500 })
  return new NextResponse(null, { status: 204 })
}
