import React,{createContext,useContext} from 'react'
import {Text,View,Pressable,TextInput} from 'react-native'
import {Feather} from '@expo/vector-icons'
import {s} from '../styles/theme'
export {s}
export const Teaching=createContext(null)
export function Button({label,icon,primary=false,press,disabled=false,style,explain,always}){
 const teach=useContext(Teaching)
 return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={teach&&!always?()=>teach(explain||label):press} disabled={disabled} style={({pressed})=>[s.button,primary&&s.red,style,(pressed||disabled)&&{opacity:.5}]}>{icon&&<Feather name={icon} color="white" size={21}/>}<Text style={s.text}>{label}</Text></Pressable>
}
export function Field({label,value,onChange,number,secret,inputRef}){
 return <View style={s.group}><Text style={s.dim}>{label}</Text><TextInput ref={inputRef} style={s.input} accessibilityLabel={label} autoCapitalize="none" autoCorrect={false} secureTextEntry={secret} keyboardType={number?'decimal-pad':'default'} value={String(value??'')} onChangeText={onChange}/></View>
}
