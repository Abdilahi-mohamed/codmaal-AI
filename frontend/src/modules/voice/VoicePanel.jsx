import React from 'react'
import {View,Text,Pressable,TextInput,ScrollView,StyleSheet} from 'react-native'
import {Feather} from '@expo/vector-icons'
import {money,command,quantityLabel} from './sales'

const tabs=['Cod duub','Arag xogta','Natiijada']
const icons=['mic','list','bar-chart-2']
const mint='#70ebbb', ink='#071b17'
export function Button({label,press,disabled,icon}){
 return <Pressable accessibilityRole="button" disabled={disabled} onPress={press}
   style={[s.button,disabled&&{opacity:0.45}]}>
   <Feather name={icon} size={19} color={ink}/><Text style={s.bold}>{label}</Text>
 </Pressable>
}
function Row({name,count,price,press,disabled}){
 const Wrapper=press?Pressable:View
 const style=press?s.cell:s.header
 return <Wrapper onPress={press} disabled={disabled} accessibilityRole={press?'button':undefined} style={s.row}>
  <Text style={[style,{flex:2}]}>{name}</Text>
  <Text style={[style,{flex:1.45,textAlign:'center'}]}>{count}</Text>
  <Text style={[style,{flex:1.4,textAlign:'right'}]}>{price}</Text>
 </Wrapper>
}
export function VoicePanel({home,hold,release,tab,book,sum,text,onText,busy,transcribing,message,speaking,preparing,recording,
 editing,edit,navigate,mic,submit,replay}){
 const draft=command(text)
 const locked=busy||recording
 const active=recording&&!transcribing
 return <View style={s.page}>
  <View style={s.tabs}>
   {tabs.map((label,i)=><Pressable key={label} accessibilityRole="tab" accessibilityState={{selected:i===tab}}
     disabled={locked} onPress={()=>navigate(i)} style={[s.tab,tab===i&&s.selected]}>
     <Feather name={icons[i]} color={tab===i?mint:'#acbdb8'} size={20}/>
     <Text style={[s.label,tab===i&&{color:mint}]}>{label}</Text>
   </Pressable>)}
  </View>
  <ScrollView key={tab} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
   <Pressable disabled={locked} onPress={home}><Text style={s.meta}>←  CODMAAL   /   {book.date.split('-').reverse().join('.')}</Text></Pressable>
   <Text style={s.title}>{tab===0?(editing===null?'Diiwaangeli iib':'Sax iibka'):tab===1?'Xogta maanta':'Xisaabta maanta'}</Text>
   {message?<Text accessibilityRole="alert" style={s.error}>{message}</Text>:null}
   {tab===0&&<>
    <Pressable accessibilityRole="button" accessibilityLabel={active?'Jooji duubista':'Bilow duubista'}
      disabled={busy&&!active} onLongPress={hold} delayLongPress={240} onPressOut={release} onPress={mic} style={[s.mic,active&&{backgroundColor:'#ff9685'}]}>
      <Feather name={active?'square':'mic'} size={44} color={ink}/>
    </Pressable>
    <Text style={s.center}>{transcribing?'Codka ayaan fahmayaa…':active?'Waan ku dhegaysanayaa…':'Taabo ama hay makarafoonka oo hadal'}</Text>
    <View style={s.card}>
      <Text style={s.body}>"Maanta waxaan iibiyay afar kiisho sonkor ah, kiish kastaana waa toban doollar."</Text>
     <Text style={s.note}>Markaad joojiso duubista, iibku si toos ah ayuu u kaydsamaa. Dheh “Ii sheeg natiijada” si aad u maqasho xisaabta maanta.</Text>
    </View>
    <TextInput accessibilityLabel="Alaabta, tirada iyo qiimaha" placeholder="Ama qor, tusaale Bariis 3 5"
      placeholderTextColor="#96aaa4" style={s.input} value={text} editable={!locked}
      onChangeText={onText} onSubmitEditing={submit} returnKeyType="done"/>
    {draft?.name&&<View style={s.card}>
     <Row name="Alaabta" count="Tirada" price={'Halkii '+(draft.measure||'xabbo')}/>
     <Row name={draft.name} count={quantityLabel([draft])} price={money(draft.unit)}/>
     <Text style={s.body}>Wadarta guud  {money(draft.quantity*draft.unit)}</Text>
    </View>}
    {!locked&&!!text.trim()&&<Button label={draft?.today?'Dhagayso natiijada':editing===null?'Diiwaangeli qoraalka':'Kaydi sixitaanka'} press={submit} icon="check"/>}
   </>}
   {tab===1&&<>
    <Button label="Ku dar iib" icon="plus" press={()=>navigate(0)}/>
    <View style={s.table}>
     <Row name="Alaabta" count="Tirada" price="Qiimaha"/>
     {book.rows.map((row,index)=><View key={index}>
       <Row name={row.name} count={quantityLabel([row])} price={money(row.unit)}
         disabled={busy} press={()=>edit(index)}/>
       <Text style={s.note}>{row.quantity} xabbo × {money(row.unit)} = {money(row.quantity*row.unit)}</Text>
     </View>).reverse()}
    </View>
    <Text style={s.note}>{book.rows.length?'Qiimuhu waa halkii halbeeg. Taabo saf si aad u saxdo.':'Maanta wax iib ah lama diiwaangelin. Ka bilow Cod duub.'}</Text>
    {!!book.rows.length&&<Text style={s.body}>Wadarta maanta  {money(sum.cents)}</Text>}
   </>}
   {tab===2&&<>
    <View style={s.card}>
     <Text style={s.note}>Wadarta iibka maanta</Text>
     <Text adjustsFontSizeToFit numberOfLines={1} style={s.total}>{money(sum.cents)}</Text>
     <Text style={s.body}>{quantityLabel(book.rows)}  ·  {book.rows.length} diiwaan</Text>
     {!!book.opening&&<Text style={s.note}>Waxaa ku jira {money(book.opening)} oo hore loo kaydiyey.</Text>}
    </View>
    {book.rows.map((row,index)=><View key={index} style={s.detail}>
      <Text style={[s.body,{flex:1}]}>{row.name} · {quantityLabel([row])} × {money(row.unit)}</Text>
      <Text style={s.body}>{money(row.quantity*row.unit)}</Text>
    </View>)}
    {preparing&&<Text accessibilityLiveRegion="polite" style={s.note}>Codka xisaabta ayaan diyaarinayaa…</Text>}
    <Button label={speaking?'Jooji codka':'Dhagayso xisaabta oo dhan'} icon={speaking?'square':'volume-2'} disabled={busy} press={replay}/>
   </>}
  </ScrollView>
 </View>
}
export const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#091412'},
 tabs:{flexDirection:'row',padding:8,gap:4,backgroundColor:'#11221f'},
 tab:{flex:1,alignItems:'center',justifyContent:'center',paddingVertical:12,gap:7,borderRadius:13},
 selected:{backgroundColor:'#193d34'},
 label:{fontSize:13,fontWeight:'600',color:'#c2d1cd',textAlign:'center'},
 content:{padding:20,gap:16,paddingBottom:60,width:'100%',maxWidth:640,alignSelf:'center'},
 meta:{color:mint,letterSpacing:1.6,fontSize:12,fontWeight:'700',marginTop:10},
 title:{fontSize:29,fontWeight:'700',color:'white'},
 mic:{width:116,height:116,borderRadius:58,alignSelf:'center',alignItems:'center',justifyContent:'center',backgroundColor:mint,borderWidth:8,borderColor:'#21483d',marginTop:10},
 center:{color:'#deeee9',textAlign:'center',fontSize:16,marginBottom:6},
 card:{padding:18,gap:10,borderRadius:18,backgroundColor:'#142724'},
 note:{color:'#afc5bf',lineHeight:21,fontSize:15},
 body:{color:'white',fontSize:17,lineHeight:24},
 input:{borderWidth:1,borderColor:'#405c54',borderRadius:14,padding:15,color:'white',fontSize:16},
 button:{flexDirection:'row',alignItems:'center',justifyContent:'center',backgroundColor:mint,padding:16,gap:10,borderRadius:14},
 bold:{color:ink,fontWeight:'700',fontSize:16},
 error:{color:'#ffaf99',fontSize:16},
 table:{borderRadius:14,overflow:'hidden',backgroundColor:'#142724'},
 row:{flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderColor:'#263d37',padding:14},
 header:{color:mint,fontWeight:'600'},
 cell:{color:'white',fontSize:16},
 total:{fontSize:42,color:mint,fontWeight:'700'},
 detail:{flexDirection:'row',gap:12}
})
