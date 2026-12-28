import React,{useState,useRef} from 'react'
import {View,Text,ScrollView,Alert,Image,Modal} from 'react-native'
import {Button,Field,s} from '../../components/Controls'
import {Export} from './Export'
import {metricNames,report} from '../transactions/forms'
export function Reports({w,run,api,say}){
 const [from,F]=useState(''),[to,T]=useState(''),[range,R]=useState(null)
 const current=range||w
 const rows=Object.entries(metricNames).map(([k,l])=>[l,current.summary[k]])
 const balance=Object.entries(current.summary.accounts)
 function load(a,b){run(async()=>R(await api.call('workspace?from='+encodeURIComponent(a)+'&to='+encodeURIComponent(b))))}
 function days(n){const now=Date.now()+10800000;const a=new Date(now-(n-1)*86400000).toISOString().slice(0,10),b=new Date(now).toISOString().slice(0,10);F(a);T(b);load(a,b)}
 return <><View style={s.card}><View style={s.wrap}>{[1,7,30,365].map(n=><Button key={n} label={n+'d'} press={()=>days(n)}/>)}</View>
 <Field label="Bilow · YYYY-MM-DD" value={from} onChange={F}/><Field label="Dhammaad · YYYY-MM-DD" value={to} onChange={T}/>
 <Button label="Soo saar" primary press={()=>load(from,to)}/></View>
 <View style={s.card}><Text style={s.h2}>{w.currency}</Text>
 {rows.map(([k,v])=><Text style={s.text} key={k}>{k} · {v}</Text>)}
 <Text style={s.dim}>Kaydka iyo daymuhu waa hadhaaga hadda.</Text>
 <Button label="Ii akhri" icon="volume-2" press={()=>say(report(current),true)}/>
 <Export title={w.data.business+' · '+w.currency} rows={[...rows,['Xisaabta','Debit − credit'],...balance]} run={run}/>
 </View><View style={s.card}><Text style={s.h2}>Debit − credit</Text>{balance.map(([k,v])=><Text style={s.dim} key={k}>{k} · {v}</Text>)}</View></>
}
