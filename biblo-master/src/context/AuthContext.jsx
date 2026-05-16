import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from 'react'
import { authAPI } from '../api/client'

const AuthContext = createContext(null)

const STORAGE_KEY = 'biblio_auth_user'
const TOKEN_KEY = 'biblio_token'

function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = getStoredUser()
    const token = localStorage.getItem(TOKEN_KEY)

    if (stored && token) {
      authAPI.me()
        .then((u) => {
          setUser(u)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
        })
        .catch(() => {
          localStorage.removeItem(STORAGE_KEY)
          localStorage.removeItem(TOKEN_KEY)
          setUser(null)
        })
        .finally(() => setIsLoading(false))
    } else {
      setIsLoading(false)
    }
  }, [])

  const login = useCallback(async (username, password) => {
    try {
      const { user: authUser, token } = await authAPI.login(username, password)

      localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser))
      localStorage.setItem(TOKEN_KEY, token)
      setUser(authUser)

      return true
    } catch (err) {
      const message = err.response?.data?.error || 'Error al iniciar sesión'
      return { error: message }
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(TOKEN_KEY)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAdmin: user?.role === 'admin',
        isLoading
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    )
  }

  return context
}

// ── Helper functions exported for use in pages ────────────
export async function createUserAccount(username, password, fullName, role = 'user') {
  try {
    await authAPI.register(username, password, fullName, role)
    return true
  } catch (err) {
    const message = err.response?.data?.error || 'Error al crear cuenta'
    return { error: message }
  }
}

export async function getAllAccounts() {
  try {
    return await authAPI.getAccounts()
  } catch {
    return []
  }
}

export async function deleteAccount(id) {
  try {
    await authAPI.deleteAccount(id)
    return true
  } catch {
    return false
  }
}
