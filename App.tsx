import { useEffect, useState, FormEvent } from "react";
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail, signOut, User } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

type Role = "customer" | "business_owner" | "staff" | "admin";
type Profile = { name: string; email: string; role: Role };
type Mode = "login" | "register" | "reset";

const ROLE_LABEL: Record<Role, string> = { customer: "Customer", business_owner: "Business owner", staff: "Business staff", admin: "Administrator" };

function friendly(code: string): string {
  const m: Record<string, string> = {
    "auth/invalid-email": "That email address is not valid.",
    "auth/invalid-credential": "Email or password is wrong.",
    "auth/email-already-in-use": "An account with this email already exists. Log in instead.",
    "auth/weak-password": "Use a password with at least 6 characters.",
    "auth/network-request-failed": "No internet connection. Check it and try again.",
    "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
    "permission-denied": "Database rules blocked this. Check that the rules from the README are published.",
  };
  return m[code] || "Something went wrong. Please try again.";
}

function Logo() {
  return (
    <div className="brand">
      <div className="mark"><i /></div>
      <div><div className="word">QWIKO</div><div className="tag">Your Time, Our Priority.</div></div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>("login");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"customer" | "business_owner">("customer");

  async function loadProfile(u: User) {
    const snap = await getDoc(doc(db, "users", u.uid));
    setProfile(snap.exists() ? (snap.data() as Profile) : null);
  }

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      try { if (u) await loadProfile(u); else setProfile(null); } catch { setProfile(null); }
      setReady(true);
    });
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    try {
      if (mode === "register") {
        if (name.trim().length < 2) throw { code: "x", message: "Enter your full name." };
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await setDoc(doc(db, "users", cred.user.uid), { name: name.trim(), email: email.trim(), role, createdAt: serverTimestamp() });
        await loadProfile(cred.user);
      } else if (mode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setMsg({ ok: true, text: "Reset link sent. Check your inbox and spam folder." });
      }
    } catch (err: any) {
      setMsg({ ok: false, text: err.message && err.code === "x" ? err.message : friendly(err.code || "") });
    }
    setBusy(false);
  }

  if (!ready) return <div className="center"><Logo /><p className="muted">Loading…</p></div>;

  if (user) {
    return (
      <div className="page">
        <Logo />
        <div className="card">
          <h1>{profile ? `Welcome, ${profile.name}` : "Welcome"}</h1>
          <p className="muted">{profile ? `You are signed in as: ${ROLE_LABEL[profile.role]}.` : "Your profile could not be loaded. Log out and log in again."}</p>
          <p className="muted">{user.email}</p>
          <button className="btn alt" onClick={() => signOut(auth)}>Log out</button>
        </div>
        <p className="muted small">Stage 2 complete: accounts and roles work. Business registration comes in Stage 3.</p>
      </div>
    );
  }

  return (
    <div className="page">
      <Logo />
      <form className="card" onSubmit={submit}>
        <h1>{mode === "login" ? "Log in" : mode === "register" ? "Create your account" : "Reset password"}</h1>
        {mode === "register" && (
          <>
            <label>Full name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></label>
            <div className="seg" role="radiogroup" aria-label="Account type">
              <button type="button" className={role === "customer" ? "on" : ""} onClick={() => setRole("customer")}>I’m a customer</button>
              <button type="button" className={role === "business_owner" ? "on" : ""} onClick={() => setRole("business_owner")}>I own a business</button>
            </div>
          </>
        )}
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></label>
        {mode !== "reset" && (
          <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={6} required /></label>
        )}
        {msg && <p className={msg.ok ? "note ok" : "note err"} role="alert">{msg.text}</p>}
        <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "login" ? "Log in" : mode === "register" ? "Create account" : "Send reset link"}</button>
        <div className="links">
          {mode !== "login" && <button type="button" onClick={() => { setMode("login"); setMsg(null); }}>Back to log in</button>}
          {mode === "login" && <button type="button" onClick={() => { setMode("register"); setMsg(null); }}>Create account</button>}
          {mode === "login" && <button type="button" onClick={() => { setMode("reset"); setMsg(null); }}>Forgot password?</button>}
        </div>
      </form>
    </div>
  );
}
