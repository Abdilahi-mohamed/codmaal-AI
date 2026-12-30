import {randomBytes,createHash,timingSafeEqual} from 'node:crypto'
import {derive} from '../auth/credentials.js'
import {check} from '../accounting/ledger.js'

const sessions=new Map()
const digest=value=>createHash('sha256').update(value).digest()
const sessionKey=token=>digest(token).toString('hex')
const lifetime=15*60*1000
let attempts=[]

export async function adminLogin(body={}){
    const now=Date.now()
    attempts=attempts.filter(item=>item.time>now-15*60*1000)
    check(attempts.length<5,'Too many attempts. Try again later.',429)

    const username=process.env.PLATFORM_ADMIN_USERNAME
    const salt=process.env.PLATFORM_ADMIN_PASSWORD_SALT
    const expected=process.env.PLATFORM_ADMIN_PASSWORD_HASH
    check(typeof username==='string'&&username.length>0&&username.length<=150,'Admin login is not configured.',503)
    check(/^[0-9a-f]{32}$/i.test(salt||'')&&/^[0-9a-f]{128}$/i.test(expected||''),'Admin login is not configured.',503)
    check(typeof body.username==='string'&&body.username.length<=150&&typeof body.password==='string'&&body.password.length<=128,'Invalid credentials.',403)
    const attempt={time:now}
    attempts.push(attempt)
    const actual=await derive(body.password,salt,64)
    const nameMatches=timingSafeEqual(digest(body.username),digest(username))
    const passwordMatches=timingSafeEqual(actual,Buffer.from(expected,'hex'))
    check(nameMatches&&passwordMatches,'Invalid credentials.',403)
    attempts=attempts.filter(item=>item!==attempt)
    for(const [key,expires] of sessions)if(expires<=Date.now())sessions.delete(key)
    check(sessions.size<100,'Too many sessions.',429)
    const token=randomBytes(32).toString('base64url')
    sessions.set(sessionKey(token),Date.now()+lifetime)
    return {token}
}
export function adminSession(token){
    if(typeof token!=='string'||token.length>200)return false
    const key=sessionKey(token),expires=sessions.get(key)
    if(!expires||expires<=Date.now()){sessions.delete(key);return false}
    sessions.set(key,Date.now()+lifetime)
    return true
}
export function adminLogout(token){
    if(typeof token==='string'&&token.length<=200)sessions.delete(sessionKey(token))
    }
