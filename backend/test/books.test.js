import test from 'node:test'
import assert from 'node:assert/strict'
import {apply,fresh,summary,parseLocal} from '../src/modules/accounting/ledger.js'
import {correction} from '../src/modules/ai/language.js'
function shop(){
  let d=fresh('Shop','A')
  const add=(action,params)=>{const x=apply(d,{action,...params});d=x.data;return x.record.id}
  const productId=add('product',{name:'Kabo',stock:10,cost:0.11,price:1.15})
  const customerId=add('customer',{name:'Axmed'})
  const supplierId=add('supplier',{name:'Hodan'})
  return {add,productId,customerId,supplierId,data:()=>d,sum:()=>summary(d)}
}
test('multi-line partial sale, deductions, tax, immutable refund',()=>{
  const {add,data,sum,productId,customerId}=shop()
  const line={productId,qty:2,price:1.15}
  const recordId=add('sale',{items:[line,line],discount:.2,tax:.1,paid:false,received:2,customerId})
  assert.deepEqual([sum().revenue,sum().profit,sum().cash,sum().debt,sum().stock],[4.4,3.96,2,2.5,6])
  add('reverse',{recordId,reason:'return'})
  assert.deepEqual([sum().revenue,sum().debt,sum().stock,sum().cash,data().sales.length],[0,0,10,0,1])
  assert.throws(()=>add('reverse',{recordId,reason:'return'}))
  assert.equal(Object.values(sum().accounts).reduce((a,b)=>a+b),0)
})
test('supplier balances and duplicate payment references',()=>{
  const {add,sum,productId,supplierId}=shop()
  add('purchase',{productId,supplierId,qty:3,cost:1,received:1})
  assert.equal(sum().value,4.1)
  add('supplierPayment',{supplierId,amount:1,reference:'ref1'})
  assert.equal(sum().payable,1)
  assert.throws(()=>add('supplierPayment',{supplierId,amount:1,reference:'ref1'}))
  assert.throws(()=>add('supplierPayment',{supplierId,amount:2}))
})
test('Somali numeric corrections and credit',()=>{
  const {data}=shop()
  const c=parseLocal('Waxaan iibiyey shan kabo oo midkiiba yahay labaatan dollar.',data().inventory)
  assert.equal(c.qty,5)
  assert.equal(correction('Qiimaha ka dhig shan iyo labaatan dollar.',c).price,25)
  assert.equal(parseLocal('Waxaan Axmed dayn ku siiyey saddex kiilo oo kabo ah, halkii kiilona waa laba dollar.',data().inventory,data().customers).paid,false)
})
test('atomic rejection of oversold cart and invalid amounts',()=>{
  const {add,productId,sum}=shop()
  assert.throws(()=>add('sale',{paid:true,items:Array(2).fill({productId,price:2,qty:6})}))
  assert.equal(sum().stock,10)
  for(const amount of [NaN,0,-1,1.009,'3'])assert.throws(()=>add('expense',{name:'Rent',amount}))
})
