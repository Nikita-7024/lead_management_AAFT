import {useRouter} from 'next/router';
import {useEffect, useState} from 'react';
export default function LeadDetail(){
  const router = useRouter();
  const { id } = router.query;
  const [lead, setLead] = useState(null);
  const [timeline, setTimeline] = useState({});
  useEffect(()=>{ if(id) fetchData() }, [id]);
  async function fetchData(){
    const res = await fetch((process.env.NEXT_PUBLIC_BACKEND || '') + '/api/leads?page=1');
    const data = await res.json();
    const l = data.leads.find(x=>String(x._id)===String(id));
    setLead(l);
    const t = await (await fetch((process.env.NEXT_PUBLIC_BACKEND || '') + '/api/leads/'+id+'/timeline')).json();
    setTimeline(t.timeline || {});
  }
  if(!lead) return <div style={{padding:20}}>Loading...</div>;
  return <div style={{padding:20}}>
    <h2>{lead.name}</h2>
    <div>Email: {lead.email}</div>
    <div>Phone: {lead.phone}</div>
    <div>Status: {lead.status}</div>
    <h3>Timeline</h3>
    {Object.keys(timeline).map(date=>(
      <div key={date} style={{marginBottom:10}}>
        <strong>{date}</strong>
        <ul>
          {timeline[date].map(a=> <li key={a.id}>{a.activity_type} - {a.description} ({a.actor_name || 'system'})</li>)}
        </ul>
      </div>
    ))}
  </div>
}
