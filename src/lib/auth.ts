import type { AppRole, AppUser } from './types'
import { setAuthRememberPreference, supabase } from './supabase'

export async function getCloudUserContext(userId: string): Promise<AppUser> {
  if (!supabase) throw new Error('Cloud mode is not configured. Add the Supabase URL and publishable key to .env.local.')
  const [{ data: profile, error: profileError }, { data: authData }] = await Promise.all([
    supabase.from('profiles').select('full_name,email').eq('id', userId).maybeSingle(),
    supabase.auth.getUser(),
  ])
  if (profileError) throw profileError
  let { data: membership, error: membershipError } = await supabase
    .from('memberships').select('institution_id,role,status,institutions(name,institution_type)')
    .eq('user_id', userId).in('status', ['active','invited','suspended']).limit(1).maybeSingle()
  if (membershipError) throw membershipError

  // Public role access is granted only after email verification and server-side invitation checks.
  const pendingRegistration = authData.user?.user_metadata?.portal_registration
  if (!membership && pendingRegistration && typeof pendingRegistration === 'object') {
    const { data: submitted, error: submitError } = await supabase.functions.invoke('portal-access', {
      body: { action: 'submit_request', registration: pendingRegistration },
    })
    if (!submitError && submitted?.success === true) {
      const result = await supabase.from('memberships')
        .select('institution_id,role,status,institutions(name,institution_type)')
        .eq('user_id', userId).in('status', ['active','invited','suspended']).limit(1).maybeSingle()
      membership = result.data
      membershipError = result.error
      if (membershipError) throw membershipError
    }

    // Keep a verified but not-yet-linked identity in a restricted registration-only
    // state. It receives no institution membership and cannot open the dashboard.
    // This allows the applicant to correct an expired invitation or mistyped detail
    // without creating a second Auth identity or revealing whether a student exists.
    if (!membership) {
      const registration = pendingRegistration as Record<string, unknown>
      const role: AppRole = registration.requestType === 'parent' ? 'parent' : 'student'
      return {
        id: userId,
        email: authData.user?.email ?? profile?.email ?? '',
        fullName: String(registration.applicantFullName ?? profile?.full_name ?? 'Portal applicant'),
        role,
        institutionId: '',
        institutionName: 'Government Islamia Degree College Badin',
        institutionType: 'college',
        linkedStudentId: null,
        linkedStudentIds: [],
        membershipStatus: 'invited',
        unlinkedRegistration: true,
        customAccessConfigured: false,
        customRolePermissions: {},
        customRoleScopes: [],
      }
    }
  }
  if (!membership) {
    // An authenticated identity without a college membership may enter only the
    // registration-only state. It receives no institution role access; the server
    // still requires a verified email, a one-use college invitation and an exact
    // match to the existing approved admission before creating an invited member.
    return {
      id: userId,
      email: authData.user?.email ?? profile?.email ?? '',
      fullName: profile?.full_name ?? String(authData.user?.user_metadata?.full_name ?? 'Portal applicant'),
      role: 'student',
      institutionId: '',
      institutionName: 'Government Islamia Degree College Badin',
      institutionType: 'college',
      linkedStudentId: null,
      linkedStudentIds: [],
      membershipStatus: 'invited',
      unlinkedRegistration: true,
      customAccessConfigured: false,
      customRolePermissions: {},
      customRoleScopes: [],
    }
  }
  const institution = membership.institutions as unknown as { name: string; institution_type?: string } | null
  const role = membership.role as AppRole

  const { data: assignmentRows, error: assignmentsError } = await supabase
    .from('institution_user_role_assignments')
    .select('role_profile_id,status,starts_at,ends_at,campus_id,department_id')
    .eq('institution_id', membership.institution_id)
    .eq('user_id', userId)
  if (assignmentsError) throw assignmentsError
  const customAccessConfigured = (assignmentRows ?? []).length > 0
  const now = Date.now()
  const activeAssignments = (assignmentRows ?? []).filter(row =>
    row.status === 'active' &&
    new Date(row.starts_at).getTime() <= now &&
    (!row.ends_at || new Date(row.ends_at).getTime() > now)
  )
  const profileIds = Array.from(new Set(activeAssignments.map(row => row.role_profile_id)))
  let customRolePermissions: Record<string, string[]> = {}
  if (customAccessConfigured && profileIds.length) {
    const { data: roleProfiles, error: roleProfilesError } = await supabase
      .from('institution_role_profiles')
      .select('id,base_role,module_permissions,is_active')
      .eq('institution_id', membership.institution_id)
      .in('id', profileIds)
      .eq('is_active', true)
    if (roleProfilesError) throw roleProfilesError
    for (const roleProfile of roleProfiles ?? []) {
      if (roleProfile.base_role !== role) continue
      const grants = roleProfile.module_permissions as Record<string, unknown>
      for (const [moduleKey, actions] of Object.entries(grants ?? {})) {
        if (!Array.isArray(actions)) continue
        const allowed = actions.filter((action): action is string =>
          ['view','create','edit','delete','approve','publish'].includes(String(action))
        )
        customRolePermissions[moduleKey] = Array.from(new Set([...(customRolePermissions[moduleKey] ?? []), ...allowed]))
      }
    }
  }

  let linkedStudentIds: string[] = []
  if (role === 'student') {
    const { data: student } = await supabase.from('students').select('id').eq('user_id', userId).eq('institution_id', membership.institution_id).maybeSingle()
    linkedStudentIds = student?.id ? [student.id] : []
  } else if (role === 'parent') {
    const { data: guardianLinks } = await supabase.from('student_guardians').select('student_id')
      .eq('parent_user_id', userId).eq('institution_id', membership.institution_id)
    linkedStudentIds = Array.from(new Set((guardianLinks ?? []).map(row => String(row.student_id))))
  }
  const linkedStudentId = linkedStudentIds[0] ?? null
  const unlinkedPortalRegistration = ['parent','student'].includes(role) && membership.status === 'suspended' && linkedStudentIds.length === 0
  return {
    id: userId,
    email: authData.user?.email ?? profile?.email ?? '',
    fullName: profile?.full_name ?? 'User',
    role,
    institutionId: membership.institution_id,
    institutionName: institution?.name ?? 'Institution',
    institutionType: institution?.institution_type ?? undefined,
    linkedStudentId,
    linkedStudentIds,
    membershipStatus: membership.status as 'active' | 'invited' | 'suspended',
    unlinkedRegistration: unlinkedPortalRegistration,
    customAccessConfigured,
    customRolePermissions,
    customRoleScopes: activeAssignments.map(row => ({ campusId: row.campus_id, departmentId: row.department_id })),
  }
}

