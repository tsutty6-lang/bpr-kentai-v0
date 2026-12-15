import { AuthForm } from '@/components/auth-form'

export const metadata = { title: 'ログイン | ひとこと日記' }

export default function LoginPage() {
  return <AuthForm mode="login" />
}
