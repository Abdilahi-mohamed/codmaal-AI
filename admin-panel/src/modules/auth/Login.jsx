import React,{useState} from 'react'
import {Eye,EyeOff,LockKeyhole,ArrowRight} from 'lucide-react'
import {Brand} from '../../components/Common'

export function Login({busy,err,request}){
 const [visible,setVisible]=useState(false)
 function submit(event){
   event.preventDefault()
   if(busy)return
   const {username,password}=event.currentTarget.elements
   request('login',{username:username.value.trim(),password:password.value})
   password.value=''
   setVisible(false)
 }
 return <main className="admin-login">
   <section aria-labelledby="login-title">
     <Brand/>
     <h1 id="login-title">Admin sign in</h1>
     <form onSubmit={submit}>
       <label htmlFor="username">Username</label>
       <input required id="username" name="username" maxLength={150} autoComplete="username" autoCapitalize="none" spellCheck={false}/>
       <label htmlFor="password">Password</label>
       <div className="inline">
         <input required id="password" name="password" type={visible?'text':'password'} maxLength={128} autoComplete="current-password"/>
         <button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(!visible)}>
           {visible?<EyeOff/>:<Eye/>}
         </button>
       </div>
       {err&&<p className="notice" role="alert">{err}</p>}
       <button disabled={busy} className="red wide">{busy?'Signing in...':'Sign in'}<ArrowRight/></button>
     </form>
     <small className="inline"><LockKeyhole/>Session ends after 15 minutes of inactivity.</small>
   </section>
 </main>
}
