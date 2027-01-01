'use client';
import { useEffect, useRef, useState } from 'react';
import { DEFAULT_MODEL, MODELS, type ModelId } from '@/lib/models';

type Message = { role: 'user' | 'assistant'; content: string };
type ModelReply = { model: ModelId; text: string; error?: string };

async function streamAnswer(model: ModelId, messages: Message[], onText: (text: string) => void) {
  const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ model, messages }) });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  if (!response.body) throw new Error('Streaming is not supported by this response.');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop() || '';
    for (const event of events) {
      for (const line of event.split('\n')) {
        if (!line.startsWith('data: ')) continue;
        const payload = line.slice(6).trim();
        if (payload === '[DONE]') continue;
        try {
          const json = JSON.parse(payload);
          const delta = json.choices?.[0]?.delta?.content;
          if (typeof delta === 'string') { full += delta; onText(full); }
          if (json.error?.message) throw new Error(json.error.message);
        } catch (error) {
          if (error instanceof SyntaxError) continue;
          throw error;
        }
      }
    }
  }
  return full;
}

export default function Home() {
  const [model, setModel] = useState<ModelId>(DEFAULT_MODEL);
  const [compare, setCompare] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [replies, setReplies] = useState<ModelReply[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, replies]);

  async function send() {
    const prompt = input.trim();
    if (!prompt || busy) return;
    const next: Message[] = [...messages, { role: 'user', content: prompt }];
    setMessages(next); setInput(''); setReplies([]); setError(''); setBusy(true);
    const chosen = compare ? [model, (MODELS.find((m) => m.id !== model)?.id || DEFAULT_MODEL)] as ModelId[] : [model];
    setReplies(chosen.map((id) => ({ model: id, text: '' })));
    try {
      const answers = await Promise.all(chosen.map(async (id) => {
        const answer = await streamAnswer(id, next, (text) => setReplies((old) => old.map((r) => r.model === id ? { ...r, text } : r)));
        setReplies((old) => old.map((r) => r.model === id ? { ...r, text: answer } : r));
        return answer;
      }));
      if (answers[0]) setMessages([...next, { role: 'assistant', content: answers[0] }]);
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); }
    finally { setBusy(false); }
  }

  function newChat() { setMessages([]); setReplies([]); setError(''); setInput(''); }
  const activeModel = MODELS.find((m) => m.id === model)!;

  return <main className="min-h-screen bg-[#080b12] text-slate-100">
    <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between border-b border-white/10 py-5">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-lg font-black text-white">C</div><div><div className="text-lg font-bold tracking-wide">CXSTON <span className="text-violet-400">AI</span></div><div className="text-xs text-slate-500">Your AI workspace</div></div></div>
        <button onClick={newChat} className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-300 hover:bg-white/5">＋ New chat</button>
      </header>

      <section className="flex flex-1 flex-col py-8">
        {messages.length === 0 ? <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center pb-10 text-center">
          <div className="mb-5 rounded-full border border-violet-400/20 bg-violet-400/10 px-4 py-2 text-xs font-semibold tracking-widest text-violet-300">MULTI-MODEL AI STUDIO</div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">Think bigger with <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">CXSTON AI.</span></h1>
          <p className="mt-5 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">Ask questions, create ideas, write code and compare answers from different AI models in one place.</p>
          <div className="mt-8 grid w-full gap-3 text-left sm:grid-cols-3">{['Explain a difficult topic simply','Help me build a website','Write a professional business plan'].map((s) => <button key={s} onClick={() => setInput(s)} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-300 transition hover:border-violet-400/40 hover:bg-white/[0.06]">{s}<span className="mt-3 block text-violet-300">↗</span></button>)}</div>
        </div> : <div className="mx-auto w-full max-w-4xl flex-1 space-y-6">
          {messages.map((m, i) => <div key={i} className="flex justify-end"><div className="max-w-[90%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-violet-600 px-5 py-3 text-sm leading-7">{m.content}</div></div>)}
          <div className={`grid gap-4 ${replies.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
            {replies.map((r) => <article key={r.model} className="rounded-2xl border border-white/10 bg-[#101522] p-5"><div className="mb-3 flex items-center justify-between border-b border-white/10 pb-3"><span className="text-xs font-semibold text-cyan-300">{MODELS.find((m) => m.id === r.model)?.name}</span><span className="text-[10px] text-slate-500">AI RESPONSE</span></div><div className="whitespace-pre-wrap text-sm leading-7 text-slate-200">{r.text || (busy ? 'Thinking…' : '')}</div></article>)}
          </div>
          {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>}
        </div>}
        <div ref={bottom} />
        <div className="mx-auto mt-6 w-full max-w-3xl">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <label className="text-xs text-slate-500">AI MODEL</label>
            <select value={model} onChange={(e) => setModel(e.target.value as ModelId)} className="max-w-full rounded-lg border border-white/10 bg-[#111827] px-3 py-2 text-xs text-slate-200 outline-none focus:border-violet-400">{MODELS.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.provider}</option>)}</select>
            <label className="ml-auto flex cursor-pointer items-center gap-2 text-xs text-slate-400"><input type="checkbox" checked={compare} onChange={(e) => setCompare(e.target.checked)} className="accent-violet-500"/> Compare two models</label>
          </div>
          <div className="rounded-2xl border border-white/15 bg-[#111827] p-3 shadow-2xl shadow-black/30 focus-within:border-violet-400/50">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} placeholder="Message CXSTON AI…" rows={3} className="w-full resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-600" />
            <div className="flex items-center justify-between"><span className="pl-2 text-[11px] text-slate-600">Enter to send · Shift + Enter for new line</span><button disabled={busy || !input.trim()} onClick={() => void send()} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40">{busy ? 'Working…' : 'Send ↗'}</button></div>
          </div>
          <p className="mt-3 text-center text-[11px] text-slate-600">AI can make mistakes. Check important information. Model usage may incur API charges.</p>
        </div>
      </section>
      <footer className="border-t border-white/10 py-4 text-center text-[11px] text-slate-600">© {new Date().getFullYear()} CXSTON AI · Built for curious minds</footer>
    </div>
  </main>;
}
