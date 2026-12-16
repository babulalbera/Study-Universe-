"use client";
import { useActionState, useState } from "react";
import { deleteAccount, logoutAll } from "./actions";
import { logout } from "../actions";
import type { FormState } from "../types";
import type { FullProfile } from "./queries";

function Msg({ st }: { st: FormState }) {
  return (<>{st.error && <p role="alert" className="pd-warn">{st.error}</p>}{st.message && <p role="status" className="pd-ok">{st.message}</p>}</>);
}
function F({ label, name, err }: { label: string; name: string; err?: string }) {
  return (<label className="su-field"><span>{label}</span><input name={name} type="text" autoComplete="off" required />{err && <em role="alert">{err}</em>}</label>);
}

// Visitors Guest account par chalte hain (email/password nahi). Asli Google login sirf Admin ka hota hai.
export default function AccountSection({ p }: { p: FullProfile }) {
  const [del, delAct, delPend] = useActionState<FormState, FormData>(deleteAccount, {});
  const [confirmDel, setConfirmDel] = useState(false);
  const since = p.createdAt ? new Date(p.createdAt).toLocaleDateString("hi-IN") : "—";

  return (
    <div className="pd-plain">
      <div className="pd-kv">
        <span>Account</span><b>{p.isGuest ? "Guest (bina login)" : `${p.email} (${p.provider})`}</b>
        <span>Shuru hua</span><b>{since}</b>
      </div>
      {p.isGuest && (
        <p className="pd-dim">
          Tumhari Tasks, Results, Favorites aur Progress is Browser me save hote hain. Browser ka data/cookies clear karne par ya
          doosre phone/computer par ye data nahi dikhega.
        </p>
      )}

      <div className="pd-row">
        {!p.isGuest && (
          <>
            <form action={logout}><button type="submit" className="pbtn pbtn-ghost">Logout</button></form>
            <form action={logoutAll}><button type="submit" className="pbtn pbtn-ghost">Sab Devices se Logout</button></form>
          </>
        )}
        <a className="pbtn pbtn-ghost" href="/api/account/export" download>⬇️ Mera Data Download</a>
      </div>

      <details className="pd-edit pd-danger"><summary>⚠️ Mera saara data hamesha ke liye hatao</summary>
        <p className="pd-warn">Ye wapas nahi hoga. Tumhara Profile, Photo, Tasks, Test Results, Goals, Bookmarks aur Reports sab hat jayenge.</p>
        {!confirmDel ? (
          <button type="button" className="pbtn pbtn-ghost" onClick={() => setConfirmDel(true)}>Main samajh gaya, aage badho</button>
        ) : (
          <form action={delAct} className="pd-form" noValidate>
            <F label="Confirm ke liye DELETE likho (bade akshar)" name="confirm" err={del.fieldErrors?.confirm} />
            <button type="submit" className="pbtn pbtn-gold" disabled={delPend}>{delPend ? "Hat raha hai…" : "Data delete karo"}</button><Msg st={del} />
          </form>
        )}
      </details>
      <p className="pd-dim">Privacy: tumhara data sirf tumhe dikhta hai (doosre Users ko nahi). Website mein koi public profile ya leaderboard nahi hai.</p>
    </div>
  );
}
