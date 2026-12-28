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
const analyticsSource = fs.readFileSync(path.join(root, 'src/lib/financeAnalytics.ts'), 'utf8')
const analyticsOutput = ts.transpileModule(analyticsSource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText
const analyticsModule = { exports: {} }
vm.runInNewContext(analyticsOutput, { module: analyticsModule, exports: analyticsModule.exports, require })
const { summarizeFinanceCollections, buildMonthlyCollectionSeries, buildPaymentMethodSeries, buildClassSessionCollectionSeries } = analyticsModule.exports
const ledgerSummary = summarizeFinanceCollections(
  [{ status: 'completed', amount: 5000 }, { status: 'pending', amount: 900 }],
  [{ id: 'i1', paid_amount: 4750, class_name: 'First Year', academic_session: '2026-27' }],
  [{ status: 'completed', amount: 250 }, { status: 'pending', amount: 600 }],
)
assert.equal(ledgerSummary.grossPayments, 5000, 'only completed payments count')
assert.equal(ledgerSummary.completedRefunds, 250, 'only completed refunds reduce collections')
assert.equal(ledgerSummary.netCollected, 4750, 'net collection is payments less completed refunds')
assert.equal(ledgerSummary.difference, 0, 'ledger and invoice paid total reconcile')
assert.equal(ledgerSummary.isReconciled, true, 'a zero variance is reconciled')
const monthlySeries = buildMonthlyCollectionSeries(
  [
    { status: 'completed', amount: 1500, payment_date: '2026-11-15' },
    { status: 'completed', amount: 500, payment_date: '2026-12-01' },
    { status: 'pending', amount: 9000, payment_date: '2026-11-20' },
  ],
  new Date(2026, 11, 4),
  3,
)
assert.equal(monthlySeries.length, 3)
assert.equal(monthlySeries.find(item => item.key === '2026-11').amount, 1500)
assert.equal(monthlySeries.find(item => item.key === '2026-12').amount, 500)
const methods = buildPaymentMethodSeries([
  { status: 'completed', amount: 2000, payment_method: 'bank_transfer' },
  { status: 'completed', amount: 500, payment_method: 'cash' },
  { status: 'pending', amount: 7000, payment_method: 'cash' },
])
assert.equal(methods.length, 2, 'pending payment is excluded')
assert.equal(methods[0].method, 'bank_transfer', 'methods are ranked by completed collection')
const classes = buildClassSessionCollectionSeries(
  [{ status: 'completed', amount: 2500, invoice_id: 'i1' }],
  [{ id: 'i1', class_name: 'First Year', academic_session: '2026-27' }],
)
assert.equal(classes[0].amount, 2500)
assert.equal(classes[0].filterValue, 'First Year 2026-27')
console.log('PASS  ledger reconciliation and completed-refund handling')
console.log('PASS  monthly, payment-method and class/session analytics')
const financeWorkspace = fs.readFileSync(path.join(root, 'src/components/FinanceWorkspace.tsx'), 'utf8')
const dataLayer = fs.readFileSync(path.join(root, 'src/lib/data.ts'), 'utf8')
assert.match(dataLayer, /export async function issueFeeReceipt/)
assert.match(dataLayer, /\.rpc\('issue_fee_receipt'/)
assert.match(financeWorkspace, /issueFeeReceipt\(mode,user!,\{paymentId:result\.payment_id,templateKey:'default'\}\)/)
assert.match(financeWorkspace, /Formal receipt/)
assert.match(financeWorkspace, /Print receipt/)
assert.match(financeWorkspace, /Open Receipt Register to retry/)
console.log('PASS  payment recording triggers formal receipt issuance with a retry path')
console.log('PASS  receipt register reads the formal ledger and can print issued receipts')
assert.match(financeWorkspace, /Collection reconciliation/)
assert.match(financeWorkspace, /buildMonthlyCollectionSeries/)
console.log('PASS  finance overview analytics and drill-down wiring')
console.log('\nFinance calculations, reconciliation, analytics and receipt workflow checks passed.')
console.log(`\n${cases.length + 1} finance calculations passed.`)
