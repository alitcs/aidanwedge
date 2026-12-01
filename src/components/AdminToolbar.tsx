import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

export default function AdminToolbar() {
  const { isAdmin, logout } = useAuth();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  if (!isAdmin) return null;

  return (
    <aside className="admin-toolbar" aria-label="Administrator controls">
      <span>Admin mode</span>
      <Link to="/admin">Account</Link>
      <button disabled={busy} onClick={async () => {
        setBusy(true);
        try { await logout(); } catch { navigate("/admin"); } finally { setBusy(false); }
      }}>{busy ? "Signing out…" : "Sign out"}</button>
    </aside>
  );
}
