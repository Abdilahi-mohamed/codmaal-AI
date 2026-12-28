import React,{useState,useRef} from 'react'
import {View,Text,ScrollView,Alert,Image,Modal} from 'react-native'
import {Button,Field,s} from '../../components/Controls'
import {Pressable} from 'react-native'
import {Feather} from '@expo/vector-icons'
export function VoicePanel({busy,teach,say,run,mic,recording,hint,pending,text,T,interpret}){
 return <View style={s.card}>
 <Pressable accessibilityRole="button" accessibilityLabel="Makarafoon" style={s.mic} disabled={busy} onPress={()=>teach?say('Taabo si aad u bilowdo ama u joojiso codka.',true):run(mic)}><Feather size={46} color="white" name={recording?'square':'mic'}/></Pressable>
 <Text style={s.center}>{recording?'Waan ku dhagaysanayaa…':hint}</Text>
 <Field label={pending?'Sax xogta':'Hadal ama qor'} value={text} onChange={T}/>
 <View style={s.row}><Button icon="volume-2" label="Ii celi" press={()=>say(hint,true)}/><Button primary label="Falanqee" disabled={!text||recording||busy} press={()=>run(()=>interpret(text))}/></View></View>
}
