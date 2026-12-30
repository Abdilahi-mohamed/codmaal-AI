import React,{useState} from 'react'
import {Table,State} from '../components/Common'
export function People({people,busy,request}){
 const [user,select]=useState(null),[q,search]=useState('')
 async function submit(e){
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(e.currentTarget))
  if(await request(user.uid?'person':'create',{...fields,confirmed:true,uid:user.uid,id:user.id,version:user.version}))select(null)
 }
 return <section className="box">
  <div className="row"><h2>App users · {people.length}</h2>
   <button className="red" onClick={()=>select({})}>+ Create user</button></div>
  {user&&<form key={user.id+user.uid} className="profile" onSubmit={submit}>
    <h2>{user.uid?'Edit user':'New app account'}</h2>
    <label>Name<input name="name" required defaultValue={user.name}/></label>
    {!user.uid&&<label>Business<input name="business" required/></label>}
    <label>Email or phone (+252…)<input required name="email" defaultValue={user.email}/></label>
    <label>{user.uid?'New password (optional)':'Password'}<input name="password" type="password" autoComplete="new-password" required={!user.uid} minLength={8} maxLength={128}/></label>
    {user.uid&&<p>Saving signs this user out on all devices.</p>}
    <div className="actions"><button disabled={busy} className="red">Save</button><button type="button" onClick={()=>select(null)}>Cancel</button></div>
    {user.uid&&<><h2>Recent activity</h2>{user.events.map((v,i)=><div key={i}>{new Date(v.date).toLocaleString()} · {v.action}</div>)}</>}
  </form>}
  <input aria-label="Search accounts" placeholder="Search accounts" value={q} onChange={e=>search(e.target.value)}/>
  <Table labels={['Name','Login','Business','Status','Last activity','']}>{people.filter(u=>[u.name,u.email,u.business].join(' ').toLowerCase().includes(q.toLowerCase())).map(u=>
    <tr key={u.id+u.uid}><td>{u.name}</td><td>{u.email}</td><td>{u.business}</td><td><State active={u.active}/></td><td>{u.events[0]?.action||'—'}</td><td><button onClick={()=>select(u)}>Edit & activity</button></td></tr>)}</Table>
 </section>
}