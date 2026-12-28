import React from 'react'
import {ScrollView} from 'react-native'
import {Button,s} from './Controls'
export function Choice({list,value,onChange}){
 return <ScrollView horizontal contentContainerStyle={s.row}>{list.map(x=><Button key={x.id} primary={x.id===value} label={x.name} press={()=>onChange(x.id)}/>)}</ScrollView>
}
