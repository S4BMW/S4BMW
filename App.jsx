import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

const blank = {full_name:'', phone_number:'', email:'', gender:'', state:'Yobe', lga:'', ward:'', polling_unit:'', occupation:''};

function Flag(){return <div className="flag" aria-label="APC colours"><span></span><span></span><span></span></div>}

export default function App(){
  const [form,setForm]=useState(blank), [message,setMessage]=useState('');
  const [admin,setAdmin]=useState(null), [email,setEmail]=useState(''), [password,setPassword]=useState('');
  const [members,setMembers]=useState([]), [tab,setTab]=useState('register'), [busy,setBusy]=useState(false);
  useEffect(()=>{supabase.auth.getSession().then(({data})=>setAdmin(data.session?.user||null)); const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setAdmin(s?.user||null)); return ()=>subscription.unsubscribe();},[]);
  useEffect(()=>{if(admin) loadMembers();},[admin]);
  async function register(e){e.preventDefault();setBusy(true);setMessage('');const {error}=await supabase.from('members').insert([form]);setBusy(false);if(error){setMessage('Registration failed: '+error.message);return;}setForm(blank);setMessage('Registration successful! Your registration number will be assigned automatically.');}
  async function login(e){e.preventDefault();setBusy(true);const {error}=await supabase.auth.signInWithPassword({email,password});setBusy(false);if(error)setMessage(error.message);else{setMessage('Admin signed in.');setTab('admin');}}
  async function loadMembers(){const {data,error}=await supabase.from('members').select('*').order('created_at',{ascending:false});if(error)setMessage('Could not load members: '+error.message);else setMembers(data||[]);}
  async function removeMember(id){if(!confirm('Delete this member record?'))return;const {error}=await supabase.from('members').delete().eq('id',id);if(error)setMessage(error.message);else loadMembers();}
  async function logout(){await supabase.auth.signOut();setMembers([]);setTab('register');}
  function exportCsv(){const cols=['registration_number','full_name','phone_number','email','gender','state','lga','ward','polling_unit','occupation','created_at'];const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"';const csv=[cols.join(','),...members.map(m=>cols.map(c=>esc(m[c])).join(','))].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='S4BMW-members.csv';a.click();URL.revokeObjectURL(a.href);}
  return <main>
    <header><Flag/><div className="brand"><b>S4BMW</b><small>MEMBERSHIP PORTAL</small></div><nav><button onClick={()=>setTab('register')}>Member Registration</button><button onClick={()=>setTab('admin')}>Admin</button></nav></header>
    <section className="hero"><div className="portrait"><img src="https://upload.wikimedia.org/wikipedia/commons/f/f7/Alhaji_Baba_Malam_wali.jpg" alt="Alhaji Baba Malam Wali" loading="eager" /></div><div><p className="eyebrow">WELCOME TO</p><h1>S4BMW</h1><h2>Support Group Membership Portal</h2><p>Building unity, mobilising support and strengthening our community.</p><a className="cta" href="#registration" onClick={()=>setTab('register')}>REGISTER AS A MEMBER</a></div></section>
    {message&&<div className="notice">{message}</div>}
    {tab==='register'&&<section id="registration" className="panel"><h2>Member Registration</h2><p>Complete the form below. Fields marked * are required.</p><form onSubmit={register} className="grid">
      {['full_name','phone_number','email','gender','state','lga','ward','polling_unit','occupation'].map(k=><label>{k.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase())}{['full_name','phone_number'].includes(k)?' *':''}
      {k==='gender'?<select value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}><option value="">Select gender</option><option>Male</option><option>Female</option></select>:<input required={['full_name','phone_number'].includes(k)} type={k==='email'?'email':'text'} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})} placeholder={'Enter '+k.replaceAll('_',' ')}/>}</label>)}
      <button className="submit" disabled={busy}>{busy?'Submitting...':'Submit Registration'}</button></form></section>}
    {tab==='admin'&&<section className="panel"><h2>Administrator</h2>{!admin?<form className="login" onSubmit={login}><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button className="submit" disabled={busy}>Sign in</button></form>:<><div className="adminbar"><b>Total members: {members.length}</b><button onClick={loadMembers}>Refresh</button><button onClick={exportCsv}>Export CSV</button><button onClick={logout}>Sign out</button></div><div className="tablewrap"><table><thead><tr>{['Reg. No.','Full name','Phone','LGA','Ward','Date',''].map(x=><th>{x}</th>)}</tr></thead><tbody>{members.map(m=><tr><td>{m.registration_number||'—'}</td><td>{m.full_name}</td><td>{m.phone_number}</td><td>{m.lga}</td><td>{m.ward}</td><td>{m.created_at?new Date(m.created_at).toLocaleDateString():''}</td><td><button onClick={()=>removeMember(m.id)}>Delete</button></td></tr>)}</tbody></table></div></>}</section>}
    <footer>S4BMW • Member information is for authorised group administration only.</footer>
  </main>
}
