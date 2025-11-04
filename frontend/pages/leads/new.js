import {useState} from 'react';
import {useRouter} from 'next/router';
export default function NewLead(){
  const [form,setForm]=useState({name:'',email:'',phone:'',source:''});
  const [warning,setWarning]=useState(null);
  const router = useRouter();
  async function checkDuplicate(){
    const res = await fetch((process.env.NEXT_PUBLIC_BACKEND || '') + '/api/leads/check-duplicate', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(form)});
    return res.json();
  }
  async function handleSubmit(e){
    e.preventDefault();
    const dup = await checkDuplicate();
    if(dup.isDuplicate && dup.matches && dup.matches[0].confidence>=50){
      setWarning(dup);
      return;
    }
    const r = await fetch((process.env.NEXT_PUBLIC_BACKEND || '') + '/api/leads', {method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify(form)});
    const data = await r.json();
    if(data.success) router.push('/leads/'+data.lead._id);
  }
  return <div style={{padding:20}}>
    <h2>Create Lead</h2>
    {warning && <div style={{border:'1px solid orange', padding:10, marginBottom:10}}>
      <strong>Possible duplicates found (confidence {warning.matches[0].confidence}%)</strong>
      <div>{warning.matches.slice(0,3).map(m=>(
        <div key={m.lead._id} style={{marginTop:8}}>{m.lead.name} - {m.lead.email} - {m.lead.phone}</div>
      ))}</div>
      <div style={{marginTop:8}}>
        <button onClick={()=>{ setWarning(null); }}>Create Anyway</button>
      </div>
    </div>}
    <form onSubmit={handleSubmit}>
      <div><input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
      <div><input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
      <div><input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
      <div><input placeholder="Source" value={form.source} onChange={e=>setForm({...form,source:e.target.value})} /></div>
      <div style={{marginTop:8}}><button type="submit">Create Lead</button></div>
    </form>
  </div>
}
