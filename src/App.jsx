import React, { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowUpRight, BookOpen, CalendarDays, Check, CheckCircle2,
  ChevronRight, CircleHelp, Clock3, GraduationCap, LayoutDashboard,
  LogOut, Menu, NotebookPen, Plus, Search, Settings, Target, Trash2,
  UserRound, X, Zap
} from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const today = new Date().toISOString().slice(0, 10)
const navItems = [
  { id: 'overview', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'tasks', label: 'Công việc', icon: CheckCircle2 },
  { id: 'goals', label: 'Mục tiêu học tập', icon: Target },
  { id: 'notes', label: 'Sổ ghi chú', icon: NotebookPen },
  { id: 'profile', label: 'Tài khoản', icon: UserRound }
]

function dateLabel(value) {
  if (!value) return 'Chưa đặt thời hạn'
  return new Date(`${value}T00:00:00`).toLocaleDateString('vi-VN', {
    day: '2-digit', month: 'long', year: 'numeric'
  })
}

function AuthScreen() {
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError(''); setMessage('')
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email, password, options: { data: { full_name: fullName } }
        })
        if (error) throw error
        if (!data.session) setMessage('Tài khoản đã được tạo. Hãy kiểm tra email để xác nhận trước khi đăng nhập.')
        else setMessage('Tạo tài khoản thành công.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      }
    } catch (err) { setError(err.message || 'Có lỗi xảy ra. Vui lòng thử lại.') }
    finally { setBusy(false) }
  }

  return <main className="auth-shell">
    <section className="auth-art">
      <div className="brand inverse"><span className="brand-mark"><GraduationCap size={23}/></span><span>KENNATECH<span className="brand-sub">LEARNING PLANNER</span></span></div>
      <div className="art-copy">
        <span className="eyebrow light">LEARN WITH PURPOSE</span>
        <h1>Mỗi ngày tiến<br/>một bước.</h1>
        <p>Biến mục tiêu thành kế hoạch. Biến kế hoạch thành kết quả.</p>
        <div className="art-stat"><span className="stat-icon"><Zap size={18}/></span><span><b>Plan · Learn · Grow</b><small>Không gian học tập của riêng bạn</small></span></div>
      </div>
      <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
      <div className="art-footer">KENNATECH • LEARNING COMMUNITY</div>
    </section>
    <section className="auth-panel">
      <div className="auth-card">
        <span className="eyebrow">CHÀO MỪNG BẠN</span>
        <h2>{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</h2>
        <p className="muted">{mode === 'login' ? 'Tiếp tục hành trình học tập của bạn.' : 'Tạo không gian học tập cá nhân miễn phí.'}</p>
        <form onSubmit={submit} className="form-stack">
          {mode === 'signup' && <label>Họ và tên<input value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Nguyễn Văn An" required /></label>}
          <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="ban@email.com" autoComplete="email" required /></label>
          <label>Mật khẩu<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Ít nhất 6 ký tự" minLength={6} autoComplete={mode==='login'?'current-password':'new-password'} required /></label>
          {error && <div className="alert error">{error}</div>}
          {message && <div className="alert success">{message}</div>}
          <button className="btn primary full" disabled={busy}>{busy ? 'Đang xử lý...' : mode === 'login' ? 'Đăng nhập' : 'Đăng ký tài khoản'} <ArrowUpRight size={17}/></button>
        </form>
        <div className="auth-switch">{mode === 'login' ? 'Chưa có tài khoản?' : 'Đã có tài khoản?'} <button onClick={()=>{setMode(mode==='login'?'signup':'login');setError('');setMessage('')}}>{mode==='login'?'Đăng ký ngay':'Đăng nhập'}</button></div>
        <div className="secure-note"><CheckCircle2 size={15}/> Dữ liệu cá nhân được phân quyền bằng Supabase RLS.</div>
      </div>
    </section>
  </main>
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}>
    <section className="modal">
      <div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={19}/></button></div>
      {children}
    </section>
  </div>
}

