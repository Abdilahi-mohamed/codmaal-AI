import React,{useState,useRef} from 'react'
import {View,Text,ScrollView,Alert,Image,Modal} from 'react-native'
import {Button,Field,s} from '../../components/Controls'
export function Login({brand,register,Guide,say,status,auth,U,guided,busy,base,login,G}){
 return <ScrollView contentContainerStyle={s.main} keyboardShouldPersistTaps="handled">{brand}<Text style={s.title}>Codkaaga ku maamul ganacsigaaga.</Text>
 <Button icon="volume-2" label="I hag" press={()=>{Guide(0);say(register?'Ku soo dhawoow Codmaal AI. Magacaaga geli. Waxaad isticmaali kartaa makarafoonka kiiboodhka.':'Geli email ama telefoonkaaga.',true)}}/>
 {status}{(register?['owner','business','email','password']:['email','password']).map((k,i)=><View key={k} style={i===guided?{borderLeftWidth:3,borderColor:'#d2042d',paddingLeft:10}:null}><Field value={auth[k]} label={({owner:'Magacaaga',business:'Ganacsiga',email:'Email / telefoon',password:'Password'})[k]} secret={k==='password'} onChange={v=>U({...auth,[k]:v})}/>{guided===i&&k!=='password'&&<Button label="Xiga" press={()=>{Guide(i+1);say(k==='owner'?'Magaca ganacsigaaga geli.':k==='business'?'Geli iimaylka ama telefoonkaaga.':'Geli furaha sirta ah. Ha ku dhawaaqin.',true)}}/>}</View>)}
 {register&&<View style={s.row}>{['USD','SLSH','SOS'].map(currency=><Button key={currency} label={currency} primary={(auth.currency||'USD')===currency} press={()=>U({...auth,currency})}/>)}</View>}
 <Button primary label={register?'Diiwaangeli':'Gal'} disabled={busy||!base} press={login}/><Button label={register?'Koonto ayaan leeyahay':'Koonto cusub'} press={()=>{Guide(-1);G(!register);U({})}}/></ScrollView>
}
