import * as WebBrowser from 'expo-web-browser'
import { useCallback, useEffect, useState } from 'react'
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native'
import { api, supabase, type Account, type Entry } from './lib'
import { colors } from './theme'

const STATUS: Record<string, string> = {
  quota_exceeded: '保存しました。今月の AI コメントは使い切りました。',
  ai_unavailable: '保存しました。AI コメントは準備中です。',
  ai_error: '保存しました。AI コメントは取得できませんでした（回数は消費していません）。',
}

const dateFormatter = new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', weekday: 'short' })

export function DiaryScreen() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [account, setAccount] = useState<Account | null>(null)
  const [body, setBody] = useState('')
  const [pending, setPending] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [list, me] = await Promise.all([
        api<{ entries: Entry[] }>('/api/entries'),
        api<{ account: Account }>('/api/me'),
      ])
      setEntries(list.entries)
      setAccount(me.account)
    } catch (e) {
      setMessage((e as Error).message)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function save() {
    if (!body.trim()) return
    setPending(true)
    setMessage(null)
    try {
      const res = await api<{ commentStatus: string; account: Account }>('/api/entries', {
        method: 'POST',
        body: JSON.stringify({ body }),
      })
      setBody('')
      setAccount(res.account)
      setMessage(STATUS[res.commentStatus] ?? null)
      await load()
    } catch (e) {
      setMessage((e as Error).message)
    } finally {
      setPending(false)
    }
  }

  async function remove(id: string) {
    Alert.alert('削除しますか？', undefined, [
      { text: 'やめる', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          await api(`/api/entries/${id}`, { method: 'DELETE' }).catch(() => null)
          load()
        },
      },
    ])
  }

  async function openBilling() {
    try {
      const kind = account?.plan === 'pro' ? 'portal' : 'checkout'
      const { url } = await api<{ url: string }>(`/api/billing/${kind}`, { method: 'POST' })
      await WebBrowser.openBrowserAsync(url)
      load()
    } catch (e) {
      setMessage((e as Error).message)
    }
  }

  const remaining = account ? Math.max(account.limit - account.used, 0) : null

  return (
    <FlatList
      data={entries}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true)
            await load()
            setRefreshing(false)
          }}
        />
      }
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <View style={styles.headerRow}>
            <Text style={styles.brand}>ひとこと日記</Text>
            <Pressable onPress={() => supabase.auth.signOut()} accessibilityRole="button">
              <Text style={styles.muted}>ログアウト</Text>
            </Pressable>
          </View>
          {account ? (
            <View style={styles.usage}>
              <Text style={styles.ink}>
                今月の AI コメント 残り <Text style={styles.big}>{remaining}</Text> / {account.limit} 回
              </Text>
              <Pressable onPress={openBilling} accessibilityRole="button">
                <Text style={styles.link}>
                  {account.plan === 'pro' ? 'お支払い・解約の管理' : '月500円で月100回まで使えます'}
                </Text>
              </Pressable>
            </View>
          ) : null}
          <View style={styles.card}>
            <Text style={styles.label}>今日のひとこと</Text>
            <TextInput
              value={body}
              onChangeText={setBody}
              multiline
              maxLength={500}
              placeholder="今日あったこと、思ったことを一行でも。"
              placeholderTextColor={colors.muted}
              style={styles.textarea}
              accessibilityLabel="今日のひとこと"
            />
            <Pressable
              style={[styles.button, (pending || !body.trim()) && { opacity: 0.6 }]}
              onPress={save}
              disabled={pending || !body.trim()}
              accessibilityRole="button"
            >
              <Text style={styles.buttonText}>{pending ? 'AI が読んでいます…' : '保存する'}</Text>
            </Pressable>
            {message ? <Text style={styles.muted}>{message}</Text> : null}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <Pressable style={styles.card} onLongPress={() => remove(item.id)} accessibilityHint="長押しで削除">
          <Text style={styles.muted}>{dateFormatter.format(new Date(item.created_at))}</Text>
          <Text style={styles.entryBody}>{item.body}</Text>
          {item.ai_comment ? (
            <View style={styles.comment}>
              <View style={styles.stamp}>
                <Text style={styles.stampText}>AI</Text>
              </View>
              <Text style={styles.commentText}>{item.ai_comment}</Text>
            </View>
          ) : null}
        </Pressable>
      )}
      ListEmptyComponent={<Text style={styles.muted}>まだ日記はありません。</Text>}
    />
  )
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brand: { fontSize: 20, fontWeight: '600', color: colors.ink },
  usage: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 14, gap: 6 },
  ink: { color: colors.ink, fontSize: 14 },
  big: { fontSize: 22, fontWeight: '600' },
  card: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 16, gap: 8 },
  label: { fontSize: 14, fontWeight: '500', color: colors.ink },
  textarea: { minHeight: 96, fontSize: 17, lineHeight: 32, color: colors.ink, textAlignVertical: 'top', borderBottomWidth: 1, borderBottomColor: colors.rule },
  button: { backgroundColor: colors.primary, borderRadius: 6, height: 46, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600' },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 21 },
  link: { color: colors.primary, fontSize: 14, textDecorationLine: 'underline' },
  entryBody: { fontSize: 17, lineHeight: 30, color: colors.ink },
  comment: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  stamp: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: colors.redpen, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] },
  stampText: { color: colors.redpen, fontSize: 11, fontWeight: '700' },
  commentText: { flex: 1, color: colors.redpen, fontSize: 16, lineHeight: 24 },
})
