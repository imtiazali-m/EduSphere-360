export type FinancePaymentRecord = {
  [key: string]: unknown
  amount?: unknown
  payment_date?: unknown
  payment_method?: unknown
  status?: unknown
  invoice_id?: unknown
}
export type FinanceInvoiceRecord = {
  [key: string]: unknown
  id?: unknown
  paid_amount?: unknown
  class_name?: unknown
  academic_session?: unknown
}
export type FinanceRefundRecord = {
  [key: string]: unknown
  amount?: unknown
  status?: unknown
}
export type FinanceSeriesItem = { key: string; label: string; amount: number; count: number }
const numeric=(value:unknown)=>{const n=Number(value??0);return Number.isFinite(n)?n:0}
const completed=(row:{status?:unknown})=>String(row.status??'').toLowerCase()==='completed'
function karachiDate(value:unknown):string|null {
 const raw=String(value??'')
 if(/^\d{4}-\d{2}-\d{2}$/.test(raw))return raw
 const date=new Date(raw);if(Number.isNaN(date.getTime()))return null
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Karachi',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date)
 const part=(type:string)=>parts.find(p=>p.type===type)?.value??''
 return part('year')&&part('month')&&part('day')?part('year')+'-'+part('month')+'-'+part('day'):null
}
export function summarizeFinanceCollections(payments:readonly FinancePaymentRecord[],invoices:readonly FinanceInvoiceRecord[],refunds:readonly FinanceRefundRecord[]){
 const grossPayments=payments.filter(completed).reduce((sum,row)=>sum+numeric(row.amount),0)
 const completedRefunds=refunds.filter(completed).reduce((sum,row)=>sum+numeric(row.amount),0)
 const invoicePaidTotal=invoices.reduce((sum,row)=>sum+numeric(row.paid_amount),0)
 const netCollected=Math.round((grossPayments-completedRefunds)*100)/100
 const difference=Math.round((netCollected-invoicePaidTotal)*100)/100
 return {grossPayments:Math.round(grossPayments*100)/100,completedRefunds:Math.round(completedRefunds*100)/100,netCollected,invoicePaidTotal:Math.round(invoicePaidTotal*100)/100,difference,isReconciled:Math.abs(difference)<=0.01}
}
export function buildMonthlyCollectionSeries(payments:readonly FinancePaymentRecord[],referenceDate:Date=new Date(),monthCount=6):FinanceSeriesItem[]{
 const count=Math.max(1,Math.min(24,Math.floor(monthCount)||6));const buckets:FinanceSeriesItem[]=[];const byKey=new Map<string,FinanceSeriesItem>()
 for(let offset=count-1;offset>=0;offset--){const month=new Date(referenceDate.getFullYear(),referenceDate.getMonth()-offset,1);const key=month.getFullYear()+'-'+String(month.getMonth()+1).padStart(2,'0');const item={key,label:month.toLocaleDateString('en-PK',{month:'short',year:'2-digit',timeZone:'Asia/Karachi'}),amount:0,count:0};buckets.push(item);byKey.set(key,item)}
 for(const row of payments){if(!completed(row))continue;const date=karachiDate(row.payment_date);if(!date)continue;const item=byKey.get(date.slice(0,7));if(item){item.amount+=numeric(row.amount);item.count++}}
 return buckets.map(item=>({...item,amount:Math.round(item.amount*100)/100}))
}
export function buildPaymentMethodSeries(payments:readonly FinancePaymentRecord[]):(FinanceSeriesItem&{method:string})[]{
 const totals=new Map<string,FinanceSeriesItem>()
 for(const row of payments){if(!completed(row))continue;const method=String(row.payment_method??'').trim()||'unspecified';const item=totals.get(method)??{key:method,label:method.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase()),amount:0,count:0};item.amount+=numeric(row.amount);item.count++;totals.set(method,item)}
 return [...totals.values()].map(item=>({...item,amount:Math.round(item.amount*100)/100,method:item.key})).sort((a,b)=>b.amount-a.amount||a.label.localeCompare(b.label))
}
export function buildClassSessionCollectionSeries(payments:readonly FinancePaymentRecord[],invoices:readonly FinanceInvoiceRecord[]):(FinanceSeriesItem&{className:string;session:string;filterValue:string})[]{
 const invoiceById=new Map(invoices.map(row=>[String(row.id??''),row]));const totals=new Map<string,FinanceSeriesItem&{className:string;session:string;filterValue:string}>()
 for(const row of payments){if(!completed(row))continue;const invoice=invoiceById.get(String(row.invoice_id??''));const className=String(invoice?.class_name??'').trim()||'Unassigned class';const session=String(invoice?.academic_session??'').trim()||'Unspecified session';const key=className+'\u0000'+session;const item=totals.get(key)??{key,label:className+' · '+session,amount:0,count:0,className,session,filterValue:[className!=='Unassigned class'?className:'',session!=='Unspecified session'?session:''].filter(Boolean).join(' ')};item.amount+=numeric(row.amount);item.count++;totals.set(key,item)}
 return [...totals.values()].map(item=>({...item,amount:Math.round(item.amount*100)/100})).sort((a,b)=>b.amount-a.amount||a.label.localeCompare(b.label)).slice(0,8)
}
