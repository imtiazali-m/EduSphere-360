import { supabase } from './supabase'

export type PortalAccessAction = Record<string, unknown> & { action: string }

export async function invokePortalAccess<T = Record<string, unknown>>(body: PortalAccessAction): Promise<T> {
  if (!supabase) throw new Error('The college cloud service is not configured. Please contact the college office.')
  const { data, error } = await supabase.functions.invoke('portal-access', { body })
  if (error) {
    const detail = data && typeof data === 'object' && 'error' in data ? String((data as {error:unknown}).error) : ''
    throw new Error(detail || error.message || 'The portal access service could not complete this request.')
  }
  if (data && typeof data === 'object' && 'error' in data && (data as {error:unknown}).error) {
    throw new Error(String((data as {error:unknown}).error))
  }
  return data as T
}
