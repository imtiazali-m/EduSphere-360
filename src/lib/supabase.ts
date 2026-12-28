import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

const rememberPreferenceKey = 'gidc-auth-remember'

/**
 * Supabase session persistence follows the actual Remember me choice:
 * localStorage survives browser restarts; sessionStorage ends with the tab session.
 * The preference itself is not an authentication credential.
 */
export function setAuthRememberPreference(remember: boolean) {
  try {
    window.localStorage.setItem(rememberPreferenceKey, remember ? 'true' : 'false')
  } catch {
    // Browser storage may be restricted. Supabase still receives its normal auth result.
  }
}

const authStorage = {
  getItem(key: string): string | null {
    try {
      return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem(key: string, value: string): void {
    try {
      const remember = window.localStorage.getItem(rememberPreferenceKey) !== 'false'
      if (remember) {
        window.localStorage.setItem(key, value)
        window.sessionStorage.removeItem(key)
      } else {
        window.sessionStorage.setItem(key, value)
        window.localStorage.removeItem(key)
      }
    } catch {
      // Keep the SDK's session handling resilient in browsers with restricted storage.
    }
  },
  removeItem(key: string): void {
    try { window.localStorage.removeItem(key) } catch { /* no-op */ }
    try { window.sessionStorage.removeItem(key) } catch { /* no-op */ }
  },
}

export const cloudConfigured = Boolean(url && key && !url.includes('YOUR_PROJECT_REF') && !key.includes('REPLACE_ME'))
export const supabase: SupabaseClient | null = cloudConfigured
  ? createClient(url!, key!, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        storage: authStorage,
      },
    })
  : null
