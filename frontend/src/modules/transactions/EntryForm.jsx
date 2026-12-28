import React,{useState,useRef} from 'react'
import {View,Text,ScrollView,Alert,Image,Modal} from 'react-native'
import {Button,Field,s} from '../../components/Controls'
import {Choice} from '../../components/Choice'
import {CameraView,useCameraPermissions} from 'expo-camera'
import {titles,labels,options,numeric,fields,command} from './forms'
export function Form({action,w,review,initial={}}){
 const [v,set]=useState(initial),[cart,C]=useState([]),[scan,open]=useState(false),[filter,F]=useState('')
 const [,permission]=useCameraPermissions(),reading=useRef(false)
 const sale=action==='sale',products=w.data.inventory.filter(x=>!x.archived)
 function change(k,value){
   const next={...v,[k]:value}
   if(k==='productId'&&value){
     const p=products.find(x=>x.id===value)
     next.qty=1;next.price=p.price;next.cost=p.cost
   }
   set(next)
 }
 function barcode({data}){
   if(reading.current)return
   reading.current=true;open(false)
   if(!sale)return change('sku',data)
   const p=products.find(x=>x.sku===data)
   if(!p)return Alert.alert('Barcode lama helin.')
   F('');change('productId',p.id)
 }
 function line(){
   const item=command('sale',{productId:v.productId,price:v.price,qty:v.qty})
   return {productId:item.productId,qty:item.qty,price:item.price}
 }
 function build(){
   if(!sale||!cart.length)return command(action,v)
   const cmd=command(action,{...v,...cart[0]})
   return {...cmd,items:v.productId?[...cart,line()]:cart}
 }
 return <View style={s.card}><Text style={s.h2}>{titles[action]}</Text>
 {['sale','product','edit'].includes(action)&&<Button icon="maximize" label="Barcode" press={async()=>{
   if(!(await permission()).granted)return Alert.alert('Oggolow kaamerada.')
   reading.current=false;open(true)
 }}/>}
 {scan&&<Modal onRequestClose={()=>open(false)}><View style={[s.bg,{paddingVertical:60}]}><CameraView style={{flex:1}} onBarcodeScanned={barcode}/><Button label="Xidh" press={()=>open(false)}/></View></Modal>}
 {cart.map((x,i)=><Button key={i} label={products.find(p=>p.id===x.productId)?.name+' · '+x.qty+' × '+x.price} icon="trash" press={()=>C(cart.filter((_,j)=>i!==j))}/>)}
 {fields[action].split(' ').map(k=>{
    const list=k==='destination'?w.branches.filter(x=>x.id!==w.branchId):options(k,w.data)
    return list?<View key={k} style={s.group}><Text style={s.dim}>{labels[k]}</Text>
      {k==='productId'&&<Field label="Raadi magaca ama SKU" value={filter} onChange={F}/>}
      {!list.length&&<Text style={s.dim}>Waxba laguma darin.</Text>}
      <Choice list={k==='productId'?list.filter(x=>(x.name+' '+(x.sku||'')).toLowerCase().includes(filter.toLowerCase())):list}
       value={v[k]||(k==='method'?'Cash':'')} onChange={id=>change(k,id===v[k]?'':id)}/>
    </View>:<Field key={k} label={labels[k]+(['expiry','dueDate'].includes(k)?' · YYYY-MM-DD':k==='received'?' · bannaan = dhammaan':'')} number={numeric.includes(k)} value={v[k]} onChange={value=>change(k,value)}/>
 })}
 {sale&&<Button icon="plus" label="Ku dar iibka" press={()=>{try{C([...cart,line()]);set({...v,productId:'',qty:'',price:''});F('')}catch(e){Alert.alert(e.message)}}}/>}
 <Button label="Hubi xogta" primary icon="arrow-right" explain="Hubi xogta ka hor intaadan kaydin." press={()=>review(build)}/></View>
}
