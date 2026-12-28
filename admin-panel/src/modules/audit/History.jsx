import React,{useRef,useState,useEffect} from 'react'
import {Table} from '../../components/Common'
export function History({history}){
 return <section className="box"><Table labels={['Time','Business','Admin action','Details']}>{history.map(x=><tr key={x.id}><td>{new Date(x.date).toLocaleString()}</td><td>{x.name}</td><td>{x.action.split('/')[1]}</td><td>{x.plan?x.plan+' · '+(x.suspended?'Suspended':'Active'):x.message??x.ticketId??x.monthlyLimit??'Unlimited'}</td></tr>)}</Table></section>
}
