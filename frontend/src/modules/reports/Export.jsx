import React,{useState,useRef} from 'react'
import {View,Text,ScrollView,Alert,Image,Modal} from 'react-native'
import {Button,Field,s} from '../../components/Controls'
import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'
import {File,Paths} from 'expo-file-system'
function escape(v){return String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
async function output(title,rows,mode){
 const html='<html><meta charset="utf-8"/><style>body{padding:28px;font:16px sans-serif}h1{border-bottom:4px solid #d2042d}td{padding:10px;border-bottom:1px solid #ddd}table{width:100%}</style><h1>'+escape(title)+'</h1><table>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+escape(x)+'</td>').join('')+'</tr>').join('')+'</table></html>'
 if(mode==='Print')return Print.printAsync({html})
 if(!await Sharing.isAvailableAsync())throw Error('Wadaagistu lama heli karo.')
 let file
 if(mode==='CSV'){
   file=new File(Paths.cache,'codmaal-'+Date.now()+'.csv')
   file.create()
   file.write(rows.map(r=>r.map(x=>'"'+String(x??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n'))
 }else file=new File((await Print.printToFileAsync({html})).uri)
 try{await Sharing.shareAsync(file.uri)}finally{if(file.exists)file.delete()}
}
export function Export({title,rows,run}){
 return <View style={s.wrap}>{['PDF','Print','CSV'].map(mode=><Button key={mode} label={mode} press={()=>run(()=>output(title,rows,mode))}/>)}</View>
}
