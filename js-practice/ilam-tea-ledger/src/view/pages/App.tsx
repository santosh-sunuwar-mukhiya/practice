import { useState, type FormEvent, type ReactNode } from 'react';
import {
  Activity, ArrowDown, ArrowLeft, ArrowRight, Check, ClipboardList,
  CreditCard, Leaf, LogOut, Plus, Search, ShieldCheck, Sprout, Undo2,
  Users, Wallet, X, Pencil, Trash2, UserRound, Home as HomeIcon, CircleHelp,
} from 'lucide-react';
import { Application } from '../../controller/Application';
import type { SessionUser } from '../../controller/AuthController';
import type { ActionResult, InspectorResult, SortAlgorithm, SortDirection, SortField } from '../../controller/LedgerController';
import type { CollectionRecord } from '../../model/CollectionRecord';
import type { Farmer } from '../../model/Farmer';
import type { Grade } from '../../model/Grade';
import { BarChart } from '../components/BarChart';
import { EmptyState, FieldError, Modal, PageHeading, StatusPill, Toast, currency, number } from '../components/Primitives';
import { Inspector } from '../components/Inspector';

const todayISO = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

type Screen = 'home' | 'login' | 'dashboard' | 'collections' | 'farmers' | 'grades' | 'payments' | 'portal';
type NoticeType = 'success' | 'error' | 'info';

