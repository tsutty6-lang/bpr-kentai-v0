import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { supabase } from './lib'
import { colors } from './theme'

function friendly(code?: string, status?: number) {
  if (code === 'email_not_confirmed') return 'メールアドレスの確認がまだです。届いたメールのリンクを開いてください。'
  if (code === 'weak_password') return 'パスワードが弱すぎます。'
  if (status === 429 || code?.startsWith('over_')) return '試行回数が多すぎます。しばらく待ってください。'
  if (code === 'invalid_credentials') return 'メールアドレスかパスワードが正しくありません。'
  return '処理できませんでした。時間をおいてお試しください。'
}

export function LoginScreen() {
  const [mode, setMode] = useState<'login' | 'sign-up'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function submit() {
    setPending(true)
    setMessage(null)
    const { error } =
      mode === 'login'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password })
    setPending(false)
    if (error) return setMessage(friendly(error.code, error.status))
    if (mode === 'sign-up') setMessage('確認メールを送りました。リンクを開いてからログインしてください。')
  }

  return (
    <View style={styles.box}>
      <Text style={styles.title}>{mode === 'login' ? 'ログイン' : 'アカウント作成'}</Text>
      <Text style={styles.label}>メールアドレス</Text>
      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        accessibilityLabel="メールアドレス"
      />
      <Text style={styles.label}>パスワード</Text>
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete={mode === 'login' ? 'password' : 'new-password'}
        accessibilityLabel="パスワード"
      />
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <Pressable
        style={[styles.button, pending && { opacity: 0.6 }]}
        onPress={submit}
        disabled={pending || !email || !password}
        accessibilityRole="button"
      >
        <Text style={styles.buttonText}>{pending ? '送信しています…' : mode === 'login' ? 'ログイン' : '登録する'}</Text>
      </Pressable>
      <Pressable onPress={() => setMode(mode === 'login' ? 'sign-up' : 'login')} accessibilityRole="button">
        <Text style={styles.link}>{mode === 'login' ? 'はじめての方はアカウント作成' : '登録済みの方はログイン'}</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 20, gap: 8 },
  title: { fontSize: 22, fontWeight: '600', color: colors.ink, marginBottom: 8 },
  label: { fontSize: 14, color: colors.ink, marginTop: 4 },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 12, height: 44, color: colors.ink, backgroundColor: colors.paper },
  message: { color: colors.redpen, fontSize: 14, lineHeight: 21 },
  button: { backgroundColor: colors.primary, borderRadius: 6, height: 46, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  buttonText: { color: colors.onPrimary, fontSize: 16, fontWeight: '600' },
  link: { color: colors.primary, textAlign: 'center', marginTop: 8, textDecorationLine: 'underline' },
})