export async function cloudSignIn(email: string, password: string, rememberMe = true) {
  if (!supabase) throw new Error('Cloud mode is not configured. Add your Supabase settings first.')
  setAuthRememberPreference(rememberMe)
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password })
  if (error) {
    const message = `${error.message} ${'code' in error ? String(error.code ?? '') : ''}`.toLowerCase()
    if (message.includes('email not confirmed') || message.includes('email_not_confirmed')) {
      throw new Error('Please verify your email before logging in. Open the confirmation email we sent after registration, then return here to sign in.')
    }
    throw error
  }
  if (!data.user) throw new Error('Sign-in did not return a user.')
  try {
    return await getCloudUserContext(data.user.id)
  } catch (error) {
    await supabase.auth.signOut()
    throw error
  }
}

export async function cloudCreateAccount(input: {
  fullName: string; email: string; password: string; role: AppRole; institutionId: string; linkedStudentId?: string
}) {
  if (!supabase) throw new Error('Cloud mode is not configured.')
  const { data, error } = await supabase.functions.invoke('create-user', {
    body: {
      fullName: input.fullName,
      email: input.email.trim().toLowerCase(),
      password: input.password,
      role: input.role,
      institutionId: input.institutionId,
      linkedStudentId: input.linkedStudentId || null,
    },
  })
  if (error) throw error
  return data
}

