'use client';
import { useEffect, useRef, useState } from 'react';

const SUGGESTIONS = ['What is the FDE Talent Hunt deadline?', 'How does resume job matching work?', 'What is Alumnx?', 'Who won the cricket match yesterday?'];
const bar = (v, max, color) => (
  <div style={{ background: '#eee', borderRadius: 6, height: 14, flex: 1 }}>
    <div style={{ width: `${max ? Math.max(4, (v / max) * 100) : 0}%`, background: color, height: 14, borderRadius: 6 }} />
  </div>
);

export default function Page() {
  const [tab, setTab] = useState('chat');
  const [msgs, setMsgs] = useState([{ from: 'bot', text: 'Hi! I am the Alumnx agent. I answer only from the Alumnx Knowledge Base, and I can match your resume to jobs. Upload a resume or ask a question.' }]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const endRef = useRef(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, tab]);

  async function send(text) {
    const q = (text ?? input).trim(); if (!q || busy) return;
    setInput(''); setBusy(true);
    setMsgs(m => [...m, { from: 'me', text: q }]);
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ message: q }) });
      const j = await r.json();
      setMsgs(m => [...m, { from: 'bot', text: j.answer || j.error, id: j.id, cost: j.cost, sources: j.sources, declined: j.declined, mode: j.mode }]);
    } catch { setMsgs(m => [...m, { from: 'bot', text: 'Network error, try again.' }]); }
    setBusy(false);
  }

  async function upload(e) {
    const f = e.target.files?.[0]; if (!f) return;
    setBusy(true);
    setMsgs(m => [...m, { from: 'me', text: `📄 ${f.name}` }]);
    const fd = new FormData(); fd.append('resume', f);
    try {
      const r = await fetch('/api/resume', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok) setMsgs(m => [...m, { from: 'bot', text: j.error }]);
      else setMsgs(m => [...m, { from: 'bot', id: j.id, cost: j.cost, text: `Skills found: ${j.skills.join(', ') || 'none detected'} · Experience: ${j.years}y · Source: ${j.source}. Top matches:`, jobs: j.jobs }]);
    } catch { setMsgs(m => [...m, { from: 'bot', text: 'Upload failed.' }]); }
    setBusy(false); e.target.value = '';
  }

  async function feedback(id, fb, idx) {
    await fetch('/api/feedback', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id, feedback: fb }) });
    setMsgs(m => m.map((x, i) => i === idx ? { ...x, rated: fb } : x));
  }

  async function loadAnalytics() {
    setTab('analytics');
    const r = await fetch('/api/analytics'); setAnalytics(await r.json());
  }

  const section = (title, obj, color) => {
    const entries = Object.entries(obj || {}); const max = Math.max(1, ...entries.map(e => e[1]));
    return (<div style={{ background: '#fff', borderRadius: 12, padding: 16 }}>
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {entries.length ? entries.map(([k, v]) => (
        <div key={k} style={{ display: 'flex', gap: 10, alignItems: 'center', margin: '6px 0' }}>
          <span style={{ width: 130, fontSize: 13 }}>{k}</span>{bar(v, max, color)}<b>{v}</b>
        </div>)) : <p style={{ color: '#777' }}>No data yet</p>}
    </div>);
  };

  return (
    <main style={{ maxWidth: 980, margin: '0 auto', padding: 12 }}>
      <header style={{ background: '#075e54', color: '#fff', borderRadius: '12px 12px 0 0', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <div><b style={{ fontSize: 19 }}>Alumnx Agent</b><div style={{ fontSize: 12, opacity: .85 }}>online · KB-grounded · declines if unknown</div></div>
        <div>
          <button onClick={() => setTab('chat')} style={btn(tab === 'chat')}>💬 Chat</button>
          <button onClick={loadAnalytics} style={btn(tab === 'analytics')}>📊 Analytics</button>
        </div>
      </header>

      {tab === 'chat' ? (
        <section style={{ background: '#ece5dd', borderRadius: '0 0 12px 12px', padding: 14, minHeight: 520, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1 }}>
            {msgs.map((m, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: m.from === 'me' ? 'flex-end' : 'flex-start', margin: '8px 0' }}>
                <div style={{ maxWidth: '78%', background: m.from === 'me' ? '#dcf8c6' : '#fff', borderRadius: 10, padding: '9px 12px', boxShadow: '0 1px 1px rgba(0,0,0,.15)', fontSize: 14.5, lineHeight: 1.45 }}>
                  <div>{m.text}</div>
                  {m.declined && <div style={{ fontSize: 11, color: '#b45309', marginTop: 4 }}>⚠ Declined — not in Knowledge Base</div>}
                  {m.sources?.length > 0 && <div style={{ fontSize: 11, color: '#666', marginTop: 4 }}>Sources: {m.sources.map(s => `${s.title} (${s.score})`).join(' · ')}</div>}
                  {m.jobs?.map(j => (
                    <div key={j.id} style={{ border: '1px solid #e5e7eb', borderRadius: 10, padding: 10, marginTop: 8 }}>
                      <b>{j.title}</b> — {j.company} <span style={{ float: 'right', background: '#128c7e', color: '#fff', borderRadius: 12, padding: '1px 8px', fontSize: 12 }}>{j.score}% match</span>
                      <div style={{ fontSize: 12.5, color: '#555' }}>{j.location} · {j.type} · {j.salary}</div>
                      <div style={{ fontSize: 12.5 }}>{j.desc}</div>
                      <div style={{ fontSize: 12, color: '#128c7e' }}>✓ {j.matched.join(', ') || '—'}</div>
                      {j.missing.length > 0 && <div style={{ fontSize: 12, color: '#b45309' }}>Missing: {j.missing.join(', ')}</div>}
                      <div style={{ fontSize: 11.5, color: '#777' }}>{j.why}</div>
                    </div>
                  ))}
                  {m.cost && <div style={{ fontSize: 11, color: '#888', marginTop: 6 }}>🪙 {m.cost.totalTokens} tokens · ${m.cost.usd.toFixed(6)}{m.mode ? ` · ${m.mode}` : ''}</div>}
                  {m.id && (m.rated
                    ? <div style={{ fontSize: 12, marginTop: 6 }}>Thanks — rated {m.rated}</div>
                    : <div style={{ marginTop: 6, display: 'flex', gap: 6 }}>
                        {['Happy', 'Neutral', 'Not happy'].map(fb => (
                          <button key={fb} onClick={() => feedback(m.id, fb, i)} style={{ border: '1px solid #128c7e', color: '#075e54', background: '#fff', borderRadius: 14, padding: '2px 10px', cursor: 'pointer', fontSize: 12 }}>
                            {fb === 'Happy' ? '😊' : fb === 'Neutral' ? '😐' : '🙁'} {fb}
                          </button>))}
                      </div>)}
                </div>
              </div>
            ))}
            {busy && <div style={{ color: '#666', fontSize: 13 }}>typing…</div>}
            <div ref={endRef} />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '10px 0' }}>
            {SUGGESTIONS.map(s => <button key={s} onClick={() => send(s)} style={{ border: '1px solid #128c7e', background: '#fff', borderRadius: 16, padding: '4px 12px', cursor: 'pointer', fontSize: 12.5 }}>{s}</button>)}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <label style={{ background: '#fff', borderRadius: 24, padding: '10px 14px', cursor: 'pointer', fontSize: 14 }} title="Upload resume PDF/text">
              📎<input type="file" accept=".pdf,.txt,.md" hidden onChange={upload} />
            </label>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Type a message" style={{ flex: 1, border: 'none', borderRadius: 24, padding: '10px 16px', fontSize: 15, outline: 'none' }} />
            <button onClick={() => send()} disabled={busy} style={{ background: '#128c7e', color: '#fff', border: 'none', borderRadius: '50%', width: 44, height: 44, fontSize: 18, cursor: 'pointer' }}>➤</button>
          </div>
        </section>
      ) : (
        <section style={{ background: '#f7f7f7', borderRadius: '0 0 12px 12px', padding: 16 }}>
          {!analytics ? <p>Loading…</p> : <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12, marginBottom: 12 }}>
              {[['Conversations', analytics.conversations], ['Total tokens', analytics.totalTokens.toLocaleString()], ['Total cost (USD)', `$${analytics.totalUsd.toFixed(6)}`],
                ['Avg cost / chat', `$${(analytics.conversations ? analytics.totalUsd / analytics.conversations : 0).toFixed(6)}`]].map(([k, v]) => (
                <div key={k} style={{ background: '#fff', borderRadius: 12, padding: 16 }}><div style={{ color: '#777', fontSize: 12 }}>{k}</div><div style={{ fontSize: 24, fontWeight: 700 }}>{v}</div></div>
              ))}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 12 }}>
              {section('Question types', analytics.questionTypes, '#128c7e')}
              {section('Human feedback', analytics.humanFeedback, '#25d366')}
              {section('AI-detected sentiment', analytics.aiSentiment, '#34b7f1')}
              {section('Tokens by stage', analytics.stageTokens, '#f59e0b')}
            </div>
            <div style={{ background: '#fff', borderRadius: 12, padding: 16, marginTop: 12, overflowX: 'auto' }}>
              <h3 style={{ marginTop: 0 }}>Recent conversations</h3>
              <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
                <thead><tr>{['Time', 'Type', 'Feedback', 'Sentiment', 'Tokens', 'Cost $'].map(h => <th key={h} style={{ textAlign: 'left', padding: 6, borderBottom: '1px solid #eee' }}>{h}</th>)}</tr></thead>
                <tbody>{analytics.recent.map(r => (
                  <tr key={r.id}>{[new Date(r.ts).toLocaleTimeString(), r.type + (r.demo ? ' (demo seed)' : ''), r.feedback || '—', r.sentiment, r.totalTokens, r.usd.toFixed(6)]
                    .map((c, i) => <td key={i} style={{ padding: 6, borderBottom: '1px solid #f3f3f3' }}>{c}</td>)}</tr>
                ))}</tbody>
              </table>
              <p style={{ fontSize: 12, color: '#888' }}>Demo-seed rows keep the dashboard readable before real traffic. Store is in-memory per instance; swap lib/store.js for Postgres in production.</p>
            </div>
          </>}
        </section>
      )}
    </main>
  );
}
const btn = active => ({ background: active ? '#25d366' : 'transparent', color: '#fff', border: '1px solid rgba(255,255,255,.6)', borderRadius: 16, padding: '5px 14px', marginLeft: 8, cursor: 'pointer' });
