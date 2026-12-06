import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const require = createRequire(import.meta.url)
const ts = require('typescript')
const source = fs.readFileSync(path.join(root, 'src/lib/finance.ts'), 'utf8')
const output = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const module = { exports: {} }
vm.runInNewContext(output, { module, exports: module.exports, require })
const { outstandingInvoiceBalance, netInvoiceAmount } = module.exports

const cases = [
  ['generated balance snapshot is preferred', { amount: 1000, fine_amount: 50, discount_amount: 100, paid_amount: 300, balance: 650 }, 650],
  ['fallback includes fines and discounts', { amount: 1000, fine_amount: 50, discount_amount: 100, paid_amount: 300 }, 650],
  ['fallback treats missing numeric fields as zero', { amount: 500, paid_amount: 125 }, 375],
  ['overpayment never produces negative outstanding', { amount: 100, paid_amount: 125 }, 0],
  ['invalid snapshot falls back to invoice components', { amount: 100, fine_amount: 10, discount_amount: 5, paid_amount: 25, balance: 'not-a-number' }, 80],
  ['zero balance remains zero', { amount: 300, paid_amount: 300, balance: 0 }, 0],
]
for (const [label, invoice, expected] of cases) {
  assert.equal(outstandingInvoiceBalance(invoice), expected, label)
  console.log(`PASS  ${label}`)
}
assert.equal(netInvoiceAmount({ amount: 1000, fine_amount: 50, discount_amount: 100 }), 950)
console.log('PASS  net invoice amount includes fines and discounts')
const attemptsSource = fs.readFileSync(path.join(root, 'src/lib/feePaymentAttempts.ts'), 'utf8')
const attemptsOutput = ts.transpileModule(attemptsSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const localValues = new Map()
const attemptsModule = { exports: {} }
const browserWindow = {
  localStorage: {
    getItem(key) { return localValues.has(key) ? localValues.get(key) : null },
    setItem(key, value) { localValues.set(key, String(value)) },
    removeItem(key) { localValues.delete(key) },
  },
}
vm.runInNewContext(attemptsOutput, {
  module: attemptsModule,
  exports: attemptsModule.exports,
  require,
  window: browserWindow,
})
const {
  readPendingFeePaymentAttempt,
  savePendingFeePaymentAttempt,
  clearPendingFeePaymentAttempt,
  sameFeePaymentAttemptPayload,
} = attemptsModule.exports
const institutionId = '10000000-0000-4000-8000-000000000001'
const invoiceId = '20000000-0000-4000-8000-000000000002'
const retryKey = '30000000-0000-4000-8000-000000000003'
const requestPayload = {
  invoiceId,
  amount: 1250.5,
  paymentMethod: 'bank_transfer',
  paymentReference: 'BANK-REF-001',
  paymentDate: '2026-12-06',
  notes: 'December tuition',
}
savePendingFeePaymentAttempt(institutionId, invoiceId, { idempotencyKey: retryKey, payload: null })
assert.equal(readPendingFeePaymentAttempt(institutionId, invoiceId).idempotencyKey, retryKey)
console.log('PASS  payment attempt draft persists a stable idempotency key')
savePendingFeePaymentAttempt(institutionId, invoiceId, { idempotencyKey: retryKey, payload: requestPayload })
const savedAttempt = readPendingFeePaymentAttempt(institutionId, invoiceId)
assert.deepEqual(JSON.parse(JSON.stringify(savedAttempt.payload)), requestPayload)
assert.equal(sameFeePaymentAttemptPayload(savedAttempt.payload, requestPayload), true)
assert.equal(sameFeePaymentAttemptPayload(savedAttempt.payload, { ...requestPayload, amount: 1251 }), false)
assert.equal(sameFeePaymentAttemptPayload(savedAttempt.payload, { ...requestPayload, paymentReference: 'BANK-REF-002' }), false)
console.log('PASS  payment retry restores exact immutable payload and rejects changed amount/reference')
assert.equal(readPendingFeePaymentAttempt('10000000-0000-4000-8000-000000000004', invoiceId), null)
assert.equal(readPendingFeePaymentAttempt(institutionId, '20000000-0000-4000-8000-000000000005'), null)
console.log('PASS  payment retry storage is scoped by institution and invoice')
assert.equal(clearPendingFeePaymentAttempt(institutionId, invoiceId), true)
assert.equal(readPendingFeePaymentAttempt(institutionId, invoiceId), null)
console.log('PASS  confirmed payment attempt can be cleared')
const corruptKey = `gidc360:fee-payment-attempt:v1:${institutionId}:${invoiceId}`
localValues.set(corruptKey, '{invalid-json')
assert.throws(() => readPendingFeePaymentAttempt(institutionId, invoiceId), /Do not create a new payment/)
assert.equal(localValues.has(corruptKey), true)
console.log('PASS  damaged retry state fails closed and is not silently deleted')
localValues.delete(corruptKey)

const paymentMigration = fs.readFileSync(path.join(root, 'supabase/migrations/20261206120000_fee_payment_idempotency.sql'), 'utf8')
assert.match(paymentMigration, /add column if not exists idempotency_key uuid/i)
assert.match(paymentMigration, /unique index if not exists fee_payments_institution_idempotency_key_uq/i)
assert.match(paymentMigration, /record_fee_payment_idempotent\s*\(/i)
assert.match(paymentMigration, /select \*\s+into v_existing_payment[\s\S]+?if v_duplicate then/i)
assert.match(paymentMigration, /exception when unique_violation/i)
assert.match(fs.readFileSync(path.join(root, 'scripts/test-fee-payment-idempotency.sql'), 'utf8'), /adjusted_total_test[\s\S]+?1100[\s\S]+?balance <> 0/i)
const paymentSqlFixture = fs.readFileSync(path.join(root, 'scripts/test-fee-payment-idempotency.sql'), 'utf8')
assert.match(paymentSqlFixture, /balance numeric GENERATED ALWAYS/i)
assert.match(paymentSqlFixture, /v_result\.payment_id IS DISTINCT FROM v_retry\.payment_id/)
assert.match(paymentSqlFixture, /v_result\.receipt_no IS DISTINCT FROM v_retry\.receipt_no/)
assert.match(paymentMigration, /has_institution_role\([\s\S]+?owner','admin','accountant/i)
assert.match(paymentMigration, /fee_invoices_paid_amount_adjusted_total_check/i)
assert.match(paymentMigration, /v_existing_constraint is distinct from 'CHECK \(\(paid_amount <= amount\)\)'/i)
assert.match(paymentMigration, /v_invalid_rows > 0[\s\S]+?Reconcile finance records first/i)
assert.match(fs.readFileSync(path.join(root, 'scripts/test-fee-payment-idempotency.sh'), 'utf8'), /PREFLIGHT_DB[\s\S]+?existing invoice rows exceed their adjusted total[\s\S]+?Original invoice constraint changed/i)
assert.doesNotMatch(paymentMigration, /revoke all on function public\.record_fee_payment\(/i)
const retirementMigrationPath = path.join(root, 'supabase/proposed/20261206123000_retire_legacy_fee_payment_rpcs.sql')
const automaticRetirementMigrationPath = path.join(root, 'supabase/migrations/20261206123000_retire_legacy_fee_payment_rpcs.sql')
assert.equal(fs.existsSync(automaticRetirementMigrationPath), false, 'Phase two must stay outside the automatic migration directory until the frontend rollout is verified')
assert.equal(fs.existsSync(retirementMigrationPath), true, 'Manual phase-two retirement SQL must remain available under supabase/proposed')
const retirementMigration = fs.readFileSync(retirementMigrationPath, 'utf8')
assert.match(retirementMigration, /revoke all on function public\.record_fee_payment\(uuid,numeric,text,text,date,text\)/i)
assert.match(retirementMigration, /revoke all on function public\.record_fee_payment\(uuid,numeric,text,text,text,text,text\)/i)
const paymentRollback = fs.readFileSync(path.join(root, 'supabase/rollback/rollback_20261206123000_restore_legacy_payment_rpc_grants.sql'), 'utf8')
assert.match(paymentRollback, /grant execute on function public\.record_fee_payment\(uuid,numeric,text,text,date,text\) to authenticated/i)
assert.match(paymentRollback, /grant execute on function public\.record_fee_payment\(uuid,numeric,text,text,text,text,text\) to authenticated/i)
assert.doesNotMatch(paymentRollback, /to public|to anon/i)
console.log('PASS  phase-one payment migration is backward-compatible; phase-two migration retires both legacy RPCs')

const financeWorkspace = fs.readFileSync(path.join(root, 'src/components/FinanceWorkspace.tsx'), 'utf8')
const recordModule = fs.readFileSync(path.join(root, 'src/components/RecordModule.tsx'), 'utf8')
const dataLayer = fs.readFileSync(path.join(root, 'src/lib/data.ts'), 'utf8')
assert.match(dataLayer, /export async function issueFeeReceipt/)
assert.match(dataLayer, /\.rpc\('issue_fee_receipt'/)
assert.match(dataLayer, /\.rpc\('record_fee_payment_idempotent'/)
assert.match(dataLayer, /p_idempotency_key: input\.idempotencyKey/)
assert.match(financeWorkspace, /issueFeeReceipt\(mode,user!,\{paymentId:result\.payment_id,templateKey:'default'\}\)/)
assert.match(financeWorkspace, /readPendingFeePaymentAttempt/)
assert.match(financeWorkspace, /savePendingFeePaymentAttempt/)
assert.match(financeWorkspace, /sameFeePaymentAttemptPayload/)
assert.match(financeWorkspace, /recordFeePayment\(mode,user!,\{\.\.\.payload,idempotencyKey\}\)/)
assert.match(financeWorkspace, /paymentAttemptLocked\?undefined:outstandingInvoiceBalance/)
assert.match(financeWorkspace, /Retry same payment/)
assert.match(financeWorkspace, /Payment result is not confirmed/)
assert.match(financeWorkspace, /pendingPaymentInvoiceIds\.has\(row\.id\)/)
assert.match(recordModule, /readPendingFeePaymentAttempt\(institutionId, invoice\.id\)/)
assert.match(recordModule, /savePendingFeePaymentAttempt\(institutionId, invoice\.id, \{ idempotencyKey: key, payload: null \}\)/)
assert.match(recordModule, /savePendingFeePaymentAttempt\(institutionId, invoice\.id, \{ idempotencyKey, payload \}\)/)
assert.match(recordModule, /recordFeePayment\(mode, user, \{[\s\S]*?idempotencyKey,\s*\}\)/)
assert.match(recordModule, /issueFeeReceipt\(mode, user, \{\s*paymentId: result\.payment_id,\s*templateKey: 'default',\s*\}\)/)
assert.match(recordModule, /hasPendingFeePaymentAttempt\(user\?\.institutionId, row\.id\)/)
assert.match(recordModule, /clearPendingFeePaymentAttempt\(institutionId, invoice\.id\)/)
assert.match(recordModule, /definitiveRejection/)
assert.match(recordModule, /conflictingKey/)
assert.match(recordModule, /Transport and unknown outcomes preserve the same key and immutable payload/)
assert.doesNotMatch(recordModule, /\\^PGRST/)
assert.doesNotMatch(financeWorkspace, /\\^PGRST/)
assert.match(recordModule, /Retry same payment/)
assert.match(financeWorkspace, /Formal receipt/)
assert.match(financeWorkspace, /Print receipt/)
assert.match(financeWorkspace, /Open Receipt Register to retry/)
console.log('PASS  both fee payment entry points persist request keys and replay immutable payment payloads')
console.log('PASS  fee payments issue formal receipts against canonical payment IDs')
console.log('Finance calculation, retry safety, migration contract and receipt workflow checks passed.')
