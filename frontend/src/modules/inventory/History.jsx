import React,{useState,useRef} from 'react'
import {View,Text,ScrollView,Alert,Image,Modal} from 'react-native'
import {Button,Field,s} from '../../components/Controls'
import {Export} from '../reports/Export'
import {Form} from '../transactions/EntryForm'
export function History({w,list,review,run}){
 const [query,Q]=useState(''),[active,A]=useState(''),[count,more]=useState(30)
 const d=w.data
 const records=d[list].filter(x=>[x.name,x.phone,x.sku,x.party,x.date].join(' ').toLowerCase().includes(query.toLowerCase())).reverse()
 return <><Field label="Raadi" value={query} onChange={Q}/>{!records.length&&<Text style={s.dim}>Weli xog ma jirto.</Text>}
 {records.slice(0,count).map(x=>{
   const reversed=d.reversals.some(y=>y.original===x.id)
   const rows=[['ID',x.id],[x.date,w.currency],...(x.items||[]).map(i=>[i.name,i.qty,i.price]),[x.name,x.total??x.amount??x.qty*x.price],['Dayn',x.due],['Lacag',x.received,x.method],['Tixraac',x.reference],['Xaalad',reversed?'La celiyey':'Manual · unverified']]
   const profile=['customers','suppliers'].includes(list)
   return <View style={s.card} key={x.id}>
     {!!x.image&&<Image style={{height:110,borderRadius:12}} source={{uri:x.image}}/>}
     <Text style={s.h2}>{x.name} {x.archived?'· Xidhan':''}</Text>
     <Text style={s.dim}>{x.stock!=null?x.stock+' '+(x.unit||'')+' · '+x.price:x.total??x.amount??x.debt??(profile?0:x.qty*(x.cost??x.price))} {w.currency} · {x.method||x.phone||x.sku} {x.status}</Text>
     <Text style={s.dim}>{x.date?.slice(0,10)} {x.party} {x.due?' · Dayn '+x.due:''}</Text>
     {reversed&&<Text style={s.error}>La celiyey</Text>}
     <Button label={active===x.id?'Xidh':'Faahfaahin'} press={()=>A(active===x.id?'':x.id)}/>
     {active===x.id&&<>
       {['sales','purchases','expenses'].includes(list)&&<><Export title={d.business} rows={rows} run={run}/>
       {x.action&&!reversed&&w.allowed.includes('reverse')&&<Form action="reverse" w={w} initial={{recordId:x.id}} review={review}/>}</>}
       {list==='inventory'&&<>{w.allowed.includes('edit')&&!x.archived&&<Form action="edit" w={w} initial={{...x,productId:x.id}} review={review}/>}
        {d.movements.filter(m=>m.productId===x.id).slice(-30).map(m=><Text key={m.id} style={s.dim}>{m.date.slice(0,10)} · {m.action} · {m.qty} → {m.balance}</Text>)}</>}
       {profile&&[...d.sales,...d.purchases,...d.debts,...d.repayments].filter(i=>i.customerId===x.id||i.supplierId===x.id).sort((a,b)=>b.date.localeCompare(a.date)).map(i=><Text key={i.id} style={s.dim}>{i.date.slice(0,10)} · {i.action} · {i.total??i.amount} {d.reversals.some(y=>y.original===i.id)?'· La celiyey':''}</Text>)}
       {list==='payments'&&<Text style={s.dim}>{x.reference} · {x.recordId}</Text>}
     </>}
   </View>
 })}
 {records.length>count&&<Button label="Sii wad" press={()=>more(count+30)}/>}</>
}