function App() {
  const [session, setSession] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [section, setSection] = useState('overview')
  const [profile, setProfile] = useState(null)
  const [tasks, setTasks] = useState([])
  const [goals, setGoals] = useState([])
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [modal, setModal] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) { setAuthLoading(false); return }
    supabase.auth.getSession().then(({data})=>{setSession(data.session);setAuthLoading(false)})
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next)=>setSession(next))
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session?.user) loadData()
    else { setTasks([]); setGoals([]); setNotes([]); setProfile(null) }
  }, [session?.user?.id])

  async function loadData() {
    setLoading(true); setNotice('')
    try {
      const user = session.user
      const [p,t,g,n] = await Promise.all([
        supabase.from('profiles').select('*').eq('id',user.id).maybeSingle(),
        supabase.from('tasks').select('*').order('due_date',{ascending:true,nullsFirst:false}).order('created_at',{ascending:false}),
        supabase.from('learning_goals').select('*').order('created_at',{ascending:false}),
        supabase.from('notes').select('*').order('updated_at',{ascending:false})
      ])
      for (const result of [p,t,g,n]) if (result.error) throw result.error
      setProfile(p.data || {full_name:user.user_metadata?.full_name || '',email:user.email})
      setTasks(t.data || []); setGoals(g.data || []); setNotes(n.data || [])
    } catch (err) { setNotice(`Không tải được dữ liệu: ${err.message}`) }
    finally { setLoading(false) }
  }

  async function saveRecord(table, payload, id) {
    setNotice('')
    const result = id
      ? await supabase.from(table).update(payload).eq('id',id).select().single()
      : await supabase.from(table).insert(payload).select().single()
    if (result.error) { setNotice(result.error.message); return false }
    await loadData(); setModal(null); setNotice('Đã lưu thay đổi.'); return true
  }

  async function removeRecord(table,id) {
    if (!window.confirm('Bạn chắc chắn muốn xóa mục này?')) return
    const {error} = await supabase.from(table).delete().eq('id',id)
    if (error) setNotice(error.message); else { await loadData(); setNotice('Đã xóa mục.') }
  }

  async function toggleTask(task) {
    const {error} = await supabase.from('tasks').update({completed:!task.completed}).eq('id',task.id)
    if (error) setNotice(error.message); else setTasks(items=>items.map(x=>x.id===task.id?{...x,completed:!x.completed}:x))
  }

  async function signOut() { await supabase.auth.signOut() }

  if (!isSupabaseConfigured) return <div className="setup-screen"><div className="setup-card"><div className="brand"><span className="brand-mark"><GraduationCap/></span> KENNATECH</div><h1>Chưa cấu hình Supabase</h1><p>Hãy tạo file <code>.env.local</code> theo hướng dẫn trong README, sau đó khởi động lại máy chủ phát triển.</p></div></div>
  if (authLoading) return <div className="loading-screen"><div className="spinner"/><span>Đang tải Kennatech Planner...</span></div>
  if (!session) return <AuthScreen />

  const userName = profile?.full_name || session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Học viên'
  const done = tasks.filter(t=>t.completed).length
  const pending = tasks.filter(t=>!t.completed).length
  const completion = tasks.length ? Math.round(done/tasks.length*100) : 0
  const filteredTasks = tasks.filter(t=>t.title.toLowerCase().includes(query.toLowerCase()))
  const filteredNotes = notes.filter(n=>n.title.toLowerCase().includes(query.toLowerCase()) || n.content.toLowerCase().includes(query.toLowerCase()))

  function openTask(item=null) { setModal({type:'task',item}) }
  function openGoal(item=null) { setModal({type:'goal',item}) }
  function openNote(item=null) { setModal({type:'note',item}) }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?'show':''}`}>
      <div className="brand"><span className="brand-mark"><GraduationCap size={23}/></span><span>KENNATECH<span className="brand-sub">LEARNING PLANNER</span></span><button className="mobile-close icon-btn" onClick={()=>setMobileNav(false)}><X/></button></div>
      <div className="workspace-label">KHÔNG GIAN HỌC TẬP</div>
      <nav>{navItems.map(item=>{const Icon=item.icon;return <button key={item.id} className={`nav-link ${section===item.id?'active':''}`} onClick={()=>{setSection(item.id);setMobileNav(false);setQuery('')}}><Icon size={18}/>{item.label}{section===item.id&&<ChevronRight size={16} className="nav-chevron"/>}</button>})}</nav>
      <div className="sidebar-bottom"><div className="focus-card"><div className="focus-icon"><Zap size={17}/></div><b>Tiến bộ mỗi ngày</b><p>Một kế hoạch nhỏ hôm nay tạo nên thay đổi lớn ngày mai.</p></div><button className="profile-mini" onClick={()=>setSection('profile')}><span className="avatar">{userName.charAt(0).toUpperCase()}</span><span><b>{userName}</b><small>Học viên Kennatech</small></span><Settings size={16}/></button></div>
    </aside>
    {mobileNav&&<div className="mobile-scrim" onClick={()=>setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-btn" onClick={()=>setMobileNav(true)}><Menu/></button><div><span className="breadcrumb">KENNATECH / PLANNER</span><h1>{navItems.find(x=>x.id===section)?.label || 'Tổng quan'}</h1></div></div><div className="top-actions"><div className="today-chip"><CalendarDays size={16}/>{new Date().toLocaleDateString('vi-VN',{weekday:'short',day:'2-digit',month:'short'})}</div><div className="avatar">{userName.charAt(0).toUpperCase()}</div></div></header>
      <div className="content">
        {notice&&<div className="notice"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {loading&&<div className="inline-loading"><div className="spinner small"/> Đang đồng bộ dữ liệu...</div>}
        {section==='overview'&&<Overview userName={userName} tasks={tasks} goals={goals} notes={notes} done={done} pending={pending} completion={completion} onTask={openTask} onGoal={openGoal} onNote={openNote} onToggle={toggleTask} onNavigate={setSection}/>}
        {section==='tasks'&&<TasksPage tasks={filteredTasks} query={query} setQuery={setQuery} onAdd={()=>openTask()} onEdit={openTask} onToggle={toggleTask} onDelete={id=>removeRecord('tasks',id)}/>}
        {section==='goals'&&<GoalsPage goals={goals} onAdd={()=>openGoal()} onEdit={openGoal} onDelete={id=>removeRecord('learning_goals',id)} onSaveProgress={async(g,value)=>{const {error}=await supabase.from('learning_goals').update({progress:Number(value)}).eq('id',g.id);if(error)setNotice(error.message);else setGoals(gs=>gs.map(x=>x.id===g.id?{...x,progress:Number(value)}:x))}}/>
        }
        {section==='notes'&&<NotesPage notes={filteredNotes} query={query} setQuery={setQuery} onAdd={()=>openNote()} onEdit={openNote} onDelete={id=>removeRecord('notes',id)}/>}
        {section==='profile'&&<ProfilePage profile={profile} user={session.user} onSave={async(name)=>{const {error}=await supabase.from('profiles').update({full_name:name}).eq('id',session.user.id);if(error)setNotice(error.message);else{setProfile(p=>({...p,full_name:name}));setNotice('Đã cập nhật hồ sơ.')}}} onSignOut={signOut}/>}
      </div>
    </main>
    {modal&&<RecordModal modal={modal} onClose={()=>setModal(null)} onSave={saveRecord} user={session.user}/>}
  </div>
}

function Overview({userName,tasks,goals,notes,done,pending,completion,onTask,onGoal,onNote,onToggle,onNavigate}) {
  const upcoming=tasks.filter(t=>!t.completed).slice(0,4)
  return <div className="page-stack">
    <section className="welcome-banner"><div><span className="eyebrow light">YOUR LEARNING SPACE</span><h2>Chào {userName},<br/>hôm nay bạn sẽ học gì?</h2><p>Giữ nhịp học tập đều đặn. Mỗi bước nhỏ đều đáng giá.</p><button className="btn light-btn" onClick={()=>onNavigate('tasks')}>Lập kế hoạch ngay <ArrowUpRight size={16}/></button></div><div className="banner-graphic"><div className="graphic-ring"><BookOpen size={64}/></div><span className="float-dot dot-a"/><span className="float-dot dot-b"/></div></section>
    <section className="stats-grid">
      <StatCard icon={CheckCircle2} label="Đã hoàn thành" value={done} detail="Nhiệm vụ hoàn tất" tone="green"/>
      <StatCard icon={Clock3} label="Đang chờ xử lý" value={pending} detail="Nhiệm vụ cần tập trung" tone="blue"/>
      <StatCard icon={Target} label="Mục tiêu học tập" value={goals.length} detail="Mục tiêu đang theo dõi" tone="purple"/>
      <StatCard icon={NotebookPen} label="Ghi chú" value={notes.length} detail="Ghi chép của bạn" tone="orange"/>
    </section>
    <div className="dashboard-grid">
      <section className="panel progress-panel"><div className="panel-heading"><div><span className="eyebrow">OVERVIEW</span><h3>Tổng quan tiến độ</h3></div><span className="soft-tag">Tất cả nhiệm vụ</span></div><div className="progress-main"><div className="progress-ring" style={{'--progress':`${completion*3.6}deg`}}><div><b>{completion}%</b><small>hoàn thành</small></div></div><div className="progress-copy"><b>{completion===100?'Xuất sắc!':completion>=50?'Bạn đang đi đúng hướng!':'Bắt đầu từ một việc nhỏ nhé!'}</b><p>{done} trên {tasks.length} nhiệm vụ đã hoàn thành. Hãy tiếp tục duy trì nhịp độ.</p><button className="text-btn" onClick={()=>onNavigate('tasks')}>Xem công việc <ArrowUpRight size={15}/></button></div></div></section>
      <section className="panel"><div className="panel-heading"><div><span className="eyebrow">QUICK ACCESS</span><h3>Truy cập nhanh</h3></div></div><div className="quick-list"><button onClick={()=>onTask()}><span className="quick-icon blue"><Plus/></span><span><b>Thêm công việc</b><small>Tạo nhiệm vụ mới</small></span><ChevronRight/></button><button onClick={()=>onGoal()}><span className="quick-icon purple"><Target/></span><span><b>Đặt mục tiêu</b><small>Lên kế hoạch phát triển</small></span><ChevronRight/></button><button onClick={()=>onNote()}><span className="quick-icon orange"><NotebookPen/></span><span><b>Viết ghi chú</b><small>Lưu lại điều bạn học được</small></span><ChevronRight/></button></div></section>
    </div>
    <section className="panel"><div className="panel-heading"><div><span className="eyebrow">UP NEXT</span><h3>Công việc sắp tới</h3></div><button className="text-btn" onClick={()=>onNavigate('tasks')}>Xem tất cả <ArrowUpRight size={15}/></button></div>
      {upcoming.length? <div className="task-preview">{upcoming.map(t=><div className="task-row" key={t.id}><button className="check-btn" onClick={()=>onToggle(t)}><Check size={14}/></button><div className="task-info"><b>{t.title}</b><small>{t.category||'Chưa phân loại'} · {dateLabel(t.due_date)}</small></div><Priority value={t.priority}/></div>)}</div>:<EmptyState icon={CheckCircle2} title="Chưa có công việc nào" text="Thêm nhiệm vụ đầu tiên để bắt đầu kế hoạch học tập." action="Tạo công việc" onClick={()=>onTask()}/>}
    </section>
  </div>
}

function StatCard({icon:Icon,label,value,detail,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div> }
function Priority({value}) { const labels={cao:'Ưu tiên cao',vua:'Trung bình',thap:'Thấp'};return <span className={`priority ${value||'vua'}`}>{labels[value]||'Trung bình'}</span> }
function EmptyState({icon:Icon,title,text,action,onClick}) { return <div className="empty-state"><span className="empty-icon"><Icon size={23}/></span><b>{title}</b><p>{text}</p>{action&&<button className="btn secondary" onClick={onClick}><Plus size={16}/>{action}</button>}</div> }

function PageHeading({eyebrow,title,description,action,children}) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{description}</p></div>{action}{children}</div> }

function TasksPage({tasks,query,setQuery,onAdd,onEdit,onToggle,onDelete}) {
  return <div className="page-stack"><PageHeading eyebrow="STAY ORGANIZED" title="Danh sách công việc" description="Quản lý nhiệm vụ và ưu tiên việc quan trọng." action={<button className="btn primary" onClick={onAdd}><Plus size={17}/> Thêm công việc</button>}/><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm công việc..."/></div><span className="result-count">{tasks.length} công việc</span></div>
    {tasks.length?<div className="panel task-list">{tasks.map(t=><div className={`task-row large ${t.completed?'is-done':''}`} key={t.id}><button className={`check-btn ${t.completed?'checked':''}`} onClick={()=>onToggle(t)}>{t.completed&&<Check size={14}/>}</button><div className="task-info"><b>{t.title}</b><small>{t.description||'Không có mô tả'} · {t.category||'Chưa phân loại'}</small><small><CalendarDays size={13}/> {dateLabel(t.due_date)}</small></div><Priority value={t.priority}/><div className="row-actions"><button className="icon-btn" onClick={()=>onEdit(t)} aria-label="Sửa"><Settings size={16}/></button><button className="icon-btn danger" onClick={()=>onDelete(t.id)} aria-label="Xóa"><Trash2 size={16}/></button></div></div>)}</div>:<div className="panel"><EmptyState icon={CheckCircle2} title="Chưa tìm thấy công việc" text="Tạo một nhiệm vụ để bắt đầu quản lý lịch học của bạn." action="Thêm công việc" onClick={onAdd}/></div>}</div>
}

function GoalsPage({goals,onAdd,onEdit,onDelete,onSaveProgress}) {
  return <div className="page-stack"><PageHeading eyebrow="SET YOUR DIRECTION" title="Mục tiêu học tập" description="Chia mục tiêu lớn thành những cột mốc có thể thực hiện." action={<button className="btn primary" onClick={onAdd}><Plus size={17}/> Thêm mục tiêu</button>}/>
    {goals.length?<div className="goals-grid">{goals.map(g=><article className="panel goal-card" key={g.id}><div className="goal-top"><span className="quick-icon purple"><Target/></span><div className="row-actions"><button className="icon-btn" onClick={()=>onEdit(g)}><Settings size={16}/></button><button className="icon-btn danger" onClick={()=>onDelete(g.id)}><Trash2 size={16}/></button></div></div><h3>{g.title}</h3><p>{g.description||'Chưa có mô tả cho mục tiêu này.'}</p><div className="goal-meta"><span><CalendarDays size={14}/>{dateLabel(g.target_date)}</span><b>{g.progress}%</b></div><div className="bar"><span style={{width:`${g.progress}%`}}/></div><label className="range-label">Cập nhật tiến độ<input type="range" min="0" max="100" step="5" value={g.progress} onChange={e=>onSaveProgress(g,e.target.value)}/></label></article>)}</div>:<div className="panel"><EmptyState icon={Target} title="Chưa có mục tiêu học tập" text="Xác định điều bạn muốn đạt được và theo dõi tiến độ tại đây." action="Tạo mục tiêu" onClick={onAdd}/></div>}</div>
}

function NotesPage({notes,query,setQuery,onAdd,onEdit,onDelete}) {
  return <div className="page-stack"><PageHeading eyebrow="CAPTURE YOUR IDEAS" title="Sổ ghi chú" description="Lưu lại kiến thức, ý tưởng và những điều quan trọng." action={<button className="btn primary" onClick={onAdd}><Plus size={17}/> Viết ghi chú</button>}/><div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Tìm ghi chú..."/></div><span className="result-count">{notes.length} ghi chú</span></div>
    {notes.length?<div className="notes-grid">{notes.map(n=><article className="panel note-card" key={n.id}><div className="note-top"><span className="quick-icon orange"><NotebookPen/></span><div className="row-actions"><button className="icon-btn" onClick={()=>onEdit(n)}><Settings size={16}/></button><button className="icon-btn danger" onClick={()=>onDelete(n.id)}><Trash2 size={16}/></button></div></div><h3>{n.title}</h3><p>{n.content}</p><div className="note-footer"><span>{new Date(n.updated_at).toLocaleDateString('vi-VN')}</span>{n.is_shared&&<span className="soft-tag">Đã chia sẻ</span>}</div></article>)}</div>:<div className="panel"><EmptyState icon={NotebookPen} title="Sổ ghi chú đang trống" text="Ghi lại kiến thức đầu tiên của bạn." action="Tạo ghi chú" onClick={onAdd}/></div>}</div>
}

function ProfilePage({profile,user,onSave,onSignOut}) {
  const [name,setName]=useState(profile?.full_name||'')
  useEffect(()=>setName(profile?.full_name||''),[profile?.full_name])
  return <div className="page-stack"><PageHeading eyebrow="YOUR ACCOUNT" title="Thông tin tài khoản" description="Quản lý thông tin cá nhân của bạn."/><section className="panel profile-panel"><div className="profile-cover"><div className="profile-avatar">{(name||user.email||'K').charAt(0).toUpperCase()}</div></div><div className="profile-form"><label>Họ và tên<input value={name} onChange={e=>setName(e.target.value)} placeholder="Tên của bạn"/></label><label>Email đăng nhập<input value={user.email||''} disabled/></label><div className="profile-actions"><button className="btn primary" onClick={()=>onSave(name)}>Lưu thay đổi</button><button className="btn danger-outline" onClick={onSignOut}><LogOut size={16}/> Đăng xuất</button></div></div></section></div>
}

function RecordModal({modal,onClose,onSave,user}) {
  const item=modal.item
  const [title,setTitle]=useState(item?.title||'')
  const [description,setDescription]=useState(item?.description||'')
  const [category,setCategory]=useState(item?.category||'')
  const [dueDate,setDueDate]=useState(item?.due_date||'')
  const [priority,setPriority]=useState(item?.priority||'vua')
  const [targetDate,setTargetDate]=useState(item?.target_date||'')
  const [progress,setProgress]=useState(item?.progress??0)
  const [content,setContent]=useState(item?.content||'')
  const [shared,setShared]=useState(item?.is_shared||false)
  const [busy,setBusy]=useState(false)
  const isTask=modal.type==='task', isGoal=modal.type==='goal', isNote=modal.type==='note'
  const table=isTask?'tasks':isGoal?'learning_goals':'notes'
  const heading=isTask?'công việc':isGoal?'mục tiêu':'ghi chú'
  async function submit(e) {
    e.preventDefault();setBusy(true)
    const payload=isTask
      ? {title,description,category,due_date:dueDate||null,priority,owner_id:user.id}
      : isGoal
        ? {title,description,target_date:targetDate||null,progress:Number(progress),owner_id:user.id}
        : {title,content,is_shared:shared,author_name:user.user_metadata?.full_name||user.email||'',owner_id:user.id}
    await onSave(table,payload,item?.id)
    setBusy(false)
  }
  return <Modal title={`${item?'Chỉnh sửa':'Thêm'} ${heading}`} onClose={onClose}><form className="form-stack modal-form" onSubmit={submit}>
    <label>Tiêu đề<input value={title} onChange={e=>setTitle(e.target.value)} maxLength={160} required placeholder={`Nhập tên ${heading}...`}/></label>
    {isNote?<label>Nội dung<textarea value={content} onChange={e=>setContent(e.target.value)} rows={7} maxLength={10000} required placeholder="Viết nội dung ghi chú..."/></label>:<label>Mô tả<textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3} placeholder="Thêm thông tin chi tiết..."/></label>}
    {isTask&&<><label>Danh mục<input value={category} onChange={e=>setCategory(e.target.value)} placeholder="Ví dụ: Tiếng Anh, Marketing..."/></label><div className="form-two"><label>Hạn hoàn thành<input type="date" value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label><label>Mức ưu tiên<select value={priority} onChange={e=>setPriority(e.target.value)}><option value="cao">Cao</option><option value="vua">Vừa</option><option value="thap">Thấp</option></select></label></div></>}
    {isGoal&&<><label>Ngày mục tiêu<input type="date" value={targetDate} onChange={e=>setTargetDate(e.target.value)}/></label><label>Tiến độ: {progress}%<input type="range" min="0" max="100" step="5" value={progress} onChange={e=>setProgress(e.target.value)}/></label></>}
    {isNote&&<label className="check-label"><input type="checkbox" checked={shared} onChange={e=>setShared(e.target.checked)}/> Chia sẻ ghi chú với thành viên đã đăng nhập</label>}
    <div className="modal-actions"><button type="button" className="btn secondary" onClick={onClose}>Hủy</button><button className="btn primary" disabled={busy}>{busy?'Đang lưu...':'Lưu '+heading}</button></div>
  </form></Modal>
}

export default App