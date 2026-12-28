import React,{useRef,useState,useEffect} from 'react'
import {X} from 'lucide-react'
import {date,plans} from '../../components/Common'
export function Manage({item:x,close,request,busy,error}){
 const modal=useRef()
 useEffect(()=>{modal.current.showModal()},[])
 function submit(action,question,values){
   if(confirm(question+' · '+x.name+'?'))request(action,{id:x.id,version:x.version,...values,confirmed:true})
 }
 return <dialog ref={modal} onCancel={close}>
 <div className="row"><h2>{x.name}</h2><button aria-label="Close" onClick={close}><X/></button></div>
 <p>{x.users} active users · Joined {date(x.created)}</p>
 <form onSubmit={e=>{
   e.preventDefault();const f=new FormData(e.target)
   const suspended=f.get('status')==='Suspended',plan=f.get('plan')
   submit('update',suspended?'Suspend access and end sessions, plan '+plan:'Enable access, plan '+plan,{plan,suspended})
 }}>
 <div className="grid"><label>Access<select name="status" defaultValue={x.suspended?'Suspended':'Active'}><option>Active</option><option>Suspended</option></select></label>
 <label>Plan<select name="plan" defaultValue={x.plan}>{plans.map(p=><option key={p}>{p}</option>)}</select></label></div>
 <small>Changing a plan does not collect payment.</small><button className="red wide" disabled={busy}>Save changes</button></form>
 <form onSubmit={e=>{e.preventDefault();const v=e.target.elements.limit.value;submit('limit','Set monthly AI limit to '+(v||'unlimited'),{monthlyLimit:v?Number(v):null})}}>
 <label>Monthly AI requests · blank for unlimited<input type="number" min="0" max="1000000" name="limit" defaultValue={x.monthlyLimit??''}/></label>
 <button disabled={busy}>Update limit</button></form>
 <form onSubmit={e=>{e.preventDefault();submit('message','Publish this notice in the app',{message:e.target.elements.note.value})}}>
 <label>In-app announcement<input required maxLength={150} name="note" placeholder="Message to this business"/></label><button disabled={busy}>Publish notice</button></form>
 {error&&<p role="alert">{error}</p>}</dialog>
}
