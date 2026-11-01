'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, Pencil, LogOut, Check } from 'lucide-react';
import { API, imgUrl } from '@/lib/api';

const CONFIG = {
  achievements: {
    label: 'Achievements',
    imgLabel: 'Photo',
    fields: [
      ['title', 'Title (e.g. Startup Recognition by MITS-DU)'],
      ['category', 'Category', 'select', [['Recognition', 'Recognition'], ['Award', 'Award'], ['Project', 'Project'], ['Milestone', 'Milestone'], ['Press', 'Press']]],
      ['date', 'Date shown on card (e.g. Mar 2026)'],
      ['description', 'Description (2 to 3 lines)', 'area'],
      ['order', 'Order (0 shows first)', 'number'],
    ],
  },

  partners: {
    label: 'Partners',
    imgLabel: 'Logo',
    fields: [
      ['name', 'Name'],
      ['kind', 'Type', 'select', [['client', 'Client (I built software for them)'], ['worked', 'Worked with (job, internship, collaboration)']]],
      ['sector', 'Sector (School, Healthcare, Coaching, Government...)'],
      ['description', 'Description (used for SEO, e.g. "Built a school management system")', 'area'],
      ['url', 'Website URL (start with https://)'],
      ['order', 'Order (0 shows first)', 'number'],
    ],
  },

  testimonials: {
    label: 'Recommendations',
    imgLabel: 'Photo',
    fields: [
      ['name', 'Name'],
      ['role', 'Role, Organisation (e.g. Principal, Shri Sahaj Institute of Pharmacy)'],
      ['kind', 'Type', 'select', [['client', 'Client'], ['mentor', 'Mentor & Advisor'], ['industry', 'Industry']]],
      ['quote', 'Recommendation text (without quote marks)', 'area'],
      ['order', 'Order (0 shows first)', 'number'],
    ],
  },
};
const TABS = [['messages', 'Messages'], ...Object.entries(CONFIG).map(([k, v]) => [k, v.label])];

