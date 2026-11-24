import { useContext } from 'react'
import { AuthContext } from '../context/authContext.js'

/** { signedIn, loginError, clearLoginError, startLogin(provider), completeLogin(hash), startEmail(email), verifyEmail(email, code), signOut() } */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
