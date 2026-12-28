import React,{useRef,useState,useEffect} from 'react'
import {date} from '../../components/Common'
export function Tickets({tickets,request,busy}){
 return <>{!tickets.length&&<section className="box">No support requests yet.</section>}{tickets.map(x=><section key={x.id} className="box"><div className="row"><h2>{x.business.name}</h2><small>{date(x.date)} · {x.closed?'Closed':'Open'}</small></div><p>{x.message}</p>
 {x.closed?<strong>{x.reply}</strong>:<form onSubmit={e=>{e.preventDefault();if(confirm('Send reply to '+x.business.name+' and close ticket?'))request('ticket',{id:x.business.id,version:x.business.version,ticketId:x.id,reply:e.target.elements.reply.value,confirmed:true})}}><label>Reply in app<input required maxLength={150} name="reply"/></label><button disabled={busy} className="red">Reply and close</button></form>}</section>)}</>
}
