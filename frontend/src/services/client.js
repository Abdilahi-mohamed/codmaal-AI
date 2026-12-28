import * as Secure from 'expo-secure-store'
import {createClient} from './api'
const url=process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/,'')
export const base=url&&(__DEV__||url.startsWith('https://'))?url:null
export const api=createClient(base,{
 read:async()=>JSON.parse(await Secure.getItemAsync('codmaal')||'null'),
 write:v=>v?Secure.setItemAsync('codmaal',JSON.stringify(v)):Secure.deleteItemAsync('codmaal')
})
