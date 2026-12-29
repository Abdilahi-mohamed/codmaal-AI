import {Form} from '../modules/transactions/EntryForm'
import {Manage} from '../modules/team/Manage'
import {Reports} from '../modules/reports/Reports'
import {History} from '../modules/inventory/History'
import {Login} from '../modules/auth/Login'
import {VoicePanel} from '../modules/voice/VoicePanel'
import {base,api} from '../services/client'
import {navigation,pages,icons,voiceRoute} from '../routes/navigation'
import {modules,titles,describe,metricNames} from '../modules/transactions/forms'
import {randomUUID} from 'expo-crypto'
import {File,Paths} from 'expo-file-system'
import {Button,Field,s,Teaching} from '../components/Controls'
import React,{useState,useEffect,useRef} from 'react'
import {View,Text,ScrollView,TextInput,Pressable,StyleSheet,ActivityIndicator,Share,Modal,Alert,RefreshControl,KeyboardAvoidingView,Platform} from 'react-native'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import {StatusBar} from 'expo-status-bar'
import {Feather} from '@expo/vector-icons'
import * as Secure from 'expo-secure-store'
import * as Speech from 'expo-speech'
import * as ImagePicker from 'expo-image-picker'
import {useAudioPlayer,useAudioRecorder,AudioModule,RecordingPresets,setAudioModeAsync} from 'expo-audio'
export function AppScreen(){
 const [w,W]=useState(null),[health,H]=useState({}),[page,P]=useState('Home'),[message,N]=useState(''),[busy,B]=useState(false)
 const [guided,Guide]=useState(-1)
 const [register,G]=useState(true),[auth,U]=useState({}),[text,T]=useState(''),[pending,Y]=useState(null),[query,Q]=useState('')
 const [voice,V]=useState(true),[simple,S]=useState(true),[recording,R]=useState(false),[hint,L]=useState(pages.Home[1])
 const [teach,Teach]=useState(false),[speed,Speed]=useState(.9),[english,English]=useState(false),[tour,Tour]=useState(false)
 const [offline,Offline]=useState(false),[queue,Queue]=useState([])
 const scope=w&&'queue.'+w.tenant+'.'+w.uid+'.'+w.branchId
 const progress=w&&'tour.'+w.tenant+'.'+w.uid
 useEffect(()=>{
   Queue([])
   let current=true
   if(scope)Secure.getItemAsync(scope).then(v=>{if(current)Queue(JSON.parse(v||'[]'))}).catch(()=>N('Kaydka lama heli karo.'))
   return ()=>{current=false}
 },[scope])
 useEffect(()=>{
   if(progress)Secure.getItemAsync(progress).then(p=>{
     if(p!=='done'){Tour(true);if(p&&navigation(w).includes(p)){P(p);L(pages[p][1])}}
   })
 },[progress])
 useEffect(()=>{
   if(!scope||pending||recording)return
   const timer=setInterval(()=>{if(!lock.current)run(refresh)},offline?12000:60000)
   return ()=>clearInterval(timer)
 },[scope,pending,recording,offline])
 async function keep(items){
   if(items.length>8)throw Error('Marka hore isku xidh diiwaannada kaydsan.')
   await Secure.setItemAsync(scope,JSON.stringify(items))
   Queue(items)
 }
 async function submit(cmd,key=randomUUID(),saved=false){
   try{
     const result=await api.call('prepare',{command:cmd,branchId:w.branchId,key})
     Offline(false)
     if(result.duplicate){await keep(queue.filter(x=>x.key!==key));return refresh()}
     propose(result)
   }catch(e){
     if(e.status||saved||!['sale','expense'].includes(cmd.action))throw e
     Offline(true)
     Alert.alert('Internet ma jiro','Qabyo ahaan ugu kaydi telefoonka?',[{text:'Maya'},{text:'Kaydi',onPress:()=>run(()=>keep([...queue,{key,cmd}]))}])
   }
 }
 const review=build=>run(()=>submit(build()))
 const mutate=(path,body)=>run(async()=>{const next=await api.call(path,body);if(next.data)W(next);else await refresh();N('Waa la kaydiyey.')})
 const [cloud,Cloud]=useState(false)
 const player=useAudioPlayer(null)
 const clip=useRef(null),sequence=useRef(0)
 function stopVoice(){
   sequence.current++
   Speech.stop()
   player.pause()
   if(clip.current?.exists)clip.current.delete()
   clip.current=null
 }
 const recorder=useAudioRecorder(RecordingPresets.HIGH_QUALITY)
 const lock=useRef(false),scroll=useRef(null),timer=useRef()
 async function say(t,force=false,rate=speed){
   L(t)
   if(!voice&&!force)return
   stopVoice()
   const id=sequence.current
   if(w&&health.tts&&cloud&&!offline){
     try{
       const audio=await api.call('ai/speech',{text:t})
       const b64=await new Promise((resolve,reject)=>{
         const reader=new FileReader()
         reader.onload=()=>resolve(String(reader.result).split(',')[1])
         reader.onerror=reject;reader.readAsDataURL(audio)
       })
       if(id!==sequence.current)return
       const file=new File(Paths.cache,'voice-'+randomUUID()+'.mp3')
       file.create();file.write(b64,{encoding:'base64'})
       clip.current=file;player.replace(file.uri);player.setPlaybackRate(rate);player.play()
       return
     }catch{if(id!==sequence.current)return;N('OpenRouter TTS lama heli karo. Codka qalabka ayaa la isticmaalayaa.')}
   }
   Speech.speak(t,{language:'so-SO',rate,onError:()=>N('Hubi codka Soomaaliga ee qalabka.')})
 }
 async function run(fn){
   if(lock.current)return
   B(true);lock.current=true;N('')
   try{await fn()}catch(e){N(e.message);if(e.status===401){W(null);Y(null);stopVoice();Teach(false);T('');Queue([])}}
   finally{B(false);lock.current=false}
 }
 async function refresh(){
   try{W(await api.call('workspace'));Offline(false)}
   catch(e){if(!e.status)Offline(true);throw e}
 }
 useEffect(()=>{
   if(!base||(!__DEV__&&!base.startsWith('https://')))return N('Deji EXPO_PUBLIC_API_URL ee mobile/.env.')
   run(async()=>{H(await api.call('health'));if(await api.start())await refresh()})
   return ()=>{Speech.stop();clearTimeout(timer.current)}
 },[])
 const nav=w?navigation(w):[]
 function go(p,spoken=false){
   if(!nav.includes(p)||(recording&&!spoken))return
   if(tour)Secure.setItemAsync(progress,p)
   P(p);Q('');T('');N('');say(pages[p][1]);scroll.current?.scrollTo({y:0,animated:true})
 }
 function propose(p){
   if(p.message){if(pending)return N(p.message);return say(p.message)}
   Y(p);T('');say(describe(p.record,w.currency))
 }
 async function cancel(){Y(null);T('');say('Waa la joojiyey.');await api.call('cancel',{})}
 async function approve(){W(await api.approve(pending));Y(null);if(queue.some(x=>x.key===pending.key))await keep(queue.filter(x=>x.key!==pending.key));T('');say('Waa la kaydiyey.')}
 async function interpret(value,confidence=1){
   const t=value.trim().toLowerCase().replace(/[.!?]+$/,'')
   if(t==='si tartiib ah u sheeg')return say(hint,true,.65)
   if(t==='jooji codka'){V(false);return stopVoice()}
   if(t==='i caawi'||t==='bilow tababarka'){Tour(true);return say(pages[page][1],true)}
   if(!pending&&t==='dib u noqo')return go(nav[nav.indexOf(page)-1]||'Home',true)
   if(!pending&&t==='tallaabada xigta')return go(nav[nav.indexOf(page)+1]||'Home',true)
   if(['ii celi','mar kale ii sheeg','repeat'].includes(t))return say(hint,true)
   if(['maya','jooji','cancel','ha kaydin'].includes(t))return cancel()
   if(pending){
     if(/^(xaqiiji|haa,? kaydi|haa,? xaqiiji|confirm)$/.test(t)){
       if(confidence==null||confidence<.9){T('');return N('Codka lama hubin. Taabo Xaqiiji.')}
       return approve()
     }
     if(!/^(tirada|qiimaha|lacagta|quantity|price|amount) /.test(t))throw Error('Sax tirada ama jooji.')
   }else if(voiceRoute(t)){R(false);return go(voiceRoute(t),true)}
   propose(await api.call('ai/interpret',{text:value}))
 }
 async function finish(){
   clearTimeout(timer.current)
   try{
     await recorder.stop()
     await setAudioModeAsync({allowsRecording:false})
     const file=new File(recorder.uri)
     const audio=await file.bytes()
     file.delete()
     const result=await api.call('ai/transcribe',audio,'audio/m4a').catch(e=>{
       if(e.status===503){H(h=>({...h,stt:false}));return null}
       throw e
     })
     if(!result)return N('Codka OpenRouter lama heli karo. Taabo makarafoonka kiiboodhka.')
     T(result.text);await interpret(result.text,result.confidence)
   }finally{R(false)}
 }
 async function mic(){
   if(recording)return finish()
   if(!health.stt)throw Error('STT lama dejin. Qoraal isticmaal.')
   stopVoice()
   if(!(await AudioModule.requestRecordingPermissionsAsync()).granted)throw Error('Oggolow makarafoonka.')
   await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true})
   await recorder.prepareToRecordAsync()
   recorder.record();R(true);timer.current=setTimeout(()=>run(finish),24000)
 }
 async function camera(){
   if(!(await ImagePicker.requestCameraPermissionsAsync()).granted)throw Error('Oggolow kaamerada.')
   const result=await ImagePicker.launchCameraAsync({quality:.55})
   if(result.canceled)return
   const file=result.assets[0]
   const image=await new File(file.uri).bytes()
   propose(await api.call('ai/receipt',image,file.mimeType||'image/jpeg'))
 }
 function login(){
   const submit=()=>run(async()=>{
     await api.login(register,{...auth,remember:true,device:Platform.OS})
     U({});await refresh();P('Home');say(pages.Home[1])
   })
   if(register&&guided>=0)say([auth.owner,auth.business,auth.email,'Ma xaqiijinaysaa?'].join('. '),true)
   if(register)Alert.alert('Xaqiiji', [auth.owner,auth.business,auth.email,auth.currency||'USD'].join(' · '),[{text:'Jooji'},{text:'Xaqiiji',onPress:submit}])
   else submit()
 }
 const status=<>{busy&&<ActivityIndicator color="#ff4262"/>}{!!message&&<Text accessibilityRole="alert" style={s.error}>{message}</Text>}</>
 const brand=<View style={s.row}><Feather name="activity" size={30} color="#ff3455"/><Text style={s.h2}>Codmaal AI</Text></View>
 if(!w)return <Login {...{brand,register,Guide,say,status,auth,U,guided,busy,base,login,G}}/>
 const d=w.data
 const speakBox=<VoicePanel keyboardVoice={health.stt===false} {...{busy,teach,say,run,mic,recording,hint,pending,text,T,interpret}}/>
 const list={Sales:'sales',Purchases:'purchases',Inventory:'inventory',Expenses:'expenses',Customers:'customers',Debts:'customers',Suppliers:'suppliers',Accounts:'payments'}[page]
 const metrics=<View style={s.wrap}>{Object.entries(metricNames).filter(([k])=>w.summary[k]!=null).slice(0,page==='Reports'?20:4).map(([k,v])=><View key={k} style={s.metric}><Text style={s.dim}>{v}</Text><Text style={s.h2}>{w.summary[k]} {k==='stock'?'':w.currency}</Text></View>)}</View>
 const link=p=><Button key={p} icon={icons[p]} explain={pages[p][1]} label={english?p:pages[p][0]} primary={page===p} style={simple&&page==='Home'?s.tile:null} press={()=>go(p)}/>
 return <Teaching.Provider value={teach?t=>say(t,true):null}><ScrollView ref={scroll} contentContainerStyle={s.main} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={busy} onRefresh={()=>run(refresh)} tintColor="white"/>}>
 <View style={s.between}>{brand}<Button label={simple?'Pro':'Cod'} press={()=>S(!simple)}/></View>
 <Text style={s.dim}>{d.business} · {w.role} · {health.persistent?'MongoDB':'Kayd ku meel gaar ah'}</Text>
 <Text style={s.title}>{english?page:pages[page][0]}</Text>{page==='Home'&&w.summary.alerts.some(x=>!w.seen.includes(x))&&<Button icon="bell" label="Digniino cusub" press={()=>go('Alerts')}/>}
 {(!simple||page!=='Home')&&<ScrollView horizontal contentContainerStyle={s.row}>{nav.map(link)}</ScrollView>}
 {status}
 {offline&&<Text style={s.error}>Offline · AI lama heli karo. Iibka iyo kharashka qabyo ahaan u kaydi.</Text>}
 {queue.map(x=><View key={x.key} style={s.card}><Text style={s.dim}>Qabyo · {titles[x.cmd.action]}</Text><Button label="Dib u hubi" press={()=>run(()=>submit(x.cmd,x.key,true))}/><Button label="Tirtir" press={()=>Alert.alert('Tirtir qabyo?',undefined,[{text:'Jooji'},{text:'Tirtir',onPress:()=>run(()=>keep(queue.filter(i=>i.key!==x.key)))}])}/></View>)}
 {(tour||teach)&&<View style={s.card}><Text style={s.dim}>{pages[page][1]}</Text><View style={s.wrap}>
 <Button always label="Ii celi" press={()=>say(pages[page][1],true)}/>
 <Button always label={teach?'Ka bax barashada':'Baro badhamada'} primary={teach} press={()=>Teach(!teach)}/>
 {!teach&&<Button always label="Xiga" press={()=>go(nav[nav.indexOf(page)+1]||'Home')}/>}
 <Button always label="Dhammee" press={()=>{Tour(false);Teach(false);Secure.setItemAsync(progress,'done')}}/></View></View>}
 {page==='Home'&&!simple&&metrics}
 {page==='Home'&&w.announcements.length>0&&<Text style={s.dim}>{w.announcements[w.announcements.length-1].message}</Text>}
 {['Voice','Home'].includes(page)&&!pending&&speakBox}
 {page==='Home'&&simple&&<View style={s.wrap}>{nav.slice(2).map(link)}</View>}
 {page==='Expenses'&&health.vision&&w.allowed.includes('expense')&&<Button icon="camera" label="Rasiid · OpenRouter" press={()=>run(camera)}/>}
 {modules[page]?.filter(a=>w.allowed.includes(a)).map(a=><Form key={a+w.branchId+w.revision} w={w} action={a} review={review}/>)}
 {list&&<History key={list+w.branchId+w.revision} w={w} list={list} run={run} review={review}/>}
 {page==='Reports'&&<Reports key={w.branchId+w.revision} {...{w,api,run,say}}/>}
 {page==='Team'&&<Manage team key={w.branchId+w.revision} {...{w,mutate}}/>}
 {page==='Accounts'&&<View style={s.card}><Text style={s.h2}>Journal</Text>{d.journal.slice(-80).reverse().map((x,i)=><Text key={i} style={s.dim}>{x.date.slice(0,10)} · {x.debit} → {x.credit} · {x.cents/100}</Text>)}</View>}
  {page==='Insights'&&<View style={s.card}>{w.summary.trend.map(x=><Text key={x.date} style={s.text}>{x.date} · {x.amount} {w.currency}</Text>)}<Text style={s.dim}>Saadaasha berri · {w.summary.forecast??'Xog kuma filna'}</Text></View>}
 {page==='Alerts'&&<><Button label="Ii akhri" press={()=>say(w.summary.alerts.join('. ')||'Digniin ma jirto.',true)}/>{w.announcements.map((a,i)=><Text style={s.h2} key={i}>{a.message}</Text>)}{w.summary.alerts.map((x,i)=><Text key={i} style={s.text}>{x}</Text>)}<Button label={w.summary.alerts.length?'Waan akhriyey':'Digniin ma jirto'} press={()=>run(async()=>W(await api.call('seen',{})))}/></>}
 {page==='Settings'&&<>
 <Text style={s.h2}>{w.plan} · {w.currency}</Text>
 <Button label={english?'Menu · Somali':'Menu · English'} press={()=>English(!english)}/>
 <Button label="Bilow tababarka" press={()=>{Tour(true);go('Home');Secure.setItemAsync(progress,'Home')}}/>
 {health.tts&&<Button label={cloud?'Dami codka OpenRouter':'Daar codka OpenRouter'} press={()=>{if(cloud){stopVoice();Cloud(false)}else Alert.alert('OpenRouter TTS','Qoraalka ay ku jirto xogta ganacsigu wuxuu u gudbayaa adeegga codka. Adeeggu lacag ayuu ku kici karaa.',[{text:'Jooji'},{text:'Daar',onPress:()=>Cloud(true)}])}}/>}
 <Button label={'Xawaaraha '+speed+'×'} press={()=>Speed(speed===.9 ? .65 : speed===.65 ? 1.1 : .9)}/>
 <Manage key={w.branchId+w.revision+w.tickets.length} {...{w,mutate}}/><Button label={voice?'Dami codka':'Daar codka'} press={()=>{stopVoice();V(!voice)}}/>{w.branches.map(x=><Button key={x.id} label={x.name} primary={x.id===w.branchId} press={()=>run(async()=>W(await api.call('branch/select',{id:x.id})))}/>)}<Button label="Ka bax" icon="log-out" press={()=>run(async()=>{try{await api.logout()}finally{stopVoice();Cloud(false);W(null);T('');Y(null);Q('');Teach(false);Tour(false);Queue([]);Offline(false);P('Home');L(pages.Home[1])}})}/></>}
 </ScrollView>
 {page!=='Home'&&<View style={s.between}><Button label="Guudmar" icon="home" press={()=>go('Home')}/><Button primary icon="mic" label="Cod" press={()=>go('Voice')}/></View>}
 <Modal visible={!!pending} animationType="slide" onRequestClose={()=>!recording&&run(cancel)}><SafeAreaView style={s.bg}><ScrollView contentContainerStyle={s.main} keyboardShouldPersistTaps="handled"><Text style={s.h2}>Hubi xogta</Text>{status}
 <Button primary label="Xaqiiji" disabled={recording||busy||!!text} press={()=>run(approve)}/><Button label="Jooji" disabled={recording||busy} press={()=>run(cancel)}/>{pending&&speakBox}</ScrollView></SafeAreaView></Modal></Teaching.Provider>
}
