export const modules={Sales:['sale'],Inventory:['product','adjust','archive','transfer'],Expenses:['expense'],Customers:['customer'],Debts:['repayment','debt'],Suppliers:['supplier','supplierPayment'],Purchases:['purchase']}
export const titles={transfer:'U wareeji laan kale',sale:'Iib cusub',product:'Alaab cusub',adjust:'Dhim kaydka',archive:'Xidh alaabta',edit:'Sax alaabta',expense:'Kharash cusub',customer:'Macmiil cusub',debt:'Dayn hore',repayment:'Dayn la bixiyey',purchase:'Soo iibso',supplier:'Alaab-qeybiye cusub',supplierPayment:'Lacag sii alaab-qeybiye',reverse:'Ka noqo'}
const details='name price sku category unit minimum expiry batch image'
export const fields={transfer:'productId destination qty',
 product:'name stock cost '+details.slice(5),edit:details,adjust:'productId qty reason',archive:'productId',
 sale:'productId qty price customerId received discount tax method reference dueDate',
 expense:'name amount category notes method reference',customer:'name phone',supplier:'name phone',
 purchase:'productId qty cost supplierId received method reference dueDate',debt:'customerId amount dueDate',
 repayment:'customerId amount method reference',supplierPayment:'supplierId amount method reference',reverse:'reason'}
export const labels={destination:'Laanta loo dirayo',name:'Magaca',price:'Qiimaha iibka',cost:'Qiimaha gadashada',qty:'Tirada',stock:'Kaydka',category:'Qaybta',sku:'SKU / Barcode',unit:'Halbeeg',minimum:'Digniin kayd',expiry:'Dhicitaan',batch:'Batch',image:'Sawir HTTPS',productId:'Alaab',customerId:'Macmiil',supplierId:'Alaab-qeybiye',amount:'Lacagta',received:'La bixiyey (0 = dayn)',discount:'Qiimo dhimis',tax:'Cashuur',reference:'Tixraac',method:'Habka lacagta',dueDate:'Taariikhda daynta',notes:'Faahfaahin',reason:'Sababta',phone:'Telefoon'}
export const numeric='stock qty cost price minimum amount received discount tax'.split(' ')
export const required=(k,a)=>['name','stock','qty','cost','price','amount','productId','reason','destination'].includes(k)||(k==='customerId'&&a!=='sale')||(k==='supplierId'&&a!=='purchase')
export function options(k,d){
 if(k==='method')return ['Cash','ZAAD','eDahab','Bank'].map(id=>({id,name:id}))
 if(k==='productId')return d.inventory.filter(x=>!x.archived)
 if(k==='customerId')return d.customers
 if(k==='supplierId')return d.suppliers
}
export function command(action,values){
 const result={action}
 for(const k of fields[action].split(' ')){
   const v=values[k]
   if(v==null||v===''){if(required(k,action))throw Error(labels[k]+' geli.');continue}
   result[k]=numeric.includes(k)?Number(v):v
 }
 if(action==='sale')result.paid=result.received!==0
 if(action==='edit')result.productId=values.productId
 if(action==='reverse')result.recordId=values.recordId
 return result
}
export function describe(r,currency){
 const lines=[titles[r.action],r.name,r.party]
 if(r.items)lines.push(...r.items.map(i=>i.name+' '+i.qty+' × '+i.price))
 if(r.qty)lines.push('Tirada '+r.qty)
 if(r.stock!=null)lines.push('Kaydka '+r.stock+', iibka '+r.price+', gadashada '+r.cost)
 if(r.total!=null||r.amount!=null)lines.push((r.total??r.amount)+' '+currency,r.method)
 if(r.due)lines.push('La bixiyey '+r.received+', dayn '+r.due)
 if(r.remaining!=null)lines.push('Daynta hadhay '+r.remaining)
 return [...lines,r.reason,r.phone,r.reference,r.dueDate].filter(Boolean).join('. ')+'. Ma xaqiijinaysaa?'
}
export function report(w){const a=w.summary;return w.financial?'Iibka '+a.revenue+', kharashka '+a.expenses+', faa’iidada '+a.profit+' '+w.currency+'. Daynta macaamiisha '+a.debt+'.':'Kaydka '+a.stock}
export const metricNames={revenue:'Iibka',profit:'Faa’iido',expenses:'Kharash',stock:'Kaydka',gross:'Faa’iidada guud',cost:'Qiimaha alaabta la iibiyey',cash:'Dhaqdhaqaaqa lacagta',value:'Qiimaha kaydka',debt:'Daynta macaamiisha',payable:'Daynta alaab-qeybiyeyaasha',tax:'Cashuur'}
