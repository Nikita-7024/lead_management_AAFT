import {useEffect, useState} from 'react';
import Link from 'next/link';
export default function LeadsPage(){
  const [leads, setLeads] = useState([]);
  const [page, setPage] = useState(1);
  useEffect(()=>{ fetchList() }, [page]);
  async function fetchList(){
    const res = await fetch((process.env.NEXT_PUBLIC_BACKEND || '') + '/api/leads?page='+page);
    const data = await res.json();
    setLeads(data.leads || []);
  }
  return <div style={{padding:20}}>
    <h2>Leads</h2>
    <Link href="/leads/new">Create new lead</Link>
    <table border="1" cellPadding="8" style={{marginTop:10}}>
      <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Assigned</th><th>Activity Count</th></tr></thead>
      <tbody>
        {leads.map(l=>(
          <tr key={l._id}>
            <td><Link href={'/leads/'+l._id}>{l.name}</Link></td>
            <td>{l.email}</td>
            <td>{l.status}</td>
            <td>{l.assigned_to ? l.assigned_to : '—'}</td>
            <td>{l.activity_count}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <div style={{marginTop:10}}>
      <button onClick={()=>setPage(p=>Math.max(1,p-1))}>Prev</button>
      <span style={{margin:'0 8px'}}>Page {page}</span>
      <button onClick={()=>setPage(p=>p+1)}>Next</button>
    </div>
  </div>
}
