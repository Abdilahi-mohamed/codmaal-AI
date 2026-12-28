import React,{useState,useRef} from 'react'
import {View,Text,ScrollView,Alert,Image,Modal} from 'react-native'
import {Button,Field,s} from '../../components/Controls'
import {Choice} from '../../components/Choice'
export function Manage({w,team,mutate}){
 const [f,set]=useState({role:'viewer',branchId:w.branchId}),[name,B]=useState(''),[text,T]=useState(''),[profile,P]=useState({name:w.data.business,contact:w.data.contact,address:w.data.address})
 function save(path,data,description){
   Alert.alert('Xaqiiji',description,[{text:'Jooji'},{text:'Xaqiiji',onPress:()=>mutate(path,{...data,confirmed:true})}])
 }
 if(team)return <>
 <View style={s.card}><Field label="Laan cusub" value={name} onChange={B}/><Button label="Ku dar" press={()=>save('branch',{name},name)}/></View>
 <View style={s.card}><Text style={s.h2}>Shaqaale cusub</Text>{['name','email','password'].map(k=><Field key={k} label={k} value={f[k]} secret={k==='password'} onChange={v=>set({...f,[k]:v})}/>)}
 <Choice list={['viewer','inventory','cashier','accountant','manager','admin'].map(id=>({id,name:id}))} value={f.role} onChange={role=>set({...f,role})}/>
 <Choice list={w.branches} value={f.branchId} onChange={branchId=>set({...f,branchId})}/>
 <Button label="Ku dar" primary press={()=>save('employee',f,f.name+' · '+f.role+' · '+f.email)}/></View>
 {w.employees.map(x=><View key={x.id} style={s.card}><Text style={s.text}>{x.name} · {x.role}</Text><Button label={x.active?'Jooji':'Soo celi'} press={()=>save('employee/status',{id:x.id,active:!x.active},x.name)}/></View>)}</>
 return <>
 {w.role==='owner'&&<View style={s.card}>{['name','address','contact'].map(k=><Field key={k} label={k} value={profile[k]} onChange={v=>P({...profile,[k]:v})}/>)}<Button label="Kaydi" press={()=>save('profile',profile,profile.name)}/></View>}
 <View style={s.card}><Field label="Taageero · ha dirin sirtaada" value={text} onChange={T}/><Button label="U dir maamulka" press={()=>save('ticket',{message:text},text)}/>
 {w.tickets.map(x=><Text key={x.id} style={s.dim}>{x.message} · {x.reply||'Sug…'}</Text>)}</View>
 {w.devices.map(x=><View key={x.id} style={s.card}><Text style={s.dim}>{x.device} {x.current?'· hadda':''}</Text>{!x.current&&<Button label="Ka saar" press={()=>save('revoke',{id:x.id},x.device)}/>}</View>)}</>
}
