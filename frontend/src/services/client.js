import * as Secure from 'expo-secure-store'
import {createClient} from './api'
const url=process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/,'')||'https://codmaal-ai.onrender.com/api'
export const base=url&&(__DEV__||url.startsWith('https://'))?url:null
const sessionKey=__DEV__&&base?.startsWith('http://')?'codmaal.dev.'+base.replace(/[^A-Za-z0-9_.-]/g,'_'):'codmaal'
export const api=createClient(base,{
 read:async()=>JSON.parse(await Secure.getItemAsync(sessionKey)||'null'),
 write:v=>v?Secure.setItemAsync(sessionKey,JSON.stringify(v)):Secure.deleteItemAsync(sessionKey)
})
