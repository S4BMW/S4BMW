import { useEffect, useState } from 'react'
import { supabase } from './supabase'

const emptyForm = { full_name: '', phone: '', email: '', ward: '', lga: '', occupation: '' }

export default function App() {
  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [adminMode, setAdminMode] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [session, setSession] = useState(null)
  const [members, setMembers] = useState([])
  const [adminError, setAdminError] = useState('')

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => listener.subscription.unsubscribe()
  }, [])

  async function register(e) {
    e.preventDefault()
    setMessage('')
    if (!supabase) {
      setMessage('Portal setup is incomplete: Supabase environment variables are missing.')
      return
    }
    setBusy(true)
    const { error } = await supabase.from('members').insert([form])
    setBusy(false)
    if (error) setMessage(`Registration could not be submitted: ${error.message}`)
    else {
      setMessage('Registration received successfully. Thank you for joining S4BMW!')
      setForm(emptyForm)
    }
  }

  async function login(e) {
    e.preventDefault()
    setAdminError('')
    if (!supabase) return setAdminError('Supabase settings are missing.')
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setAdminError(error.message)
    else {
      setSession(data.session)
      await loadMembers()
    }
  }

  async function loadMembers() {
    if (!supabase) return
    const { data, error } = await supabase.from('members').select('*').order('created_at', { ascending: false })
    if (error) setAdminError(`Could not load members: ${error.message}`)
    else setMembers(data || [])
  }

  async function logout() {
    await supabase.auth.signOut()
    setMembers([])
  }

  useEffect(() => { if (session) loadMembers() }, [session])

  return <div className="page">
    <header className="hero">
      <div className="flag"><span></span><span></span><span></span></div>
      <div className="brand">S4BMW</div>
      <p className="eyebrow">SUPPORT GROUP MEMBERSHIP PORTAL</p>
      <h1>Building a stronger community together</h1>
      <p className="intro">Welcome. Register your details to become part of the S4BMW support group network.</p>
      <div className="portrait" aria-label="Leadership portrait placeholder">
        <div className="portrait-icon">S4BMW</div>
        <small>Leadership portrait</small>
        <small className="hint">Replace with an approved photo</small>
      </div>
    </header>

    <main className="content">
      {!adminMode ? <section className="card">
        <div className="section-heading"><span className="badge">MEMBER REGISTRATION</span><h2>Register as a member</h2><p>Enter your correct details below.</p></div>
        <form onSubmit={register}>
          <label>Full name<input required value={form.full_name} onChange={e => setForm({...form, full_name:e.target.value})} placeholder="Your full name" /></label>
          <div className="grid">
            <label>Phone number<input required value={form.phone} onChange={e => setForm({...form, phone:e.target.value})} placeholder="e.g. 080..." /></label>
            <label>Email address<input type="email" value={form.email} onChange={e => setForm({...form, email:e.target.value})} placeholder="name@example.com" /></label>
          </div>
          <div className="grid">
            <label>Ward<input required value={form.ward} onChange={e => setForm({...form, ward:e.target.value})} placeholder="Your ward" /></label>
            <label>Local government area<input required value={form.lga} onChange={e => setForm({...form, lga:e.target.value})} placeholder="Your LGA" /></label>
          </div>
          <label>Occupation (optional)<input value={form.occupation} onChange={e => setForm({...form, occupation:e.target.value})} placeholder="Your occupation" /></label>
          <button disabled={busy}>{busy ? 'Submitting…' : 'Submit registration'}</button>
          {message && <p className="notice" role="status">{message}</p>}
        </form>
      </section> : <section className="card">
        <div className="section-heading"><span className="badge">ADMIN AREA</span><h2>Administrator access</h2></div>
        {!session ? <form onSubmit={login}>
          <label>Admin email<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
          <label>Password<input type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
          <button>Sign in</button>
          {adminError && <p className="notice error">{adminError}</p>}
        </form> : <div>
          <div className="admin-actions"><strong>Registered members ({members.length})</strong><button className="secondary" onClick={loadMembers}>Refresh</button><button className="secondary" onClick={logout}>Sign out</button></div>
          {adminError && <p className="notice error">{adminError}</p>}
          <div className="table-wrap"><table><thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Ward</th><th>LGA</th></tr></thead>
            <tbody>{members.map(m=><tr key={m.id}><td>{m.full_name}</td><td>{m.phone}</td><td>{m.email || '—'}</td><td>{m.ward}</td><td>{m.lga}</td></tr>)}</tbody></table></div>
        </div>}
      </section>}
      <div className="bottom-actions">
        <span>Official S4BMW membership portal</span>
        <button className="text-button" onClick={()=>{setAdminMode(!adminMode);setMessage('');setAdminError('')}}>{adminMode ? '← Member registration' : 'Administrator login'}</button>
      </div>
    </main>
    <footer>© {new Date().getFullYear()} S4BMW Support Group. Please submit accurate information.</footer>
  </div>
}