function Login({ onDone }) {
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setErr('');
    try {
      const r = await fetch(`${API}/api/admin/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || 'Login failed');
      onDone(d.token);
    } catch (e2) {
      setErr(e2.message);
    }
    setBusy(false);
  }
  return (
    <div className="login">
      <form className="card" onSubmit={submit}>
        <h2>Admin login</h2>
        <input className="in" type="email" placeholder="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <input className="in" type="password" placeholder="Password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
        {err && <p className="note err">{err}</p>}
        <button className="btn primary" disabled={busy}>{busy ? 'Checking…' : 'Login'}</button>
      </form>
    </div>
  );
}

function Messages({ call }) {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState('');
  const load = useCallback(() => call('/admin/contacts').then(setItems).catch((e) => setErr(e.message)), [call]);
  useEffect(() => {
    load();
  }, [load]);
  const read = (id) => call(`/admin/contacts/${id}/read`, { method: 'PATCH' }).then(load).catch((e) => setErr(e.message));
  const del = (id) => confirm('Delete this message?') && call(`/admin/contacts/${id}`, { method: 'DELETE' }).then(load).catch((e) => setErr(e.message));
  return (
    <div className="adm-list">
      {err && <p className="note err">{err}</p>}
      {!items.length && <p style={{ color: 'var(--muted)' }}>No messages yet.</p>}
      {items.map((m) => (
        <div className="card" key={m._id}>
          <b>
            {m.name}
            {!m.read && <span className="badge">NEW</span>}
          </b>
          <div style={{ color: 'var(--muted)', fontSize: '.9rem' }}>
            {m.email} · {new Date(m.createdAt).toLocaleString()}
          </div>
          {m.subject && <div style={{ marginTop: '.4rem', fontWeight: 600 }}>{m.subject}</div>}
          <p className="msg-body">{m.message}</p>
          <div style={{ display: 'flex', gap: '.5rem' }}>
            {!m.read && (
              <button className="mini" onClick={() => read(m._id)} aria-label="Mark read" title="Mark as read">
                <Check size={16} />
              </button>
            )}
            <button className="mini" onClick={() => del(m._id)} aria-label="Delete" title="Delete">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function Manager({ type, call }) {
  const cfg = CONFIG[type];
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);
  const [fk, setFk] = useState(0);
  const [edit, setEdit] = useState(null);
  const [msg, setMsg] = useState('');
  const load = useCallback(() => call(`/admin/${type}`).then(setItems).catch((e) => setMsg(e.message)), [call, type]);
  useEffect(() => {
    load();
  }, [load]);

  const reset = () => {
    setForm({});
    setFile(null);
    setEdit(null);
    setFk((v) => v + 1);
  };
  async function save(e) {
    e.preventDefault();
    setMsg('');
    const fd = new FormData();
    cfg.fields.forEach(([k, , kind, opts]) => fd.append(k, form[k] ?? (kind === 'select' ? opts[0][0] : '')));
    if (file) fd.append('image', file);
    try {
      await call(`/admin/${type}${edit ? `/${edit}` : ''}`, { method: edit ? 'PUT' : 'POST', body: fd });
      reset();
      setMsg('Saved.');
      load();
    } catch (err) {
      setMsg(err.message);
    }
  }
  const startEdit = (it) => {
    setEdit(it._id);
    setFile(null);
    setForm(Object.fromEntries(cfg.fields.map(([k, , kind, opts]) => [k, it[k] ?? (kind === 'select' ? opts[0][0] : '')])));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const del = (id) => confirm('Delete this item?') && call(`/admin/${type}/${id}`, { method: 'DELETE' }).then(load).catch((e) => setMsg(e.message));

  return (
    <div className="adm-grid">
      <form className="card adm-form" onSubmit={save}>
        <h3>{edit ? 'Edit item' : `Add to ${cfg.label}`}</h3>
        {cfg.fields.map(([k, label, kind, opts]) => (
          <label key={k}>
            {label}
            {kind === 'select' ? (
              <select className="in" value={form[k] ?? opts[0][0]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>
                {opts.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            ) : kind === 'area' ? (
              <textarea className="in" rows={4} value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            ) : (
              <input className="in" type={kind === 'number' ? 'number' : 'text'} value={form[k] ?? ''} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
            )}
          </label>
        ))}
        <label>
          {cfg.imgLabel} (JPG, PNG or WEBP, max 5MB){edit && ' (leave empty to keep the current one)'}
          <input key={fk} className="in" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        {msg && <p className={msg === 'Saved.' ? 'note' : 'note err'}>{msg}</p>}
        <div style={{ display: 'flex', gap: '.6rem' }}>
          <button className="btn primary">{edit ? 'Update' : 'Add'}</button>
          {edit && (
            <button type="button" className="btn line" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>
      <div className="adm-list">
        {!items.length && <p style={{ color: 'var(--muted)' }}>Nothing added yet.</p>}
        {items.map((it) => (
          <div className="card adm-item" key={it._id}>
            {it.image ? <img src={imgUrl(it.image)} alt="" /> : <img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />}
            <div>
              <b>{it.title || it.name}</b>
              <p>{it.description || it.quote || it.role}</p>
            </div>
            <button className="mini" onClick={() => startEdit(it)} aria-label="Edit">
              <Pencil size={16} />
            </button>
            <button className="mini" onClick={() => del(it._id)} aria-label="Delete">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState('messages');

  useEffect(() => {
    setToken(localStorage.getItem('admin_token'));
    setReady(true);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('admin_token');
    setToken(null);
  }, []);

  const call = useCallback(
    async (path, opts = {}) => {
      const r = await fetch(`${API}/api${path}`, { ...opts, headers: { ...(opts.headers || {}), Authorization: `Bearer ${token}` } });
      if (r.status === 401) {
        logout();
        throw new Error('Session expired. Please login again.');
      }
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.message || 'Something went wrong');
      return d;
    },
    [token, logout]
  );

  if (!ready) return null;
  if (!token)
    return (
      <Login
        onDone={(t) => {
          localStorage.setItem('admin_token', t);
          setToken(t);
        }}
      />
    );

  return (
    <div className="adm wrap">
      <div className="adm-bar">
        <h1>Dashboard</h1>
        <div style={{ display: 'flex', gap: '.6rem' }}>
          <Link className="btn line" href="/">
            View site
          </Link>
          <button className="btn line" onClick={logout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>
      <div className="adm-tabs">
        {TABS.map(([k, l]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {l}
          </button>
        ))}
      </div>
      {tab === 'messages' ? <Messages call={call} /> : <Manager key={tab} type={tab} call={call} />}
    </div>
  );
}