import { useContext } from 'react'
import { AuthContext, type AuthContextValue } from '../context/authContext'

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  // Provider unutilsa jimgina null bilan ishlamasdan, darhol tushunarli xato beramiz
  if (!context) {
    throw new Error('useAuth faqat <AuthProvider> ichida ishlatiladi')
  }
  return context
}
