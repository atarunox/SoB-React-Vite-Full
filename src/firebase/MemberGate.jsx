import React, { useEffect, useState } from 'react';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { doc, getDocFromServer } from 'firebase/firestore';
import { app, db } from './firebaseConfig';

let pending;
async function identify() {
  const auth = getAuth(app);
  await auth.authStateReady();
  return auth.currentUser || (await signInAnonymously(auth)).user;
}

export default function MemberGate({ children }) {
  const [allowed, setAllowed] = useState(false);
  const [uid, setUid] = useState('');
  const [message, setMessage] = useState('Checking posse access…');
  useEffect(() => {
    let active = true;
    async function check() {
      try {
        const user = await (pending ??= identify());
        if (!active) return;
        setUid(user.uid);
        const member = await getDocFromServer(doc(db, 'members', user.uid));
        if (!active) return;
        if (member.exists()) setAllowed(true);
        else setMessage('Ask your posse administrator to approve this device, then retry.');
      } catch (error) {
        if (active) setMessage('Cannot verify access. Check your connection and Firebase setup. ' + (error.code || ''));
      }
    }
    check();
    return () => { active = false; };
  }, []);
  if (allowed) return children;
  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-xl font-bold">Posse access</h1>
      <p role="status" className="my-3">{message}</p>
      {uid && <p className="mb-4 break-all">Device UID <code>{uid}</code></p>}
      <button className="btn" onClick={() => window.location.reload()}>Retry</button>
    </main>
  );
}
