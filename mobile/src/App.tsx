import type { Session } from '@supabase/supabase-js'
import { StatusBar } from 'expo-status-bar'
import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Platform, SafeAreaView, StyleSheet, Text, View } from 'react-native'
import { DiaryScreen } from './DiaryScreen'
import { LoginScreen } from './LoginScreen'
import { isConfigured, supabase } from './lib'
import { colors } from './theme'

export default function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!isConfigured) return setReady(true)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {!isConfigured ? (
          <View style={styles.center}>
            <Text style={styles.notice}>
              mobile/.env に EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_ANON_KEY / EXPO_PUBLIC_API_URL
              を設定してください。
            </Text>
          </View>
        ) : !ready ? null : session ? (
          <DiaryScreen />
        ) : (
          <View style={styles.center}>
            <LoginScreen />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  center: { flex: 1, justifyContent: 'center', padding: 16 },
  notice: { color: colors.redpen, fontSize: 15, lineHeight: 23 },
})
