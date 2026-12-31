import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { boardStorageKey } from '@data/consultation';
import { starter, sanitizeBoards, fromRows, toRows } from '@library/idea-boards';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const client = url && key ? createClient(url, key, { auth: { detectSessionInUrl: false } }) : null;

async function fetchBoards(owner) {
  const rows = [];
  for (;;) {
    const { data, error } = await client.from('idea_pins').select('board_id,title,post_id')
      .eq('owner_id', owner).order('board_id').order('post_id').range(rows.length, rows.length + 499);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) return fromRows(rows);
  }
}

export function useIdeaBoards(enabled = true) {
  const [guest, setGuest] = useState([starter]);
  const [remote, setRemote] = useState(null);
  const [user, setUser] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [writeError, setWriteError] = useState('');
  const [version, setVersion] = useState(0);
  const epoch = useRef({});
  const owner = user?.id;
  const boards = owner ? (remote || [starter]) : guest;
  useEffect(() => {
    if (!enabled) return;
    function read(event) {
      if (event && event.key !== boardStorageKey && event.key !== null) return;
      try { setGuest(sanitizeBoards(JSON.parse(localStorage.getItem(boardStorageKey)))); }
      catch { setError('Browser storage unavailable. Guest ideas will last only for this visit.'); }
    }
    read();
    window.addEventListener('storage', read);
    const listener = client?.auth.onAuthStateChange((event, session) => {
      if (epoch.current.owner !== session?.user?.id) {
        epoch.current = { owner: session?.user?.id };
        setRemote(null);
        setBusy(false);
        setWriteError('');
        setError('');
      }
      setUser(session?.user || null);
      setLoaded(true);
    });
    if (!client) setLoaded(true);
    return () => {
      window.removeEventListener('storage', read);
      listener?.data.subscription.unsubscribe();
    };
  }, [enabled]);

  useEffect(() => {
    if (!owner || busy || !enabled) return;
    let active = true, pending = false;
    const identity = epoch.current;
    async function refresh() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const next = await fetchBoards(owner);
        if (active && identity === epoch.current) { setRemote(next); setError(''); }
      } catch {
        if (active && identity === epoch.current) setError('Could not refresh your saved ideas. Check your connection and retry.');
      } finally { pending = false; }
    }
    refresh();
    const timer = setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [owner, busy, version, enabled]);

  const ready = loaded && !busy && (!owner || !!remote);
  async function change(board, postId = '', importing = false) {
    if (!ready) return false;
    const remove = board.postIds.includes(postId);
    if (!owner) {
      const next = !postId ? [...guest, board] : guest.map(b => b.id !== board.id ? b : { ...b,
        postIds: remove ? b.postIds.filter(id => id !== postId) : [...b.postIds, postId] });
      setGuest(next);
      try { localStorage.setItem(boardStorageKey, JSON.stringify(next)); }
      catch { setError('Your ideas will last for this visit only. Browser storage is unavailable.'); }
      return true;
    }
    const identity = epoch.current;
    setBusy(true);
    setWriteError('');
    try {
      const table = client.from('idea_pins');
      const row = { owner_id: owner, board_id: board.id, title: board.title, post_id: postId };
      const result = remove ? await table.delete().match(row)
        : await table.upsert(importing ? toRows(guest, owner) : row, { ignoreDuplicates: true });
      if (result.error) throw result.error;
      const next = await fetchBoards(owner);
      if (identity !== epoch.current) return false;
      setRemote(next);
      setError('');
      if (importing) {
        localStorage.removeItem(boardStorageKey);
        setGuest([starter]);
      }
      return true;
    } catch {
      if (identity === epoch.current) setWriteError('Could not confirm this change. Refresh your boards and try again.');
      return false;
    } finally {
      if (identity === epoch.current) setBusy(false);
    }
  }
  return { boards, ready, user, busy, error: writeError || error, change, retry: () => { setWriteError(''); setVersion(v => v + 1); },
    hasGuest: guest.some(b => b.postIds.length || b.id !== starter.id) };
}

export default function BoardAccess({ state }) {
  const { user, error, retry, ready, busy, change, hasGuest } = state;
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [message, setMessage] = useState('');
  async function authenticate(event) {
    event.preventDefault();
    setWaiting(true);
    setMessage('');
    try {
      const result = user ? await client.auth.signOut({ scope: 'local' }) : sent
        ? await client.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' })
        : await client.auth.signInWithOtp({ email: email.trim() });
      if (result.error) throw result.error;
      setCode('');
      setSent(!sent && !user);
      if (sent || user) setEmail('');
    } catch {
      setMessage(user ? 'Sign out failed. Please retry.' : sent ? 'Check the code or request a new one.' : 'Could not send a code. Check your email address and try again in a minute.');
    } finally { setWaiting(false); }
  }
  return <div className="board-access">
    {!client ? <p>Ideas are saved in this browser on this device.</p> : user ? <>
      <p>Signed in as {user.email}</p>
      <button type="button" disabled={waiting || busy} onClick={authenticate}>Sign out</button>
      {hasGuest && <button type="button" disabled={!ready} onClick={() => change(starter, '', true)}>Move this browser’s saved ideas to my account</button>}
    </> : <details>
      <summary>Save ideas across devices</summary>
      <p>{sent ? 'Enter the one-time code sent to ' + email + '.' : 'Use the same email on your phone and computer. No password needed.'}</p>
      <form onSubmit={authenticate}>
        {sent ? <input aria-label="Email verification code" autoComplete="one-time-code" inputMode="numeric" required pattern="[0-9]{6,10}" value={code} onChange={e => setCode(e.target.value)} placeholder="Email code" />
          : <input aria-label="Email address" type="email" autoComplete="email" required placeholder="Your email address" value={email} onChange={e => setEmail(e.target.value)} />}
        <button disabled={waiting}>{waiting ? 'Please wait…' : sent ? 'Verify code' : 'Email me a code'}</button>
        {sent && <button type="button" disabled={waiting} onClick={() => { setSent(false); setCode(''); setMessage(''); }}>Start over</button>}
      </form>
    </details>}
    <div role="status">{message || error} {error && user && <button type="button" onClick={retry}>Refresh boards</button>}</div>
  </div>;
}