export default function App() {
  const [app] = useState(() => new Application());
  const [session, setSession] = useState<SessionUser | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [loginRole, setLoginRole] = useState<'ADMIN' | 'FARMER'>('ADMIN');
  const [toast, setToast] = useState<{ message: string; type: NoticeType } | null>(null);
  const [loadWarning, setLoadWarning] = useState<string | null>(() => app.ledger.consumeLoadError());
  const [, setRevision] = useState(0);
  const refresh = () => setRevision((value) => value + 1);
  const notify = (result: ActionResult<any> | { ok: boolean; message?: string; storageError?: boolean }) => {
    const message = result.message || (result.ok ? 'Saved.' : 'Please check your input.');
    setToast({ message, type: result.storageError || !result.ok ? 'error' : 'success' });
    refresh();
  };

  const openLogin = (role: 'ADMIN' | 'FARMER') => { setLoginRole(role); setScreen('login'); };
  const signOut = () => { setSession(null); setScreen('home'); setToast({ message: 'You have been signed out.', type: 'info' }); };
  const onLogin = (user: SessionUser) => {
    setSession(user);
    setScreen(user.role === 'ADMIN' ? 'dashboard' : 'portal');
    setToast({ message: `Welcome${user.fullName ? `, ${user.fullName}` : ''}.`, type: 'success' });
  };

  const nav = (next: Screen) => { setScreen(next); refresh(); };

  return <div className="app-root min-h-screen bg-cream font-sans">
    {loadWarning && <div className="load-warning"><ShieldCheck size={16} />{loadWarning}<button onClick={() => setLoadWarning(null)} aria-label="Dismiss"><X size={14} /></button></div>}
    {screen === 'home' && <HomePage app={app} openLogin={openLogin} />}
    {screen === 'login' && <LoginPage app={app} initialRole={loginRole} onBack={() => setScreen('home')} onLogin={onLogin} />}
    {session?.role === 'ADMIN' && screen !== 'home' && screen !== 'login' && <AdminShell screen={screen} navigate={nav} signOut={signOut}>
      {screen === 'dashboard' && <DashboardPage app={app} navigate={nav} />}
      {screen === 'collections' && <CollectionsPage app={app} notify={notify} />}
      {screen === 'farmers' && <FarmersPage app={app} notify={notify} />}
      {screen === 'grades' && <GradesPage app={app} notify={notify} />}
      {screen === 'payments' && <PaymentsPage app={app} notify={notify} />}
    </AdminShell>}
    {session?.role === 'FARMER' && screen === 'portal' && <FarmerPortal app={app} session={session} signOut={signOut} />}
    {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
  </div>;
}

function HomePage({ app, openLogin }: { app: Application; openLogin: (role: 'ADMIN' | 'FARMER') => void }) {
  const stats = app.dashboard.loadDashboard();
  const records = app.ledger.getRecords();
  let paidThisMonth = 0;
  const month = todayISO().substring(0, 7);
  for (let i = 0; i < records.length; i += 1) if (records[i].collectionDate.substring(0, 7) === month && records[i].paymentStatus === 'PAID') paidThisMonth += records[i].amount;
  const grades = app.grades.list();
  return <div className="public-page">
    <header className="public-header">
      <div className="brand-lockup"><div className="brand-mark"><Leaf size={22} /></div><div><strong>Ilam Tea Ledger</strong><span>Collection centre records</span></div></div>
      <div className="header-right"><span className="public-location"><Sprout size={14} /> Ilam, Nepal</span><button className="button button-outline button-sm" onClick={() => openLogin('ADMIN')}>Admin login <ArrowRight size={15} /></button></div>
    </header>
    <main className="public-main">
      <section className="hero-section">
        <div className="hero-copy"><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> A clearer record for every harvest</div>
          <h1>Every leaf counted.<br /><em>Every farmer valued.</em></h1>
          <p>A simple, transparent ledger for green tea leaf collections in Ilam. Track daily weights, see the rate applied, and know exactly what is still due.</p>
          <div className="hero-actions"><button className="button button-light" onClick={() => openLogin('FARMER')}>Farmer portal <ArrowRight size={16} /></button><button className="button button-hero-ghost" onClick={() => openLogin('ADMIN')}>Collection centre login</button></div>
          <div className="hero-footnote"><span><ShieldCheck size={14} /> Local ledger, no online account needed</span><span>·</span><span>Designed for Ilam growers</span></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="tea-circle tea-circle-one" /><div className="tea-circle tea-circle-two" /><div className="tea-leaf leaf-one">✦</div><div className="tea-leaf leaf-two">✦</div><div className="hero-art-card"><span>Today’s collection record</span><div className="art-row"><span>Fresh green leaf</span><b>18.5 kg</b></div><div className="art-row"><span>Grade A · Fine</span><b>Rs 55/kg</b></div><div className="art-total"><span>Estimated amount</span><strong>Rs 1,017.50</strong></div><div className="art-paid"><Check size={13} /> Saved to ledger</div></div><div className="hero-art-caption">Grown in the hills of Ilam</div></div>
      </section>
      <section className="home-stats">
        <div className="home-stat"><span className="home-stat-icon"><Users size={17} /></span><div><strong>{app.farmers.list(true).length}</strong><span>Registered farmers</span></div></div>
        <div className="home-stat"><span className="home-stat-icon"><Sprout size={17} /></span><div><strong>{number(stats.kgThisMonth)} kg</strong><span>Collected this month</span></div></div>
        <div className="home-stat"><span className="home-stat-icon"><Wallet size={17} /></span><div><strong>{currency(paidThisMonth)}</strong><span>Paid this month</span></div></div>
        <div className="home-stat"><span className="home-stat-icon amber-icon"><CreditCard size={17} /></span><div><strong>{currency(stats.pendingAmount)}</strong><span>Still pending</span></div></div>
      </section>
      <section className="home-lower">
        <div className="home-rates"><div className="section-overline">TODAY’S GRADE RATES</div><div className="home-section-heading"><h2>Clear rates. Fair collection.</h2><p>Rate snapshots are saved with each collection.</p></div>
          <div className="rate-list">{grades.map((grade) => <div className="rate-row" key={grade.gradeCode}><span className={`grade-letter grade-${grade.gradeCode.toLowerCase()}`}>{grade.gradeCode}</span><div className="rate-name"><strong>{grade.name}</strong><small>{grade.description}</small></div><strong className="rate-value">Rs {grade.ratePerKg}<small>/kg</small></strong></div>)}</div>
        </div>
        <div className="home-login-card"><div className="login-card-icon"><ClipboardList size={21} /></div><div className="section-overline">ACCESS YOUR RECORDS</div><h2>One ledger, two clear views.</h2><p>Collection centre staff can manage daily entries and payments. Farmers can check their own collection history and pending balance.</p><button className="button button-primary full-width" onClick={() => openLogin('FARMER')}>Open farmer portal <ArrowRight size={16} /></button><button className="text-button" onClick={() => openLogin('ADMIN')}>Collection centre administrator login</button></div>
      </section>
      <footer className="public-footer"><span>© 2026 Ilam Tea Leaf Collection Ledger · Reference prototype</span><span>Built for a transparent tea supply chain</span></footer>
    </main>
  </div>;
}

function LoginPage({ app, initialRole, onBack, onLogin }: { app: Application; initialRole: 'ADMIN' | 'FARMER'; onBack: () => void; onLogin: (user: SessionUser) => void }) {
  const [role, setRole] = useState<'ADMIN' | 'FARMER'>(initialRole);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [farmerId, setFarmerId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault(); setError(''); setBusy(true);
    const result = role === 'ADMIN' ? app.auth.loginAdmin(username, password) : app.auth.loginFarmer(farmerId, pin);
    setBusy(false);
    if (!result.ok || !result.user) { setError(result.message || 'Unable to sign in.'); return; }
    onLogin(result.user);
  };
  return <div className="login-page">
    <div className="login-top"><button className="back-link" onClick={onBack}><ArrowLeft size={16} /> Back to home</button><div className="brand-lockup"><div className="brand-mark"><Leaf size={20} /></div><div><strong>Ilam Tea Ledger</strong><span>Collection centre records</span></div></div><span className="login-top-note">ILAM · NEPAL</span></div>
    <div className="login-content"><div className="login-side"><div className="login-side-mark"><Leaf size={28} /></div><div className="eyebrow eyebrow-light">A SIMPLE, TRUSTED LEDGER</div><h1>Good records grow<br />good relationships.</h1><p>Keep the collection details clear, from the first weighing to the final payment.</p><div className="login-side-detail"><span><Check size={14} /> Rate snapshot per collection</span><span><Check size={14} /> Personal farmer history</span><span><Check size={14} /> Clear pending payments</span></div></div>
      <form className="login-card" onSubmit={submit}><div className="section-overline">SECURE ACCESS</div><h2>Sign in to the ledger</h2><p className="login-card-sub">Choose how you use the collection centre.</p>
        <div className="role-tabs"><button type="button" className={role === 'ADMIN' ? 'active' : ''} onClick={() => { setRole('ADMIN'); setError(''); }}>Administrator</button><button type="button" className={role === 'FARMER' ? 'active' : ''} onClick={() => { setRole('FARMER'); setError(''); }}>Farmer</button></div>
        {role === 'ADMIN' ? <><label className="form-label">Username<input className="form-input" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" placeholder="Enter username" /></label><label className="form-label">Password<input className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} type="password" autoComplete="current-password" placeholder="Enter password" /></label><div className="demo-hint"><CircleHelp size={14} /> Demo: <b>admin</b> / <b>admin123</b></div></> : <><label className="form-label">Farmer ID<input className="form-input" value={farmerId} onChange={(e) => setFarmerId(e.target.value.toUpperCase())} placeholder="e.g. F001" /></label><label className="form-label">4-digit PIN<input className="form-input" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} type="password" inputMode="numeric" maxLength={4} placeholder="Enter your PIN" /></label><div className="demo-hint"><CircleHelp size={14} /> Demo farmer: <b>F001</b> / <b>1234</b> · See Farmers for others.</div></>}
        {error && <div className="login-error"><X size={14} /> {error}</div>}
        <button className="button button-primary full-width login-submit" type="submit" disabled={busy}>{busy ? 'Checking…' : 'Sign in'} <ArrowRight size={16} /></button><div className="login-help">Need help? Ask the collection centre administrator to verify your farmer ID or PIN.</div>
      </form></div><div className="login-bottom">Ilam Tea Leaf Collection Ledger <span>·</span> local reference prototype</div>
  </div>;
}

const adminNav: Array<{ id: Screen; label: string; icon: typeof HomeIcon }> = [
  { id: 'dashboard', label: 'Overview', icon: HomeIcon },
  { id: 'collections', label: 'Collections', icon: ClipboardList },
  { id: 'farmers', label: 'Farmers', icon: Users },
  { id: 'grades', label: 'Grades & Rates', icon: Sprout },
  { id: 'payments', label: 'Payments', icon: CreditCard },
];
function AdminShell({ screen, navigate, signOut, children }: { screen: Screen; navigate: (screen: Screen) => void; signOut: () => void; children: ReactNode }) {
  const title = adminNav.find((item) => item.id === screen)?.label || 'Overview';
  return <div className="admin-layout"><aside className="sidebar"><div className="sidebar-brand"><div className="brand-mark"><Leaf size={20} /></div><div><strong>Ilam Tea</strong><span>COLLECTION LEDGER</span></div></div><div className="sidebar-label">WORKSPACE</div><nav className="sidebar-nav">{adminNav.map((item) => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${screen === item.id ? 'selected' : ''}`} onClick={() => navigate(item.id)}><Icon size={17} /><span>{item.label}</span>{screen === item.id && <span className="nav-active-mark" />}</button>; })}</nav><div className="sidebar-bottom"><div className="sidebar-help"><div className="sidebar-help-icon"><CircleHelp size={16} /></div><div><b>Need a hand?</b><span>Use the DSA inspector to study each operation.</span></div></div><button className="sidebar-user" onClick={signOut}><div className="avatar">A</div><div><strong>Administrator</strong><span>admin · Sign out</span></div><LogOut size={16} /></button></div></aside><div className="admin-main"><header className="admin-topbar"><div className="breadcrumb">Ilam Tea Ledger <span>/</span> <b>{title}</b></div><div className="topbar-meta"><span className="live-dot" /> LOCAL DATA STORE <span className="topbar-divider" /> <span>{new Date().toLocaleDateString('en-NP', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</span><div className="top-avatar">A</div></div></header><main className="admin-content">{children}</main></div></div>;
}

function DashboardPage({ app, navigate }: { app: Application; navigate: (screen: Screen) => void }) {
  const [range, setRange] = useState<'week' | 'month'>('week');
  const [metric, setMetric] = useState<'kg' | 'rs'>('kg');
  const [recentIndex, setRecentIndex] = useState(0);
  const data = app.dashboard.loadDashboard();
  const recent = app.ledger.getRecentRecords();
  const activeRecent = recent.length > 0 ? recent[recentIndex % recent.length] : null;
  const labels = range === 'week' ? data.weekLabels : data.monthLabels;
  const values = range === 'week' ? (metric === 'kg' ? data.weekKg : data.weekAmount) : (metric === 'kg' ? data.monthKg : data.monthAmount);
  const money = metric === 'rs';
  return <>
    <PageHeading eyebrow="COLLECTION CENTRE" title="Good afternoon, Admin" description="Here’s what’s happening across your tea leaf collections." actions={<span className="date-chip"><span className="date-chip-dot" /> Ledger is up to date</span>} />
    <div className="kpi-grid">
      <KpiCard label="Total records" value={data.totalRecords.toLocaleString()} sub="All recorded collections" icon={<ClipboardList size={18} />} tone="green" />
      <KpiCard label="Collected this month" value={`${number(data.kgThisMonth)} kg`} sub={`${currency(data.amountThisMonth)} value`} icon={<Sprout size={18} />} tone="green" />
      <KpiCard label="Amount payable" value={currency(data.amountThisMonth)} sub="This month’s leaf value" icon={<Wallet size={18} />} tone="amber" />
      <KpiCard label="Pending amount" value={currency(data.pendingAmount)} sub="Across all farmers" icon={<CreditCard size={18} />} tone="amber" />
      <KpiCard label="Active farmers" value={String(data.activeFarmers)} sub="Registered and active" icon={<Users size={18} />} tone="green" />
    </div>
    <div className="dashboard-grid">
      <section className="panel chart-panel"><div className="panel-heading"><div><div className="section-overline">COLLECTION PERFORMANCE</div><h2>Leaf collection overview</h2><p>Track collected quantity and value over time.</p></div><div className="chart-controls"><div className="segmented"><button className={range === 'week' ? 'active' : ''} onClick={() => setRange('week')}>Week</button><button className={range === 'month' ? 'active' : ''} onClick={() => setRange('month')}>12 months</button></div><div className="segmented"><button className={metric === 'kg' ? 'active' : ''} onClick={() => setMetric('kg')}>Kg</button><button className={metric === 'rs' ? 'active' : ''} onClick={() => setMetric('rs')}>Rs</button></div></div></div><div className="chart-summary"><strong>{money ? currency(values.reduce((sum, value) => sum + value, 0)) : `${number(values.reduce((sum, value) => sum + value, 0))} kg`}</strong><span>{range === 'week' ? 'Last 7 days' : 'Last 12 months'}</span></div><BarChart labels={labels} values={values} format={metric} /></section>
      <section className="panel recent-panel"><div className="panel-heading"><div><div className="section-overline">ACTIVITY</div><h2>Recently added</h2><p>Latest entries in the ledger.</p></div><span className="tiny-count">{recent.length} / 5</span></div>{activeRecent ? <div className="recent-card"><div className="recent-card-top"><span className="recent-record-id">{activeRecent.recordId}</span><StatusPill status={activeRecent.paymentStatus} /></div><h3>{activeRecent.farmerName}</h3><span className="recent-village">{app.ledger.findFarmer(activeRecent.farmerId)?.village || 'Ilam'}</span><div className="recent-data"><div><span>Collection date</span><b>{activeRecent.collectionDate}</b></div><div><span>Weight</span><b>{number(activeRecent.weightKg)} kg</b></div><div><span>Grade & rate</span><b>{activeRecent.gradeCode} · Rs {activeRecent.ratePerKg}/kg</b></div></div><div className="recent-total"><span>Collection amount</span><strong>{currency(activeRecent.amount)}</strong></div><div className="recent-controls"><button className="icon-button" onClick={() => setRecentIndex((index) => (index - 1 + recent.length) % recent.length)} aria-label="Previous"><ArrowLeft size={16} /></button><span>{recentIndex + 1} of {recent.length}</span><button className="icon-button" onClick={() => setRecentIndex((index) => (index + 1) % recent.length)} aria-label="Next"><ArrowRight size={16} /></button></div></div> : <EmptyState title="No recent collections" description="New entries will appear here." />}</section>
    </div>
    <div className="quick-actions"><div><div className="section-overline">QUICK ACTIONS</div><h2>Keep the ledger moving</h2></div><button className="quick-action" onClick={() => navigate('collections')}><span className="quick-action-icon"><Plus size={17} /></span><span><b>Add collection</b><small>Record a fresh leaf delivery</small></span><ArrowRight size={16} /></button><button className="quick-action" onClick={() => navigate('payments')}><span className="quick-action-icon amber-icon"><CreditCard size={17} /></span><span><b>Process payments</b><small>Settle outstanding farmer balances</small></span><ArrowRight size={16} /></button><button className="quick-action" onClick={() => navigate('farmers')}><span className="quick-action-icon"><Users size={17} /></span><span><b>Manage farmers</b><small>Register or update a farmer</small></span><ArrowRight size={16} /></button></div>
  </>;
}

function KpiCard({ label, value, sub, icon, tone }: { label: string; value: string; sub: string; icon: ReactNode; tone: 'green' | 'amber' }) {
  return <div className="kpi-card"><div className={`kpi-icon ${tone}`}>{icon}</div><span className="kpi-label">{label}</span><strong className="kpi-value">{value}</strong><span className="kpi-sub">{sub}</span></div>;
}

function CollectionsPage({ app, notify }: { app: Application; notify: (result: ActionResult<any> | { ok: boolean; message?: string; storageError?: boolean }) => void }) {
  const [rows, setRows] = useState<CollectionRecord[]>(() => app.ledger.getRecords());
  const [searchMode, setSearchMode] = useState<'exact' | 'partial'>('exact');
  const [exactKey, setExactKey] = useState<'farmerName' | 'collectionDate'>('farmerName');
  const [query, setQuery] = useState('');
  const [partialFields, setPartialFields] = useState({ farmerName: true, note: false, date: false });
  const [sortField, setSortField] = useState<SortField>('collectionDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('MergeSort');
  const [inspector, setInspector] = useState<InspectorResult | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CollectionRecord | null>(null);
  const [benchmark, setBenchmark] = useState<Array<{ algorithm: string; n: number; comparisons: number; swapsMoves: number; timeMs: number }>>([]);
  const [benchmarkBusy, setBenchmarkBusy] = useState(false);
  const reload = () => setRows(app.ledger.getRecords());
  const runExact = () => {
    if (!query.trim()) { notify({ ok: false, message: exactKey === 'farmerName' ? 'Enter an exact farmer name.' : 'Enter a date in YYYY-MM-DD format.' }); return; }
    const result = app.ledger.exactSearch(exactKey, query, app.ledger.getRecords());
    setRows(result.records); setInspector(result.inspector);
  };
  const runPartial = () => {
    if (!partialFields.farmerName && !partialFields.note && !partialFields.date) { notify({ ok: false, message: 'Select at least one field to search.' }); return; }
    const result = app.ledger.partialSearch(query, partialFields, app.ledger.getRecords());
    setRows(result.records); setInspector(result.inspector);
  };
  const runSort = () => {
    const result = app.ledger.sortRecords(sortField, sortDirection, algorithm, app.ledger.getRecords());
    setRows(result.records); setInspector(result.inspector);
  };
  const reset = () => { setQuery(''); reload(); setInspector(null); };
  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (record: CollectionRecord) => { setEditing(record); setModalOpen(true); };
  const handleDelete = (record: CollectionRecord) => {
    if (!window.confirm(`Delete ${record.recordId} for ${record.farmerName}? You can undo this action.`)) return;
    const result = app.ledger.deleteRecord(record.recordId); notify(result); reload();
  };
  const runBenchmark = () => {
    setBenchmarkBusy(true);
    const output: Array<{ algorithm: string; n: number; comparisons: number; swapsMoves: number; timeMs: number }> = [];
    const sizes = [100, 1000, 5000];
    for (let i = 0; i < sizes.length; i += 1) {
      const pair = app.ledger.benchmark(sizes[i]);
      for (let j = 0; j < pair.length; j += 1) output.push(pair[j]);
    }
    setBenchmark(output); setBenchmarkBusy(false);
  };
  return <>
    <PageHeading eyebrow="LEDGER MANAGEMENT" title="Collections" description="Record, review, search, and compare every fresh leaf delivery." actions={<><button className="button button-outline" disabled={app.ledger.getUndoCount() === 0} onClick={() => { const result = app.ledger.undo(); notify(result); reload(); }}><Undo2 size={16} /> Undo <span className="button-count">{app.ledger.getUndoCount()}</span></button><button className="button button-primary" onClick={openAdd}><Plus size={16} /> Add collection</button></>} />
    <section className="panel collection-tools"><div className="tools-topline"><div className="section-overline">SEARCH THE LEDGER</div><button className="text-button" onClick={reset}>Clear search</button></div><div className="search-mode-tabs"><button className={searchMode === 'exact' ? 'active' : ''} onClick={() => setSearchMode('exact')}><Search size={15} /> Exact search <small>Binary search</small></button><button className={searchMode === 'partial' ? 'active' : ''} onClick={() => setSearchMode('partial')}><Activity size={15} /> Partial search <small>Linear search</small></button></div>
      <div className="search-controls"><div className="search-field-wrap">{searchMode === 'exact' ? <select className="form-select search-select" value={exactKey} onChange={(e) => setExactKey(e.target.value as 'farmerName' | 'collectionDate')}><option value="farmerName">Farmer name</option><option value="collectionDate">Collection date</option></select> : <div className="search-prefix"><Search size={16} /></div>}<input className="form-input search-input" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') searchMode === 'exact' ? runExact() : runPartial(); }} placeholder={searchMode === 'exact' ? (exactKey === 'farmerName' ? 'Type exact farmer name…' : 'YYYY-MM-DD') : 'Search names, notes, or dates…'} />
        </div><button className="button button-primary" onClick={searchMode === 'exact' ? runExact : runPartial}>Search <ArrowRight size={15} /></button></div>
      {searchMode === 'partial' && <div className="checkbox-row"><span>Search in:</span><label><input type="checkbox" checked={partialFields.farmerName} onChange={(e) => setPartialFields({ ...partialFields, farmerName: e.target.checked })} /> Farmer name</label><label><input type="checkbox" checked={partialFields.note} onChange={(e) => setPartialFields({ ...partialFields, note: e.target.checked })} /> Note</label><label><input type="checkbox" checked={partialFields.date} onChange={(e) => setPartialFields({ ...partialFields, date: e.target.checked })} /> Date</label></div>}
      {searchMode === 'exact' && <p className="tool-help">Records are copied, MergeSorted by the selected key, then searched with a lower-bound binary search. Matching dates are collected by walking to the right.</p>}
      {searchMode === 'partial' && <p className="tool-help">LinearSearch checks each selected field using case-insensitive substring matching.</p>}
    </section>
    <section className="panel sort-panel"><div className="sort-heading"><div><div className="section-overline">SORT AND COMPARE</div><h2>Order collection records</h2></div><span className="stable-note"><Check size={13} /> Stable sorting</span></div><div className="sort-controls"><label>Field<select className="form-select" value={sortField} onChange={(e) => setSortField(e.target.value as SortField)}><option value="collectionDate">Collection date</option><option value="farmerName">Farmer name</option><option value="weightKg">Weight</option><option value="amount">Amount</option></select></label><label>Direction<select className="form-select" value={sortDirection} onChange={(e) => setSortDirection(e.target.value as SortDirection)}><option value="desc">Descending</option><option value="asc">Ascending</option></select></label><label>Algorithm<select className="form-select" value={algorithm} onChange={(e) => setAlgorithm(e.target.value as SortAlgorithm)}><option value="MergeSort">MergeSort (default)</option><option value="BubbleSort">BubbleSort (compare)</option></select></label><button className="button button-outline" onClick={runSort}><ArrowDown size={15} /> Apply sort</button><button className="button button-text" onClick={runBenchmark} disabled={benchmarkBusy}><Activity size={15} /> {benchmarkBusy ? 'Benchmarking…' : 'Benchmark'}</button></div></section>
    <Inspector result={inspector} />
    {benchmark.length > 0 && <section className="panel benchmark-panel"><div className="panel-heading"><div><div className="section-overline">NOT SAVED TO THE LEDGER</div><h2>Algorithm benchmark</h2><p>Generated test records. Runtime depends on your browser and computer.</p></div><button className="icon-button" onClick={() => setBenchmark([])}><X size={16} /></button></div><div className="table-wrap"><table><thead><tr><th>Algorithm</th><th>n</th><th>Comparisons</th><th>Swaps / moves</th><th>Time</th></tr></thead><tbody>{benchmark.map((item, index) => <tr key={`${item.algorithm}-${item.n}-${index}`}><td><strong>{item.algorithm}</strong></td><td>{item.n.toLocaleString()}</td><td>{item.comparisons.toLocaleString()}</td><td>{item.swapsMoves.toLocaleString()}</td><td>{item.timeMs.toFixed(3)} ms</td></tr>)}</tbody></table></div></section>}
    <section className="panel table-panel"><div className="panel-heading table-panel-heading"><div><div className="section-overline">COLLECTION REGISTER</div><h2>All collection records <span className="result-count">{rows.length}</span></h2><p>Rate and amount are snapshots saved when the leaf was weighed.</p></div><div className="table-actions"><span className="table-meta">Showing {rows.length} records</span><button className="button button-outline button-sm" onClick={() => { reload(); setInspector(null); }}>Refresh list</button></div></div>
      {rows.length === 0 ? <EmptyState title="No matching collections" description="Try a different search, or add a new collection record." /> : <div className="table-wrap"><table><thead><tr><th>Record ID</th><th>Farmer</th><th>Date</th><th>Grade</th><th className="align-right">Weight</th><th className="align-right">Rate / kg</th><th className="align-right">Amount</th><th>Payment</th><th className="align-right">Actions</th></tr></thead><tbody>{rows.map((record) => <tr key={record.recordId}><td><span className="record-code">{record.recordId}</span></td><td><strong>{record.farmerName}</strong><small className="cell-sub">{record.farmerId}</small></td><td>{record.collectionDate}</td><td><span className={`grade-mini grade-${record.gradeCode.toLowerCase()}`}>{record.gradeCode}</span></td><td className="align-right">{number(record.weightKg)} kg</td><td className="align-right">Rs {record.ratePerKg.toFixed(2)}</td><td className="align-right"><strong>{currency(record.amount)}</strong></td><td><StatusPill status={record.paymentStatus} /></td><td className="align-right"><div className="row-actions"><button className="icon-button small" title="Edit" onClick={() => openEdit(record)}><Pencil size={14} /></button><button className="icon-button small danger-hover" title="Delete" onClick={() => handleDelete(record)}><Trash2 size={14} /></button></div></td></tr>)}</tbody></table></div>}
    </section>
    {modalOpen && <RecordModal app={app} record={editing} onClose={() => setModalOpen(false)} onSave={(result) => { notify(result); if (result.ok) { setModalOpen(false); reload(); setInspector(null); } }} />}
  </>;
}

function RecordModal({ app, record, onClose, onSave }: { app: Application; record: CollectionRecord | null; onClose: () => void; onSave: (result: ActionResult<any>) => void }) {
  const [form, setForm] = useState({ farmerId: record?.farmerId || '', collectionDate: record?.collectionDate || todayISO(), gradeCode: record?.gradeCode || 'A', weightKg: record ? String(record.weightKg) : '', note: record?.note || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const farmers = app.farmers.list(false);
  const grades = app.grades.list();
  const selectedGrade = app.grades.get(form.gradeCode);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = record ? app.ledger.updateRecord(record.recordId, form) : app.ledger.addRecord(form);
    setErrors(result.errors || {});
    onSave(result);
  };
  return <Modal title={record ? `Edit ${record.recordId}` : 'Add collection record'} subtitle="Enter the farmer’s fresh green leaf weighing details." onClose={onClose} wide>
    <form className="modal-form" onSubmit={submit}><div className="form-grid two-col">
      <label className="form-label">Farmer <select className={`form-select ${errors.farmerId ? 'invalid' : ''}`} value={form.farmerId} onChange={(e) => setForm({ ...form, farmerId: e.target.value })}><option value="">Select farmer</option>{farmers.map((farmer) => <option value={farmer.farmerId} key={farmer.farmerId}>{farmer.farmerId} · {farmer.fullName} ({farmer.village})</option>)}</select><FieldError>{errors.farmerId}</FieldError></label>
      <label className="form-label">Collection date<input className={`form-input ${errors.collectionDate ? 'invalid' : ''}`} type="date" value={form.collectionDate} onChange={(e) => setForm({ ...form, collectionDate: e.target.value })} /><FieldError>{errors.collectionDate}</FieldError></label>
      <label className="form-label">Grade <select className={`form-select ${errors.gradeCode ? 'invalid' : ''}`} value={form.gradeCode} onChange={(e) => setForm({ ...form, gradeCode: e.target.value })}>{grades.map((grade) => <option value={grade.gradeCode} key={grade.gradeCode}>{grade.gradeCode} · {grade.name} — Rs {grade.ratePerKg}/kg</option>)}</select><FieldError>{errors.gradeCode}</FieldError></label>
      <label className="form-label">Weight (kg)<input className={`form-input ${errors.weightKg ? 'invalid' : ''}`} type="number" step="0.1" min="0.1" max="200" value={form.weightKg} onChange={(e) => setForm({ ...form, weightKg: e.target.value })} placeholder="e.g. 12.5" /><FieldError>{errors.weightKg}</FieldError></label>
    </div><label className="form-label">Collection note <span className="optional-label">OPTIONAL · MAX 120 CHARACTERS</span><textarea className={`form-textarea ${errors.note ? 'invalid' : ''}`} rows={3} maxLength={120} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="Add a note about this delivery…" /><FieldError>{errors.note}</FieldError></label>
      <div className="amount-preview"><span>Rate snapshot</span><strong>{selectedGrade ? `Rs ${selectedGrade.ratePerKg.toFixed(2)} / kg` : '—'}</strong><span>Estimated amount</span><strong className="amount-preview-value">{form.weightKg && Number(form.weightKg) > 0 && selectedGrade ? currency(Number(form.weightKg) * selectedGrade.ratePerKg) : currency(0)}</strong></div>
      <div className="modal-actions"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit"><Check size={16} /> {record ? 'Save changes' : 'Add to ledger'}</button></div>
    </form>
  </Modal>;
}

function FarmersPage({ app, notify }: { app: Application; notify: (result: ActionResult<any> | { ok: boolean; message?: string; storageError?: boolean }) => void }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Farmer | null>(null);
  const [query, setQuery] = useState('');
  const farmers = app.farmers.list(true);
  const visible: Farmer[] = [];
  const normalized = query.trim().toLowerCase();
  for (let i = 0; i < farmers.length; i += 1) {
    const farmer = farmers[i];
    if (!normalized || farmer.fullName.toLowerCase().includes(normalized) || farmer.farmerId.toLowerCase().includes(normalized) || farmer.village.toLowerCase().includes(normalized)) visible.push(farmer);
  }
  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const deactivate = (farmer: Farmer) => {
    if (!window.confirm(`Deactivate ${farmer.fullName} (${farmer.farmerId})? They will no longer be able to sign in or receive new collection entries.`)) return;
    notify(app.farmers.deactivate(farmer.farmerId));
  };
  return <>
    <PageHeading eyebrow="PEOPLE DIRECTORY" title="Farmers" description="Manage farmer details, login PINs, and active collection status." actions={<button className="button button-primary" onClick={openAdd}><Plus size={16} /> Register farmer</button>} />
    <div className="farmer-summary-row"><div className="summary-mini-card"><span className="summary-mini-icon"><Users size={17} /></span><div><strong>{farmers.length}</strong><span>Total registered</span></div></div><div className="summary-mini-card"><span className="summary-mini-icon"><Check size={17} /></span><div><strong>{app.farmers.list(false).length}</strong><span>Active farmers</span></div></div><div className="summary-mini-card"><span className="summary-mini-icon amber-icon"><UserRound size={17} /></span><div><strong>{farmers.length - app.farmers.list(false).length}</strong><span>Inactive profiles</span></div></div></div>
    <section className="panel table-panel"><div className="panel-heading table-panel-heading"><div><div className="section-overline">FARMER REGISTER</div><h2>Farmer directory <span className="result-count">{visible.length}</span></h2><p>Farmer IDs are generated automatically when a profile is created.</p></div><div className="table-search"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name, ID, village…" /></div></div>
      {visible.length === 0 ? <EmptyState title="No farmers found" description="Try another search or register a new farmer." /> : <div className="table-wrap"><table><thead><tr><th>Farmer</th><th>Village</th><th>Phone</th><th>Joined</th><th>Login ID / PIN</th><th>Status</th><th className="align-right">Actions</th></tr></thead><tbody>{visible.map((farmer) => <tr key={farmer.farmerId}><td><div className="farmer-cell"><div className="farmer-avatar">{farmer.fullName.substring(0, 1).toUpperCase()}</div><div><strong>{farmer.fullName}</strong><small className="cell-sub">{farmer.farmerId}</small></div></div></td><td>{farmer.village}</td><td>{farmer.phone}</td><td>{farmer.joinedDate}</td><td><span className="pin-code">{farmer.farmerId}</span><small className="cell-sub">PIN · {farmer.pin}</small></td><td><StatusPill status={farmer.active ? 'ACTIVE' : 'INACTIVE'} /></td><td className="align-right"><div className="row-actions"><button className="icon-button small" title="Edit farmer" onClick={() => { setEditing(farmer); setModalOpen(true); }}><Pencil size={14} /></button>{farmer.active && <button className="icon-button small danger-hover" title="Deactivate farmer" onClick={() => deactivate(farmer)}><UserRound size={14} /></button>}</div></td></tr>)}</tbody></table></div>}
    </section>
    {modalOpen && <FarmerModal farmer={editing} onClose={() => setModalOpen(false)} onSave={(result) => { notify(result); if (result.ok) setModalOpen(false); }} app={app} />}
  </>;
}

function FarmerModal({ app, farmer, onClose, onSave }: { app: Application; farmer: Farmer | null; onClose: () => void; onSave: (result: ActionResult<any>) => void }) {
  const [form, setForm] = useState({ fullName: farmer?.fullName || '', phone: farmer?.phone || '', village: farmer?.village || '', pin: farmer?.pin || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = farmer ? app.farmers.edit(farmer.farmerId, form) : app.farmers.add(form);
    setErrors(result.errors || {}); onSave(result);
  };
  return <Modal title={farmer ? `Edit ${farmer.farmerId}` : 'Register a farmer'} subtitle="Create a farmer profile for collection and payment tracking." onClose={onClose}>
    <form className="modal-form" onSubmit={submit}><label className="form-label">Full name<input className={`form-input ${errors.fullName ? 'invalid' : ''}`} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Farmer’s full name" /><FieldError>{errors.fullName}</FieldError></label><label className="form-label">Phone number<input className={`form-input ${errors.phone ? 'invalid' : ''}`} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} inputMode="numeric" maxLength={10} placeholder="98XXXXXXXX" /><FieldError>{errors.phone}</FieldError></label><label className="form-label">Village / location<input className={`form-input ${errors.village ? 'invalid' : ''}`} value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} placeholder="e.g. Kanyam" /><FieldError>{errors.village}</FieldError></label><label className="form-label">4-digit login PIN<input className={`form-input ${errors.pin ? 'invalid' : ''}`} value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value.replace(/\D/g, '').slice(0, 4) })} type="password" inputMode="numeric" maxLength={4} placeholder="Choose a 4-digit PIN" /><FieldError>{errors.pin}</FieldError></label><div className="modal-note"><ShieldCheck size={15} /> Farmer signs in using their generated ID and this 4-digit PIN.</div><div className="modal-actions"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary"><Check size={16} /> {farmer ? 'Save farmer' : 'Register farmer'}</button></div></form>
  </Modal>;
}

function GradesPage({ app, notify }: { app: Application; notify: (result: ActionResult<any> | { ok: boolean; message?: string; storageError?: boolean }) => void }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Grade | null>(null);
  const grades = app.grades.list();
  return <>
    <PageHeading eyebrow="QUALITY AND PRICING" title="Grades & Rates" description="Maintain the leaf categories and the per-kilogram rate used for new collections." actions={<button className="button button-primary" onClick={() => { setEditing(null); setModalOpen(true); }}><Plus size={16} /> Add grade</button>} />
    <div className="rate-note-banner"><div className="rate-note-icon"><Activity size={18} /></div><div><strong>Historical rates are protected</strong><span>Changing a grade rate updates future collections only. Each saved collection keeps its original rate and amount snapshot.</span></div></div>
    <section className="grade-grid">{grades.map((grade) => <article className="grade-card" key={grade.gradeCode}><div className="grade-card-top"><span className={`grade-letter grade-${grade.gradeCode.toLowerCase()}`}>{grade.gradeCode}</span><button className="icon-button" onClick={() => { setEditing(grade); setModalOpen(true); }} aria-label={`Edit ${grade.name}`}><Pencil size={15} /></button></div><div className="grade-card-name"><h2>{grade.name}</h2><p>{grade.description}</p></div><div className="grade-card-rate"><span>Current buying rate</span><strong>Rs {grade.ratePerKg.toFixed(2)}<small> / kg</small></strong></div><div className="grade-card-foot"><span>New collections only</span><span className="grade-active"><span /> Active rate</span></div></article>)}</section>
    <section className="panel grade-table-panel"><div className="panel-heading"><div><div className="section-overline">RATE REFERENCE</div><h2>Grade rate schedule</h2><p>The grade selected on a collection record determines its saved rate.</p></div></div><div className="table-wrap"><table><thead><tr><th>Code</th><th>Category</th><th>Description</th><th className="align-right">Rate per kg</th><th className="align-right">Actions</th></tr></thead><tbody>{grades.map((grade) => <tr key={grade.gradeCode}><td><span className={`grade-mini grade-${grade.gradeCode.toLowerCase()}`}>{grade.gradeCode}</span></td><td><strong>{grade.name}</strong></td><td>{grade.description}</td><td className="align-right"><strong>Rs {grade.ratePerKg.toFixed(2)}</strong></td><td className="align-right"><button className="icon-button small" onClick={() => { setEditing(grade); setModalOpen(true); }}><Pencil size={14} /></button></td></tr>)}</tbody></table></div></section>
    {modalOpen && <GradeModal app={app} grade={editing} onClose={() => setModalOpen(false)} onSave={(result) => { notify(result); if (result.ok) setModalOpen(false); }} />}
  </>;
}

function GradeModal({ app, grade, onClose, onSave }: { app: Application; grade: Grade | null; onClose: () => void; onSave: (result: ActionResult<any>) => void }) {
  const [form, setForm] = useState({ gradeCode: grade?.gradeCode || '', name: grade?.name || '', ratePerKg: grade ? String(grade.ratePerKg) : '', description: grade?.description || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = grade ? app.grades.edit(grade.gradeCode, form) : app.grades.add(form);
    setErrors(result.errors || {}); onSave(result);
  };
  return <Modal title={grade ? `Edit grade ${grade.gradeCode}` : 'Add a grade'} subtitle="Grade codes and names must be unique, ignoring case." onClose={onClose}>
    <form className="modal-form" onSubmit={submit}><div className="form-grid two-col"><label className="form-label">Grade code<input className={`form-input ${errors.gradeCode ? 'invalid' : ''}`} value={form.gradeCode} onChange={(e) => setForm({ ...form, gradeCode: e.target.value.toUpperCase() })} maxLength={6} placeholder="e.g. A" /><FieldError>{errors.gradeCode}</FieldError></label><label className="form-label">Grade name<input className={`form-input ${errors.name ? 'invalid' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Fine" /><FieldError>{errors.name}</FieldError></label></div><label className="form-label">Rate per kg (Rs)<input className={`form-input ${errors.ratePerKg ? 'invalid' : ''}`} type="number" min="0.01" step="0.01" value={form.ratePerKg} onChange={(e) => setForm({ ...form, ratePerKg: e.target.value })} placeholder="55" /><FieldError>{errors.ratePerKg}</FieldError></label><label className="form-label">Description<textarea className="form-textarea" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the leaf quality…" /></label><div className="modal-note"><ShieldCheck size={15} /> Existing collection records keep their rate snapshot after any edit.</div><div className="modal-actions"><button className="button button-outline" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit"><Check size={16} /> {grade ? 'Save rate' : 'Add grade'}</button></div></form>
  </Modal>;
}

function PaymentsPage({ app, notify }: { app: Application; notify: (result: ActionResult<any> | { ok: boolean; message?: string; storageError?: boolean }) => void }) {
  const farmers = app.farmers.list(true);
  const [selectedId, setSelectedId] = useState('__FIRST__');
  const selectedFarmerId = selectedId === '__ALL__' ? '' : selectedId === '__FIRST__' ? (farmers.length > 0 ? farmers[0].farmerId : '') : selectedId;
  const selectedFarmer = app.farmers.get(selectedFarmerId);
  const pendingMap = app.payments.pendingByFarmer();
  const pending = app.payments.pendingRecords(selectedFarmerId || undefined);
  let totalPending = 0;
  for (const amount of pendingMap.values()) totalPending += amount;
  const farmerTotal = pendingMap.get(selectedFarmerId) ?? 0;
  return <>
    <PageHeading eyebrow="SETTLEMENT WORKSPACE" title="Payments" description="Review pending balances and mark farmer collections as paid." actions={<span className="date-chip"><span className="date-chip-dot amber-dot" /> {pending.length} pending records selected</span>} />
    <div className="payment-overview-grid"><div className="payment-total-card"><div className="payment-total-head"><span className="payment-total-icon"><Wallet size={18} /></span><span>Outstanding across all farmers</span></div><strong>{currency(totalPending)}</strong><p>All collection records currently marked as pending.</p></div><div className="payment-stat-card"><span>Farmers with pending balances</span><strong>{pendingMap.size}</strong><small>Farmers awaiting settlement</small></div><div className="payment-stat-card"><span>Pending collection entries</span><strong>{app.payments.pendingRecords().length}</strong><small>Individual records to reconcile</small></div></div>
    <section className="panel payment-select-panel"><div className="payment-farmer-select"><div><div className="section-overline">FARMER ACCOUNT</div><h2>Choose a farmer to settle</h2><p>Review their individual collection entries before marking payment.</p></div><select className="form-select payment-select" value={selectedId === '__FIRST__' ? selectedFarmerId : selectedId} onChange={(e) => setSelectedId(e.target.value)}><option value="__ALL__">All farmers</option>{farmers.map((farmer) => <option value={farmer.farmerId} key={farmer.farmerId}>{farmer.farmerId} · {farmer.fullName}</option>)}</select></div>
      <div className="payment-farmer-highlight"><div className="farmer-avatar larger">{selectedFarmer?.fullName.substring(0, 1) || 'A'}</div><div className="payment-farmer-info"><strong>{selectedFarmer ? selectedFarmer.fullName : 'All farmers'}</strong><span>{selectedFarmer ? `${selectedFarmer.farmerId} · ${selectedFarmer.village}` : 'Combined pending records'}</span></div><div className="payment-balance"><span>Pending amount</span><strong>{currency(selectedFarmerId ? farmerTotal : totalPending)}</strong></div>{selectedFarmerId && pending.length > 0 && <button className="button button-primary" onClick={() => notify(app.payments.markFarmerPaid(selectedFarmerId))}><Check size={16} /> Mark all as paid</button>}</div>
    </section>
    <section className="panel table-panel"><div className="panel-heading table-panel-heading"><div><div className="section-overline">UNSETTLED COLLECTIONS</div><h2>Pending records <span className="result-count">{pending.length}</span></h2><p>Mark each record as paid when settlement is confirmed.</p></div></div>
      {pending.length === 0 ? <EmptyState title="No pending payments" description="This farmer has no outstanding collection records." /> : <div className="table-wrap"><table><thead><tr><th>Record ID</th><th>Farmer</th><th>Collection date</th><th>Grade</th><th className="align-right">Weight</th><th className="align-right">Rate / kg</th><th className="align-right">Amount due</th><th className="align-right">Action</th></tr></thead><tbody>{pending.map((record) => <tr key={record.recordId}><td><span className="record-code">{record.recordId}</span></td><td><strong>{record.farmerName}</strong><small className="cell-sub">{record.farmerId}</small></td><td>{record.collectionDate}</td><td><span className={`grade-mini grade-${record.gradeCode.toLowerCase()}`}>{record.gradeCode}</span></td><td className="align-right">{number(record.weightKg)} kg</td><td className="align-right">Rs {record.ratePerKg.toFixed(2)}</td><td className="align-right"><strong>{currency(record.amount)}</strong></td><td className="align-right"><button className="button button-paid button-sm" onClick={() => notify(app.payments.markPaid(record.recordId))}><Check size={14} /> Mark paid</button></td></tr>)}</tbody></table></div>}
    </section>
  </>;
}

function FarmerPortal({ app, session, signOut }: { app: Application; session: SessionUser; signOut: () => void }) {
  const farmerId = session.farmerId || '';
  const farmer = app.farmers.get(farmerId);
  const summary = app.ledger.getCollectionTotalsForFarmer(farmerId);
  const grades = app.grades.list();
  const [status, setStatus] = useState<'ALL' | 'PAID' | 'PENDING'>('ALL');
  const [searchMode, setSearchMode] = useState<'exact' | 'partial'>('partial');
  const [query, setQuery] = useState('');
  const [partialFields, setPartialFields] = useState({ farmerName: true, note: true, date: true });
  const [sortField, setSortField] = useState<SortField>('collectionDate');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('MergeSort');
  const [rows, setRows] = useState<CollectionRecord[]>(() => app.ledger.getFarmerRecords(farmerId));
  const [inspector, setInspector] = useState<InspectorResult | null>(null);
  const [searched, setSearched] = useState(false);
  const allRecords = app.ledger.getFarmerRecords(farmerId);
  const statusRecords: CollectionRecord[] = [];
  for (let i = 0; i < allRecords.length; i += 1) if (status === 'ALL' || allRecords[i].paymentStatus === status) statusRecords.push(allRecords[i]);
  const resetRecords = () => { setRows(statusRecords); setInspector(null); setSearched(false); };
  const runSearch = () => {
    const base: CollectionRecord[] = [];
    for (let i = 0; i < statusRecords.length; i += 1) base.push(statusRecords[i]);
    const result = app.ledger.partialSearch(query, partialFields, base);
    setRows(result.records); setInspector(result.inspector); setSearched(true);
  };
  const runExact = () => {
    if (!query.trim()) return;
    const key = /^\d{4}-\d{2}-\d{2}$/.test(query) ? 'collectionDate' : 'farmerName';
    const result = app.ledger.exactSearch(key, query, statusRecords);
    setRows(result.records); setInspector(result.inspector); setSearched(true);
  };
  const runSort = () => {
    const result = app.ledger.sortRecords(sortField, sortDirection, algorithm, statusRecords);
    setRows(result.records); setInspector(result.inspector); setSearched(false);
  };
  return <div className="farmer-portal-page"><header className="portal-header"><div className="brand-lockup"><div className="brand-mark"><Leaf size={20} /></div><div><strong>Ilam Tea Ledger</strong><span>FARMER PORTAL</span></div></div><div className="portal-header-right"><span className="portal-protected"><ShieldCheck size={14} /> Private farmer record</span><button className="button button-outline button-sm" onClick={signOut}><LogOut size={15} /> Sign out</button></div></header>
    <main className="portal-main"><div className="portal-welcome"><div><div className="eyebrow">YOUR COLLECTION SUMMARY</div><h1>Namaste, {farmer?.fullName || 'Farmer'}.</h1><p>Here is a clear view of your green leaf deliveries and payments.</p></div><div className="portal-id-card"><span>YOUR FARMER ID</span><strong>{farmerId}</strong><small>{farmer?.village || 'Ilam, Nepal'}</small></div></div>
      <div className="portal-kpi-grid"><div className="portal-kpi"><span className="portal-kpi-icon"><Sprout size={18} /></span><span>Collected this week</span><strong>{number(summary.kgThisWeek)} kg</strong><small>Last 7 days</small></div><div className="portal-kpi"><span className="portal-kpi-icon"><Wallet size={18} /></span><span>Earnings this month</span><strong>{currency(summary.earningsThisMonth)}</strong><small>All collections this month</small></div><div className="portal-kpi"><span className="portal-kpi-icon paid-color"><Check size={18} /></span><span>Paid to date</span><strong>{currency(summary.paidAmount)}</strong><small>{number(summary.paidKg)} kg settled</small></div><div className="portal-kpi pending-card"><span className="portal-kpi-icon amber-icon"><CreditCard size={18} /></span><span>Pending payment</span><strong>{currency(summary.pendingAmount)}</strong><small>{number(summary.pendingKg)} kg awaiting settlement</small></div></div>
      <div className="portal-content-grid"><section className="panel portal-records-panel"><div className="panel-heading table-panel-heading"><div><div className="section-overline">YOUR LEDGER</div><h2>My collection records <span className="result-count">{rows.length}</span></h2><p>Every entry includes the grade rate used on the collection date.</p></div><div className="status-filter"><label>Payment status</label><select className="form-select" value={status} onChange={(e) => { const nextStatus = e.target.value as 'ALL' | 'PAID' | 'PENDING'; setStatus(nextStatus); const nextRows: CollectionRecord[] = []; for (let i = 0; i < allRecords.length; i += 1) if (nextStatus === 'ALL' || allRecords[i].paymentStatus === nextStatus) nextRows.push(allRecords[i]); setRows(nextRows); setInspector(null); setSearched(false); }}><option value="ALL">All records</option><option value="PAID">Paid</option><option value="PENDING">Pending</option></select></div></div>
        <div className="portal-search-bar"><div className="portal-search-mode"><button className={searchMode === 'partial' ? 'active' : ''} onClick={() => setSearchMode('partial')}>Partial</button><button className={searchMode === 'exact' ? 'active' : ''} onClick={() => setSearchMode('exact')}>Exact</button></div><input className="form-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={searchMode === 'exact' ? 'Exact name or YYYY-MM-DD' : 'Search your records…'} onKeyDown={(e) => { if (e.key === 'Enter') searchMode === 'exact' ? runExact() : runSearch(); }} /><button className="button button-outline button-sm" onClick={searchMode === 'exact' ? runExact : runSearch}><Search size={14} /> Search</button><button className="button button-text button-sm" onClick={() => { setQuery(''); resetRecords(); }}>Clear</button></div>
        {searchMode === 'partial' && <div className="checkbox-row portal-checkboxes"><span>Search in:</span><label><input type="checkbox" checked={partialFields.farmerName} onChange={(e) => setPartialFields({ ...partialFields, farmerName: e.target.checked })} /> Name</label><label><input type="checkbox" checked={partialFields.note} onChange={(e) => setPartialFields({ ...partialFields, note: e.target.checked })} /> Note</label><label><input type="checkbox" checked={partialFields.date} onChange={(e) => setPartialFields({ ...partialFields, date: e.target.checked })} /> Date</label></div>}
        <div className="portal-sort-row"><span>Sort by</span><select className="form-select" value={sortField} onChange={(e) => setSortField(e.target.value as SortField)}><option value="collectionDate">Date</option><option value="weightKg">Weight</option><option value="amount">Amount</option><option value="farmerName">Name</option></select><select className="form-select" value={sortDirection} onChange={(e) => setSortDirection(e.target.value as SortDirection)}><option value="desc">Newest / high first</option><option value="asc">Oldest / low first</option></select><select className="form-select" value={algorithm} onChange={(e) => setAlgorithm(e.target.value as SortAlgorithm)}><option value="MergeSort">MergeSort</option><option value="BubbleSort">BubbleSort</option></select><button className="button button-outline button-sm" onClick={runSort}>Apply</button></div>
        <Inspector result={inspector} />
        {rows.length === 0 ? <EmptyState title="No collection records" description={searched ? 'No entries matched your search.' : 'Your collection centre entries will appear here.'} /> : <div className="table-wrap"><table><thead><tr><th>Record</th><th>Collection date</th><th>Grade</th><th className="align-right">Weight</th><th className="align-right">Rate / kg</th><th className="align-right">Amount</th><th>Status</th><th>Paid date</th></tr></thead><tbody>{rows.map((record) => <tr key={record.recordId}><td><span className="record-code">{record.recordId}</span></td><td>{record.collectionDate}</td><td><span className={`grade-mini grade-${record.gradeCode.toLowerCase()}`}>{record.gradeCode}</span></td><td className="align-right">{number(record.weightKg)} kg</td><td className="align-right">Rs {record.ratePerKg.toFixed(2)}</td><td className="align-right"><strong>{currency(record.amount)}</strong></td><td><StatusPill status={record.paymentStatus} /></td><td>{record.paidDate || '—'}</td></tr>)}</tbody></table></div>}
      </section>
      <aside className="portal-rates-card"><div className="section-overline">CURRENT GRADE RATES</div><h2>Today’s buying rates</h2><p>New deliveries are priced using these rates.</p>{grades.map((grade) => <div className="portal-rate-row" key={grade.gradeCode}><span className={`grade-mini grade-${grade.gradeCode.toLowerCase()}`}>{grade.gradeCode}</span><span>{grade.name}</span><strong>Rs {grade.ratePerKg}/kg</strong></div>)}<div className="portal-rate-foot"><ShieldCheck size={15} /> Your old records keep their original rate.</div><div className="portal-help-note"><strong>Questions about a payment?</strong><span>Please contact the collection centre and share your farmer ID: {farmerId}.</span></div></aside></div>
      <footer className="portal-footer">Ilam Tea Leaf Collection Ledger <span>·</span> Your record is for reference; confirm settlements with the collection centre.</footer>
    </main></div>;
}
