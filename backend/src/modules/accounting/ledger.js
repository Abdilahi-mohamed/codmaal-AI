import {randomUUID} from 'node:crypto'
export {parseLocal} from '../ai/language.js'
export const fail=(message,status=400)=>Object.assign(new Error(message),{status})
export function check(ok,message='Xogta hubi.',status=400){if(!ok)throw fail(message,status)}
export function label(v,optional=false){
  if(optional&&(v==null||v===''))return ''
  check(typeof v==='string'&&v.trim()&&v.length<=150,'Magaca ama qoraalka hubi.')
  return v.trim()
}
function integer(n,min=0,max=1e8){
  check(Number.isSafeInteger(n)&&n>=min&&n<=max,'Tirada hubi.')
  return n
}
export function cents(n,min=0){
  check(typeof n==='number'&&n>=min&&n<=1e10&&/^\d+(\.\d{1,2})?$/.test(String(n)),'Lacagta hubi. Isticmaal ilaa laba jajab.')
  return Math.round(n*100)
}
const money=n=>integer(n,-9e14,9e14)/100
const find=(list,id)=>{
  const x=list.find(i=>i.id===id)
  check(x,'Diiwaan lama helin.',404)
  return x
}
const date=v=>{
  if(!v)return ''
  check(typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().startsWith(v),'Taariikhda hubi.')
  return v
}
export const day=(v=Date.now())=>new Date(new Date(v).getTime()+10800000).toISOString().slice(0,10)
export function fresh(business,owner){
  return {business,owner,inventory:[],sales:[],expenses:[],customers:[],suppliers:[],purchases:[],
    repayments:[],debts:[],payments:[],journal:[],movements:[],reversals:[],audit:[]}
}
const methods=['Cash','ZAAD','eDahab','Bank']
const stockValue=p=>p.valueCents??cents(p.cost)*p.stock
export function apply(data,c,actor='owner'){
  check(c&&typeof c==='object')
  const d={...fresh(data.business,data.owner),...structuredClone(data)}
  const a=c.action
  const r={id:randomUUID(),date:new Date().toISOString(),actor,action:a}
  const entries=[]
  function post(debit,credit,amount){
    if(!amount)return
    if(amount<0)return post(credit,debit,-amount)
    entries.push({debit,credit,cents:integer(amount,1,9e14)})
  }
  function move(p,qty,value){
    check(!p.archived||a==='reverse','Alaabtan waa la xidhay.')
    check(p.stock+qty>=0,'Kaydku kuma filna. Waxaa hadhay '+p.stock,409)
    const balance=stockValue(p)+value
    check(balance>=0&&(p.stock+qty!==0||balance===0),'Qiimaha kaydku wuu isbeddelay. Hubi celinta.',409)
    p.stock=integer(p.stock+qty)
    p.valueCents=integer(balance,0,9e14)
    if(p.stock)p.cost=money(Math.round(balance/p.stock))
    d.movements.push({id:randomUUID(),date:r.date,recordId:r.id,action:a,productId:p.id,name:p.name,qty,balance:p.stock,value:money(value)})
  }
  function settle(total,person,incoming){
    const amount=c.received!=null?cents(c.received):c.paid===false?0:total
    check(amount<=total,'Lacagta ayaa ka badan wadarta.')
    const due=total-amount
    if(due){
      check(person,'Dooro qofka daynta.')
      person.debt=money(cents(person.debt??0)+due)
    }
    r.dueDate=date(c.dueDate)
    r.total=money(total);r.received=money(amount);r.due=money(due);r.paid=!due
    r.party=person?.name??''
    r.method=amount?label(c.method||'Cash'):'Credit'
    check(!amount||methods.includes(r.method),'Habka bixinta hubi.')
    r.reference=label(c.reference,true)
    if(r.reference)check(!d.payments.some(p=>p.reference===r.reference&&p.method===r.method),'Tixraacan hore ayaa loo kaydiyey.',409)
    if(amount)d.payments.push({id:randomUUID(),date:r.date,recordId:r.id,name:r.name,method:r.method,amount:money(incoming?amount:-amount),reference:r.reference,status:'Manual · unverified'})
    return [amount,due]
  }
  if(a==='product'||a==='edit'){
    const p=a==='product'?{id:r.id,stock:0,cost:money(cents(c.cost))}:find(d.inventory,c.productId)
    const name=label(c.name),sku=label(c.sku,true)
    check(!d.inventory.some(x=>x.id!==p.id&&(x.name.toLowerCase()===name.toLowerCase()||(sku&&sku===x.sku))),'Magacan ama SKU hore ayuu u jiraa.',409)
    const image=label(c.image,true)
    check(!image||/^https:\/\//i.test(image),'Isticmaal sawir HTTPS ah.')
    Object.assign(p,{name,sku,price:money(cents(c.price,.01)),minimum:integer(c.minimum??5),category:label(c.category,true),
      unit:label(c.unit||'pcs'),expiry:date(c.expiry),image,batch:label(c.batch,true)})
    if(a==='product'){
      const qty=integer(c.stock),value=cents(p.cost)*qty
      d.inventory.push(p);move(p,qty,value);post('Inventory','Opening equity',value)
    }
    Object.assign(r,p,{id:r.id,productId:p.id})
  }else if(a==='archive'||a==='adjust'){
    const p=find(d.inventory,c.productId)
    if(a==='archive'){check(!p.stock,'Marka hore kaydka ka saar.');p.archived=true}
    else{
      const qty=integer(c.qty,1)
      check(qty<=p.stock,'Kaydku kuma filna.')
      r.reason=label(c.reason);r.qty=qty
      const loss=Math.round(stockValue(p)*(qty/p.stock))
      move(p,-qty,-loss);post('Loss','Inventory',loss);r.amount=money(loss)
    }
    r.name=p.name;r.productId=p.id
  }else if(a==='sale'){
    const items=c.items??[c]
    check(Array.isArray(items)&&items.length>0&&items.length<=100&&typeof c.paid==='boolean','Dooro alaab iyo lacag.')
    let subtotal=0,cost=0
    const customer=c.customerId?find(d.customers,c.customerId):null
    r.customerId=customer?.id??null
    r.items=items.map(i=>{
      const p=find(d.inventory,i?.productId),qty=integer(i.qty,1),price=cents(i.price,.01)
      check(qty<=p.stock,p.name+' waxaa hadhay '+p.stock,409)
      const basis=Math.round(stockValue(p)*(qty/p.stock))
      move(p,-qty,-basis)
      subtotal+=qty*price;cost+=basis
      return {name:p.name,productId:p.id,qty,price:money(price),basis:money(basis)}
    })
    const discount=cents(c.discount??0),tax=cents(c.tax??0)
    check(discount<subtotal,'Qiimo dhimista hubi.')
    r.name=r.items.map(x=>x.qty+' × '+x.name).join(', ')
    r.discount=money(discount);r.tax=money(tax);r.net=money(subtotal-discount);r.basis=money(cost)
    const [amount,due]=settle(subtotal-discount+tax,customer,true)
    post(r.method,'Sales',amount);post('Receivable','Sales',due);post('Sales','Tax payable',tax);post('COGS','Inventory',cost)
    d.sales.push(r)
  }else if(a==='purchase'){
    const p=find(d.inventory,c.productId),qty=integer(c.qty,1),cost=cents(c.cost,.01)
    const supplier=c.supplierId?find(d.suppliers,c.supplierId):null
    Object.assign(r,{productId:p.id,name:p.name,qty,cost:money(cost),supplierId:supplier?.id??null})
    const [amount,due]=settle(qty*cost,supplier,false)
    move(p,qty,qty*cost);post('Inventory',r.method,amount);post('Inventory','Payable',due)
    d.purchases.push(r)
  }else if(a==='customer'||a==='supplier'){
    Object.assign(r,{name:label(c.name),phone:label(c.phone,true),debt:0})
    d[a+'s'].push(r)
  }else if(a==='expense'){
    const amount=cents(c.amount,.01)
    Object.assign(r,{name:label(c.name),category:label(c.category||'Other'),notes:label(c.notes,true),amount:money(amount)})
    if(c.document){
      check(typeof c.document==='string'&&/^[a-f0-9]{64}$/.test(c.document)&&!d.expenses.some(x=>x.document===c.document),'Rasiidkan hore ayaa loo isticmaalay.',409)
      r.document=c.document
    }
    settle(amount,null,false);post('Expense',r.method,amount);d.expenses.push(r)
  }else if(['repayment','supplierPayment','debt'].includes(a)){
    const outgoing=a==='supplierPayment',key=outgoing?'supplierId':'customerId'
    const person=find(outgoing?d.suppliers:d.customers,c[key]),amount=cents(c.amount,.01)
    const balance=cents(person.debt??0)+(a==='debt'?amount:-amount)
    check(balance>=0,'Lacagtu way ka badan tahay daynta.')
    person.debt=money(balance)
    Object.assign(r,{name:person.name,[key]:person.id,amount:money(amount),remaining:person.debt})
    if(a==='debt'){
      r.dueDate=date(c.dueDate);post('Receivable','Opening equity',amount);d.debts.push(r)
    }else{
      settle(amount,null,!outgoing)
      if(outgoing)post('Payable',r.method,amount)
      else post(r.method,'Receivable',amount)
      d.repayments.push(r)
    }
  }else if(a==='reverse'){
    const old=find([...d.sales,...d.expenses,...d.purchases],c.recordId)
    check(old.action&&!d.reversals.some(x=>x.original===old.id),'Celintan lama samayn karo.',409)
    Object.assign(r,{original:old.id,reason:label(c.reason),name:old.name,total:old.total,method:old.method})
    if(old.due){
      const person=old.customerId?find(d.customers,old.customerId):find(d.suppliers,old.supplierId)
      check(cents(person.debt)>=cents(old.due),'Dayntan lacag ayaa laga bixiyey.',409)
      person.debt=money(cents(person.debt)-cents(old.due))
    }
    for(const i of old.items??[])move(find(d.inventory,i.productId),i.qty,cents(i.basis))
    if(old.action==='purchase')move(find(d.inventory,old.productId),-old.qty,-cents(old.total))
    for(const e of d.journal.filter(x=>x.recordId===old.id))post(e.credit,e.debit,e.cents)
    const pay=d.payments.find(x=>x.recordId===old.id)
    if(pay)d.payments.push({...pay,id:randomUUID(),date:r.date,recordId:r.id,amount:-pay.amount,reference:'',status:'Manual reversal'})
    d.reversals.push(r)
  }else throw fail('Amarka lama taageero.')
  for(const e of entries)d.journal.push({...e,recordId:r.id,date:r.date})
  d.audit.push({id:randomUUID(),date:r.date,actor,action:a,recordId:r.id,name:r.name})
  return {data:d,record:r}
}
export function summary(d,from='',to=''){
  date(from);date(to)
  check(!from||!to||from<=to,'Taariikhda hubi.')
  const inRange=x=>(!from||day(x.date)>=from)&&(!to||day(x.date)<=to)
  const balances=new Map()
  for(const x of (d.journal??[]).filter(inRange)){
    balances.set(x.debit,(balances.get(x.debit)??0)+x.cents)
    balances.set(x.credit,(balances.get(x.credit)??0)-x.cents)
  }
  const bal=k=>balances.get(k)??0
  const sum=(items,fn)=>items.reduce((n,x)=>n+fn(x),0)
  const legacy=d.sales.filter(x=>!x.action&&inRange(x))
  const revenue=-bal('Sales')+sum(legacy,x=>x.qty*cents(x.price))
  const cost=bal('COGS')+sum(legacy,x=>x.qty*cents(x.cost))
  const expenses=bal('Expense')+bal('Loss')+sum(d.expenses.filter(x=>!x.action&&inRange(x)),x=>cents(x.amount))
  const inventory=d.inventory.filter(x=>!x.archived)
  const low=inventory.filter(x=>x.stock<=(x.minimum??5))
  const alerts=low.map(x=>x.name+' · '+x.stock+' hadhay. Ku dar '+Math.max(1,(x.minimum??5)*2-x.stock))
  for(const p of inventory)if(p.expiry&&p.expiry<=day(Date.now()+7*86400000))alerts.push(p.name+' · Dhicitaan '+p.expiry)
  for(const x of [...d.sales,...(d.debts??[]),...d.purchases]){
    if(x.dueDate&&x.dueDate<=day(Date.now()+3*86400000)&&(x.due||x.action==='debt')&&!d.reversals?.some(y=>y.original===x.id)){
      const p=[...d.customers,...d.suppliers].find(p=>p.id===(x.customerId||x.supplierId))
      if(p?.debt)alerts.push(p.name+' · Hubi daynta '+x.dueDate)
    }
  }
  const trend=Array.from({length:7},(_,i)=>{
    const date=day(Date.now()-(6-i)*86400000)
    const amount=sum((d.journal??[]).filter(x=>day(x.date)===date),x=>x.credit==='Sales'?x.cents:x.debit==='Sales'?-x.cents:0)
    return {date,amount:money(amount)}
  })
  return {revenue:money(revenue),expenses:money(expenses),cost:money(cost),gross:money(revenue-cost),
    profit:money(revenue-cost-expenses),cash:money(sum(methods,bal)),tax:money(-bal('Tax payable')),
    debt:money(sum(d.customers,x=>cents(x.debt))),payable:money(sum(d.suppliers,x=>cents(x.debt??0))),
    stock:sum(inventory,x=>x.stock),value:money(sum(inventory,stockValue)),low,alerts,trend,
    forecast:trend.every(x=>x.amount>0)?money(Math.round(sum(trend,x=>cents(x.amount))/7)):null,
    accounts:Object.fromEntries([...balances].map(([k,v])=>[k,money(v)]))}
}
