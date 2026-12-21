"use client";

import React, { useEffect, useState } from "react";

interface MaskedFirebaseUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  disabled: boolean;
  emailVerified: boolean;
  lastSignIn: string;
}

export default function AdminUsersPage() {
  const [configured, setConfigured] = useState(true);
  const [users, setUsers] = useState<MaskedFirebaseUser[]>([]);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const json = await res.json();
      setConfigured(Boolean(json.configured));
      setUsers(json.users || []);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users").then(async (res) => {
      if (!active || !res.ok) return;
      const json = await res.json();
      setConfigured(Boolean(json.configured));
      setUsers(json.users || []);
    });
    return () => {
      active = false;
    };
  }, []);

  async function moderate(uid: string, action: "DISABLE" | "ENABLE" | "REVOKE_SESSIONS") {
    setMsg(null);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ uid, action }),
    });
    const json = await res.json();
    if (res.ok) {
      setMsg(`Action ${action} executed for user ${uid.slice(0, 8)}...`);
      await load();
    } else {
      setMsg(json.error || "Action failed.");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-obsidian">
          Customer Accounts
        </h1>
        <p className="text-xs text-muted">
          Privacy-masked Firebase Authentication roster with session revocation and account
          moderation.
        </p>
      </div>

      {!configured && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Firebase Admin SDK is not configured on the server yet.
        </div>
      )}

      {msg && (
        <div className="rounded-2xl border border-emerald/25 bg-emerald/10 px-4 py-2.5 text-xs font-semibold text-obsidian">
          {msg}
        </div>
      )}

      <div className="overflow-x-auto rounded-3xl border border-border bg-pure">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-border bg-ivory/50 uppercase text-muted font-bold">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Masked Email</th>
              <th className="p-4">Status</th>
              <th className="p-4">Last Sign-In</th>
              <th className="p-4 text-right">Moderation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center text-muted">
                  No Firebase users listed.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.uid}>
                  <td className="p-4">
                    <p className="font-bold text-obsidian">{u.displayName || "Shopper"}</p>
                    <p className="font-mono text-[10px] text-muted">{u.uid}</p>
                  </td>
                  <td className="p-4 font-mono">{u.email || "—"}</td>
                  <td className="p-4">
                    {u.disabled ? "Disabled" : u.emailVerified ? "Verified" : "Active"}
                  </td>
                  <td className="p-4 text-muted">{u.lastSignIn || "—"}</td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => moderate(u.uid, "REVOKE_SESSIONS")}
                      className="rounded-lg border border-border px-2.5 py-1 font-semibold hover:border-obsidian cursor-pointer"
                    >
                      Revoke Tokens
                    </button>
                    <button
                      type="button"
                      onClick={() => moderate(u.uid, u.disabled ? "ENABLE" : "DISABLE")}
                      className="rounded-lg border border-border px-2.5 py-1 font-semibold hover:border-red-600 cursor-pointer"
                    >
                      {u.disabled ? "Enable" : "Disable"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
