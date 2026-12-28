import React,{useRef,useState,useEffect} from 'react'
import {ShieldCheck,Eye,EyeOff,LockKeyhole,ArrowRight} from 'lucide-react'
import {Brand} from '../../components/Common'
export function Login({busy,err,request,show,V,token}){
 return <main className="login"><section className="intro"><Brand/><div><div className="halo"><ShieldCheck/></div><h1>Platform<br/>administration<span>.</span></h1><p>Business access, AI usage and support.</p></div><small>CODMAAL AI &nbsp; / &nbsp; PRIVATE CONSOLE</small></section>
 <section className="entry"><div><Brand/><small>AUTHORIZED ACCESS ONLY</small><h1>Admin sign in</h1>
 <p>Geli furaha maamulka Codmaal AI.</p>
 <form onSubmit={e=>{e.preventDefault();token.current=e.currentTarget.elements.secret.value.trim();request()}}>
 <label>Admin key<div className="inline"><input required name="secret" type={show?'text':'password'} autoComplete="current-password" placeholder="Enter your admin key"/><button type="button" aria-label="Toggle key visibility" onClick={()=>V(!show)}>{show?<EyeOff/>:<Eye/>}</button></div></label>
 <button disabled={busy} className="red wide">{busy?'Signing in…':'Sign in'}<ArrowRight/></button></form>
 <p role="alert">{err}</p><small className="inline"><LockKeyhole/> Session ends after 15 minutes of inactivity.</small></div></section></main>
}
