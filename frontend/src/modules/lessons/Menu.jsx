import React,{useState,useEffect,useRef} from 'react'
import {BackHandler,Text,View,Pressable,TextInput,ScrollView} from 'react-native'

import {useAudioPlayer,setAudioModeAsync} from 'expo-audio'
import {groups} from './clips'
import {s,Button} from '../voice/VoicePanel'
import * as Secure from 'expo-secure-store'

export function Menu({mode,choose,login,logout,account,busy,message,event}){
 const [email,E]=useState(''),[password,P]=useState('')
 const [section,S]=useState(null),[active,A]=useState(null),[done,D]=useState(false)
 const [error,F]=useState('')
 const key='vowels.'+account
 const player=useAudioPlayer(null)
 const subscription=useRef(),timer=useRef()
 useEffect(()=>{if(account)Secure.getItemAsync(key).then(v=>D(v==='yes')).catch(()=>F('Horumarka lama akhrin karo.'))
 return ()=>{subscription.current?.remove();clearTimeout(timer.current)}},[key])
 function stop(){
  subscription.current?.remove()
  clearTimeout(timer.current)
  player.pause()
  A(null)
 }
 function play(index,all=false){
  stop()
  const items=groups[section].items
  A(index)
  player.replace(items[index][1])
  subscription.current=player.addListener('playbackStatusUpdate',state=>{
   if(!state.didJustFinish)return
   subscription.current.remove()
   if(all&&index+1<items.length)timer.current=setTimeout(()=>play(index+1,true),360)
   else{
    A(null)
    if(all&&section===0){
     D(true)
     Secure.setItemAsync(key,'yes').catch(()=>F('Horumarka lama kaydin.'))
    }
   }
  })
  player.play()
 }
 const lesson=groups[section]
 function back(){
   stop()
   if(lesson)S(null)
   else{P('');choose(null)}
 }
 useEffect(()=>{
   if(!mode)return
   const listener=BackHandler.addEventListener('hardwareBackPress',()=>{
     if(!busy)back()
     return true
   })
   return ()=>listener.remove()
 },[mode,section,busy,account])
 return <ScrollView style={s.page} keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,{flexGrow:1,justifyContent:'center',maxWidth:450}]}>
  <Text style={[s.meta,{textAlign:'center'}]}>CODMAAL   /   AF SOOMAALI</Text>
  <Text style={[s.title,{textAlign:'center',marginBottom:12}]}>{lesson?.title||(!mode?'Soo dhowow':account?'Baro':'Soo gal')}</Text>
  {busy&&<Text accessibilityLiveRegion="polite" style={s.center}>Fadlan sug…</Text>}
  {!!(message||error)&&<Text style={s.error}>{message||error}</Text>}
  {!mode?<>
    <Button label="Baro" icon="book-open" press={()=>choose('Baro')} disabled={busy}/>
    <Button label="Ku shaqee" icon="mic" press={()=>choose('Ku shaqee')} disabled={busy}/>
  </>:!account?<>
    <TextInput style={s.input} placeholderTextColor="#acc" placeholder="Iimayl ama telefoon (+252…)" autoCapitalize="none" autoCorrect={false} value={email} onChangeText={E}/>
    <TextInput style={s.input} placeholderTextColor="#acc" placeholder="Furaha sirta" secureTextEntry returnKeyType="go" onSubmitEditing={()=>{if(!busy&&email.trim()&&password){login(email.trim(),password);P('')}}} value={password} onChangeText={P}/>
    <Button label="Gal" icon="log-in" disabled={busy||!email.trim()||!password} press={()=>{login(email.trim(),password);P('')}}/>
  </>:!lesson?<>
    {groups.map(({title},i)=>{
     const locked=!done&&(i===1||i===2)
     return <Button key={title} label={title} icon={locked?'lock':!i&&done?'check-circle':'play-circle'} disabled={locked} press={()=>{S(i);event(title);setAudioModeAsync({playsInSilentMode:true}).catch(()=>{})}}/>
    })}
    {!done&&<Text style={s.note}>Dhegayso dhammaan shaqallada si aad u furto shibbanayaasha iyo isku xidhka.</Text>}
  </>:<>
    <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,justifyContent:'center'}}>
     {lesson.items.map(([label,,prompt],i)=><Pressable key={label} accessibilityRole="button" accessibilityLabel={prompt} onPress={()=>play(i)} style={{padding:14,minWidth:62,width:section===3?'100%':undefined,borderRadius:16,backgroundColor:active===i?'#70ebbb':'#18342e'}}>
      <Text style={[s.body,{fontSize:section===3?17:21,textAlign:'center',color:active===i?'#071b17':'white'}]}>{label}</Text></Pressable>)}
    </View>
    {section!==3&&<Text style={s.center}>{active===null?'Taabo si aad u maqasho dhawaaqa':lesson.items[active][2]}</Text>}
    <Button icon={active===null?'play':'square'} label={active===null?'Dhegayso dhammaan':'Jooji'} press={()=>active===null?play(0,true):stop()}/>
    {done&&!section&&<Text style={s.center}>Waad dhammaysay shaqallada!</Text>}
  </>}
  {!!mode&&<Pressable disabled={busy} onPress={back}><Text style={s.center}>← Dib u noqo</Text></Pressable>}
  {!!account&&!mode&&<Pressable disabled={busy} onPress={logout}><Text style={s.note}>Ka bax akoonka</Text></Pressable>}
 </ScrollView>
}