export async function listCloudAccounts(institutionId: string) {
  if (!supabase) throw new Error('Cloud mode is not configured.')
  const { data: memberships, error: membershipError } = await supabase.from('memberships')
    .select('user_id,role,status,created_at').eq('institution_id', institutionId).order('created_at', { ascending: false })
  if (membershipError) throw membershipError
  const ids = (memberships ?? []).map((item) => item.user_id as string)
  if (!ids.length) return []
  const { data: profiles, error: profileError } = await supabase.from('profiles').select('id,full_name,email').in('id', ids)
  if (profileError) throw profileError
  const byId = new Map((profiles ?? []).map((profile) => [profile.id as string, profile]))
  return (memberships ?? []).map((membership) => {
    const profile = byId.get(membership.user_id as string)
    return { id: membership.user_id, fullName: profile?.full_name ?? 'User', email: profile?.email ?? '', role: membership.role as AppRole, status: membership.status, created_at: membership.created_at }
  })
}


/** Public self-service registration creates a NEW institution tenant.
 * With email confirmation enabled, the account is created without a session.
 * The owner membership stays invited until the auth.users confirmation trigger
 * activates it. No visitor is attached to an existing institution.
 */
export type OwnerRegistrationResult =
  | { verificationRequired: true; email: string }
  | { verificationRequired: false; user: AppUser }

function getEmailConfirmationRedirectUrl() {
  // The site origin must be present in Supabase Authentication > URL Configuration.
  // Supabase JS detects the returned confirmation session on this page load.
  return `${window.location.origin}/`
}

export async function cloudRegisterInstitutionOwner(input: { fullName: string; email: string; password: string; institutionName: string; institutionType: 'school' | 'college' | 'university' | 'multi_institution' }): Promise<OwnerRegistrationResult> {
  if (!supabase) throw new Error('Online registration is unavailable because cloud mode is not configured.')
  const email = input.email.trim().toLowerCase()
  const fullName = input.fullName.trim()
  const institutionName = input.institutionName.trim()
  if (!fullName || !institutionName) throw new Error('Enter both your full name and institution name.')
  if (!['school', 'college', 'university', 'multi_institution'].includes(input.institutionType)) throw new Error('Select a valid institution type.')

  const { data, error } = await supabase.auth.signUp({
    email,
    password: input.password,
    options: {
      emailRedirectTo: getEmailConfirmationRedirectUrl(),
      data: {
        edusphere_signup: 'institution_owner',
        full_name: fullName,
        institution_name: institutionName,
        institution_type: input.institutionType,
      },
    },
  })

  if (error) throw error
  if (!data.user) throw new Error('EduSphere 360 could not create the account. Please try again.')

  // Supabase may return an obfuscated user with no identities when an email is
  // already registered. Do not falsely tell the visitor a new email was sent.
  if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error('An account using this email may already exist. Try logging in or use a different email address.')
  }

  if (!data.session) {
    return { verificationRequired: true, email }
  }

  try {
    const user = await getCloudUserContext(data.user.id)
    return { verificationRequired: false, user }
  } catch (error) {
    await supabase.auth.signOut()
    // Never surface database/provider diagnostics in the public registration UI.
    // Keep the actionable recovery step; internal diagnostics stay in server logs.
    throw new Error('Your email was accepted, but the institution workspace is not ready yet. Please contact support before trying to register again.')
  }
}

/** Resend the signup confirmation email for a pending institution owner. */
export async function resendInstitutionOwnerVerification(email: string): Promise<void> {
  if (!supabase) throw new Error('Online email verification is unavailable because cloud mode is not configured.')
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim().toLowerCase(),
    options: { emailRedirectTo: getEmailConfirmationRedirectUrl() },
  })
  if (error) throw error
}


/** Send a self-service password recovery email. */
export async function requestCloudPasswordReset(email: string): Promise<void> {
  if (!supabase) throw new Error('Online password recovery is unavailable because cloud mode is not configured.')
  const address = email.trim().toLowerCase()
  if (!address) throw new Error('Enter the email address for your EduSphere 360 account.')
  const { error } = await supabase.auth.resetPasswordForEmail(address, {
    redirectTo: getEmailConfirmationRedirectUrl(),
  })
  if (error) throw error
}
