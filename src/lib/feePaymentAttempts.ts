export interface FeePaymentAttemptPayload {
  invoiceId: string
  amount: number
  paymentMethod: string
  paymentReference: string | null
  paymentDate: string
  notes: string | null
}

export interface PendingFeePaymentAttempt {
  idempotencyKey: string
  payload: FeePaymentAttemptPayload | null
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function storageKey(institutionId: string, invoiceId: string) {
  if (!institutionId || !invoiceId) throw new Error('A valid institution and invoice are required for a payment attempt.')
  return `gidc360:fee-payment-attempt:v1:${institutionId}:${invoiceId}`
}

function isPayload(value: unknown): value is FeePaymentAttemptPayload {
  if (!value || typeof value !== 'object') return false
  const payload = value as Record<string, unknown>
  return typeof payload.invoiceId === 'string'
    && typeof payload.amount === 'number'
    && Number.isFinite(payload.amount)
    && typeof payload.paymentMethod === 'string'
    && (typeof payload.paymentReference === 'string' || payload.paymentReference === null)
    && typeof payload.paymentDate === 'string'
    && (typeof payload.notes === 'string' || payload.notes === null)
}

export function readPendingFeePaymentAttempt(
  institutionId: string,
  invoiceId: string,
): PendingFeePaymentAttempt | null {
  const key = storageKey(institutionId, invoiceId)
  const raw = window.localStorage.getItem(key)
  if (!raw) return null

  try {
    const value = JSON.parse(raw) as PendingFeePaymentAttempt
    if (!value || typeof value !== 'object'
      || typeof value.idempotencyKey !== 'string'
      || !UUID_PATTERN.test(value.idempotencyKey)
      || !(value.payload === null || isPayload(value.payload))
      || (value.payload !== null && value.payload.invoiceId !== invoiceId)) {
      throw new Error('A saved payment retry record is damaged or does not match this invoice. Do not create a new payment until the original payment attempt has been reconciled.')
    }
    return value
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('A saved payment retry record')) throw error
    throw new Error('The saved payment retry record cannot be read. Do not create a new payment until the original payment attempt has been reconciled.')
  }
}

export function savePendingFeePaymentAttempt(
  institutionId: string,
  invoiceId: string,
  attempt: PendingFeePaymentAttempt,
): void {
  if (!UUID_PATTERN.test(attempt.idempotencyKey)) {
    throw new Error('The payment attempt identifier is invalid.')
  }
  if (attempt.payload !== null && (!isPayload(attempt.payload) || attempt.payload.invoiceId !== invoiceId)) {
    throw new Error('The saved payment details do not match the selected invoice.')
  }
  window.localStorage.setItem(storageKey(institutionId, invoiceId), JSON.stringify(attempt))
}

export function clearPendingFeePaymentAttempt(institutionId: string, invoiceId: string): boolean {
  try {
    window.localStorage.removeItem(storageKey(institutionId, invoiceId))
    return true
  } catch {
    return false
  }
}

export function sameFeePaymentAttemptPayload(
  left: FeePaymentAttemptPayload,
  right: FeePaymentAttemptPayload,
): boolean {
  return left.invoiceId === right.invoiceId
    && left.amount === right.amount
    && left.paymentMethod === right.paymentMethod
    && left.paymentReference === right.paymentReference
    && left.paymentDate === right.paymentDate
    && left.notes === right.notes
}
