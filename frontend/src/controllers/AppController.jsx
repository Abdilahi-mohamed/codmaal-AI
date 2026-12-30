import React,{useState,useEffect,useRef} from 'react'
import {BackHandler,Platform} from 'react-native'
import {randomUUID} from 'expo-crypto'
import {File,Paths} from 'expo-file-system'
import {Menu} from '../modules/lessons/Menu'
import * as Speech from 'expo-speech'
import {useAudioPlayer,useAudioRecorder,AudioModule,RecordingPresets,setAudioModeAsync} from 'expo-audio'
import {base,api} from '../services/client'
import {editText,recordEntry,speechParts,today,totals,report} from '../modules/voice/sales'
import {VoicePanel} from '../modules/voice/VoicePanel'


export function AppScreen(){
 const [health,H]=useState({})
 const [busy,B]=useState(true),[message,N]=useState('')
 const [recording,R]=useState(false),[text,T]=useState('')
 const [tab,setTab]=useState(0)
 const [speaking,setSpeaking]=useState(false)
 const [transcribing,setTranscribing]=useState(false)
 const [speed,Speed]=useState(1)
 const endpoint=action=>'ai/'+action
 const [mode,M]=useState(null),[account,U]=useState('')
 function event(action){api.call('mobile/event',{action}).catch(()=>{})}
 async function login(email,password){
   if(!base)throw Error('Hubi cinwaanka adeegga Codmaal.')
   await api.login(false,{email,password,device:Platform.OS})
   const data=await loadDay()
   U(data.account)
   event(mode)
 }
 function choose(mode){
   stopVoice();M(mode);N('');T('');setTab(0);setEditing(null)
   if(account&&mode)event(mode)
 }
 const [book,setBook]=useState({date:today(),rows:[],opening:0})
 const [editing,setEditing]=useState(null)
 const player=useAudioPlayer(null)
 const clip=useRef(null),sequence=useRef(0),playback=useRef(null)
 function stopVoice(){
   playback.current?.remove()
   playback.current=null
   setSpeaking(false)
   sequence.current++
   Speech.stop()
   player.pause()
   if(clip.current?.exists)clip.current.delete()
   clip.current=null
 }
 const cfg=health.voice||{}
 useEffect(()=>{if(cfg.TTS_RATE)Speed(cfg.TTS_RATE)},[cfg.TTS_RATE])
 const recorder=useAudioRecorder({...RecordingPresets.HIGH_QUALITY,isMeteringEnabled:true})
 const lock=useRef(false),timer=useRef()
 function say(text){
   stopVoice()
   setSpeaking(true)
   const id=sequence.current
   const parts=speechParts(text)
   let index=0
   function next(){
     if(id!==sequence.current)return
     playback.current?.remove()
     playback.current=null
     if(index===parts.length)return setSpeaking(false)
     playPart(parts[index++],id,next)
   }
   next()
 }
 async function playPart(t,id,next,rate=speed){
   const localTts=cfg.TTS_PROVIDER==='local_mms'
   if(health.tts){
     try{
       const audio=await api.call(endpoint('speech'),{text:t})
       const b64=await new Promise((resolve,reject)=>{
         const reader=new FileReader()
         reader.onload=()=>resolve(String(reader.result).split(',')[1])
         reader.onerror=reject;reader.readAsDataURL(audio)
       })
       if(id!==sequence.current)return
       const file=new File(Paths.cache,'voice-'+randomUUID()+(localTts?'.wav':'.mp3'))
       file.create();file.write(b64,{encoding:'base64'})
       const previous=clip.current
       clip.current=file;player.replace(file.uri);player.setPlaybackRate(rate);player.volume=cfg.TTS_VOLUME??1
       if(previous?.exists)previous.delete()
       playback.current=player.addListener('playbackStatusUpdate',state=>{if(state.didJustFinish)next()})
       player.play()
       return
     }catch{if(id!==sequence.current)return;playback.current?.remove();N('Adeegga codka lama heli karo. Codka qalabka ayaa la isticmaalayaa.')}
   }
   Speech.speak(t,{language:cfg.TTS_LANGUAGE&&cfg.TTS_LANGUAGE!=='auto'?cfg.TTS_LANGUAGE:'so-SO',
     voice:cfg.TTS_VOICE==='auto'?undefined:cfg.TTS_VOICE,pitch:cfg.TTS_PITCH,volume:cfg.TTS_VOLUME,rate,onDone:next,onError:()=>{if(id===sequence.current){setSpeaking(false);N('Hubi codka qalabka.')}}})
 }
 async function finish(){
   holding.current=false
   clearInterval(timer.current)
   setTranscribing(true)
   try{
     await recorder.stop()
     let audio,mime='audio/m4a'
     if(Platform.OS==='web'){
       try{
         const blob=await (await fetch(recorder.uri)).blob()
         mime=blob.type.split(';')[0]||'audio/webm'
         audio=new Uint8Array(await blob.arrayBuffer())
       }finally{URL.revokeObjectURL(recorder.uri)}
     }else{
       const file=new File(recorder.uri)
       try{audio=await file.bytes()}finally{if(file.exists)file.delete()}
     }
     await setAudioModeAsync({allowsRecording:false})
     const result=await api.call(endpoint('transcribe'),audio,mime).catch(e=>{
       if(e.status===503){H(h=>({...h,stt:false}));return null}
       throw e
     })
     if(!result)return N('Whisper lama heli karo. Qoraal isticmaal.')
     T(result.text)
     await interpret(result.text)
   }finally{setTranscribing(false);R(false);await setAudioModeAsync({allowsRecording:false}).catch(()=>{})}
 }
 const holding=useRef(false),released=useRef(false)
 function hold(){
   if(recording||busy)return
   holding.current=true
   released.current=false
   run(async()=>{
    try{
     await mic()
     if(released.current)await finish()
    }catch(e){holding.current=false;throw e}
   })
 }
 function release(){
   if(!holding.current)return
   holding.current=false
   released.current=true
   if(!lock.current&&recorder.getStatus().isRecording)run(finish)
 }
 async function mic(){
   if(recording)return finish()
   if(!health.stt){
     if(!base)throw Error('Hubi cinwaanka adeegga Codmaal.')
     const info=await api.call('health')
     H(info)
     if(!info.stt)throw Error('Adeegga codka lama heli karo. Qoraal isticmaal.')
   }
   setTab(0)
   T('')
   stopVoice()
   if(!(await AudioModule.requestRecordingPermissionsAsync()).granted)throw Error('Oggolow makarafoonka.')
   await setAudioModeAsync({allowsRecording:true,playsInSilentMode:true})
   try{
     await recorder.prepareToRecordAsync()
     recorder.record();R(true)
   }catch(error){
     await setAudioModeAsync({allowsRecording:false})
     throw error
   }
   const deadline=Date.now()+1000*(cfg.VOICE_MAX_DURATION_SECONDS||120)
   let heard=0
   timer.current=setInterval(()=>{
     const now=Date.now()
     if(recorder.getStatus().metering>-40)heard=now
     if(now>=deadline||(!holding.current&&cfg.VOICE_AUTO_STOP&&heard&&now-heard>=cfg.VOICE_SILENCE_TIMEOUT_MS))run(finish)
   },100)
 }

 async function run(task){
   if(lock.current)return
   lock.current=true
   B(true)
   N('')
   try{await task()}
   catch(error){
     if(error.status===401||error.status===403&&error.message==='Forbidden'){
       U('');setBook({date:today(),rows:[],opening:0});setEditing(null);T('')
     }
     N(error.message)
   }
   finally{lock.current=false;B(false)}
 }
 async function loadDay(){
   const data=await api.call('mobile/day')
   setBook(data)
   return data
 }
 useEffect(()=>{
   run(async()=>{
     if(base&&await api.start()){
       const data=await loadDay()
       U(data.account)
     }
   })
   if(base)api.call('health').then(H).catch(()=>{})
   return ()=>{clearInterval(timer.current);sequence.current++;playback.current?.remove();Speech.stop()}
 },[])
 useEffect(()=>{
   const check=setInterval(()=>{
     if(account&&!lock.current&&!recording&&book.date!==today()){
       stopVoice()
       setEditing(null)
       T('')
       run(()=>loadDay())
     }
   },10000)
   return ()=>clearInterval(check)
 },[account,book.date,recording])
 async function navigate(index,read=false){
   stopVoice()
   if(index===tab&&index===0&&!read)return
   setTab(index)
   // Returning to the microphone should not wait for the server or discard a draft.
   if(index===0&&book.date===today())return
   const data=await loadDay()
   if(editing!==null||data.date!==book.date||read){setEditing(null);T('')}
   if(index===2)event('Natiijada')
   if(read)say(report(totals(data.rows,data.opening),data.rows))
 }
 async function interpret(value){
   stopVoice()
   let result
   try{result=await recordEntry(value,book,editing,api.call)}
   catch(error){
     if(error.status===409){
       await loadDay()
       setEditing(null);T('');setTab(1)
     }
     throw error
   }
   if(result.today)return navigate(2,true)
   setBook(result)
   setEditing(null)
   T('')
   setTab(1)
 }
 function edit(index){
   stopVoice()
   const row=book.rows[index]
   T(editText(row))
   setEditing(index)
   N('')
   setTab(0)
 }
 useEffect(()=>{
   if(!account||mode!=='Ku shaqee')return
   const listener=BackHandler.addEventListener('hardwareBackPress',()=>{
     if(!lock.current&&!recording)choose(null)
     return true
   })
   return ()=>listener.remove()
 },[account,mode,recording])
 const sum=totals(book.rows,book.opening)
 if(!account||mode!=='Ku shaqee')return <Menu {...{mode,choose,account,message,busy,event}} login={(e,p)=>run(()=>login(e,p))} logout={()=>run(async()=>{U('');setBook({date:today(),rows:[],opening:0});await api.logout()})}/>
 return <VoicePanel home={()=>choose(null)} {...{tab,book,sum,text,busy,transcribing,message,speaking,recording,editing,edit}}
   onText={T} navigate={index=>run(()=>navigate(index))}
   hold={hold} release={release} mic={()=>run(mic)} submit={()=>run(()=>interpret(text))}
   replay={()=>speaking?stopVoice():say(report(sum,book.rows))}/>
}
