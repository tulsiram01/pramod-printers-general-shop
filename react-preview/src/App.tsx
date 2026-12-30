import type { Session } from "@supabase/supabase-js";
import { useEffect, useState, type FormEvent } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import { CATEGORIES, imageUrl, normalizeCategory, type Design } from "./types";
import "./styles.css";
import { Records } from "./cms/Records";
import { Blog } from "./cms/Blog";
const logo = "../assets/logo.png";
function Admin() {
  const [section, setSection] = useState("Requests");
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [designs, setDesigns] = useState<Design[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState("शादी कार्ड");
  const [url, setUrl] = useState("");
  const [desc, setDesc] = useState("");
  const [published, setPublished] = useState(true);
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("designs")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    else setDesigns((data ?? []) as Design[]);
  };
  useEffect(() => {
    const client = supabase;
    if (!client) {
      setChecking(false);
      return;
    }
    let revision = 0;
    let verifiedUser: string | undefined;
    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, next) => {
      const rev = ++revision;
      if (!next) {
        verifiedUser = undefined;
        setSession(null);
        setChecking(false);
        setDesigns([]);
        return;
      }
      // A token refresh or return from the image picker must not unmount the editor.
      if (verifiedUser !== next.user.id) setChecking(true);
      // Wait for the Auth callback to release its lock before querying membership.
      setTimeout(async () => {
        if (rev !== revision) return;
        const { data, error } = await client.rpc("is_admin");
        if (rev !== revision) return;
        if (error || data !== true) {
          setSession(null);
          setError("इस खाते की Admin अनुमति की पुष्टि नहीं हुई।");
          await client.auth.signOut();
        } else {
          verifiedUser = next.user.id;
          setSession(next);
        }
        if (rev === revision) setChecking(false);
      }, 0);
    });
    return () => {
      revision++;
      subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    if (session) void refresh();
  }, [session]);
  const login = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setPassword("");
    if (error) setError("Login नहीं हो पाया। ईमेल और पासवर्ड जाँचें।");
    setBusy(false);
  };
  const reset = () => {
    setEditing(null);
    setTitle("");
    setCat("शादी कार्ड");
    setUrl("");
    setDesc("");
    setPublished(true);
  };
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const payload = {
      title,
      category: cat,
      image_url: url,
      description: desc,
      is_published: published,
    };
    const result = editing
      ? await supabase.from("designs").update(payload).eq("id", editing)
      : await supabase.from("designs").insert(payload);
    if (result.error) setError(result.error.message);
    else {
      setMessage("Design सुरक्षित कर दिया गया।");
      reset();
      await refresh();
    }
    setBusy(false);
  };
  const edit = (d: Design) => {
    setEditing(d.id);
    setTitle(d.title);
    setCat(normalizeCategory(d.category));
    setUrl(d.image_url);
    setDesc(d.description ?? "");
    setPublished(d.is_published);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const remove = async (id: string) => {
    if (!supabase || !window.confirm("क्या आप इस design को delete करना चाहते हैं?"))
      return;
    const { error } = await supabase.from("designs").delete().eq("id", id);
    if (error) setError(error.message);
    else {
      setMessage("Design delete कर दिया गया।");
      await refresh();
    }
  };
  if (checking)
    return (
      <div className="admin-shell">
        <div className="admin-card">Session जाँच रहे हैं…</div>
      </div>
    );
  if (!session)
    return (
      <div className="admin-shell">
        <form className="admin-card" onSubmit={login}>
          <Link to="/" className="back-link">
            ← वेबसाइट पर वापस जाएँ
          </Link>
          <img className="admin-logo" src={logo} alt="Pramod Printers" />
          <span className="eyebrow">PRAMOD PRINTERS</span>
          <h1>Admin Login</h1>
          <p>अपने designs को सुरक्षित रूप से manage करें।</p>
          {error && <div className="alert error">{error}</div>}
          {!isSupabaseConfigured && (
            <div className="alert error">
              Supabase configuration उपलब्ध नहीं है।
            </div>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button
            className="btn btn-primary full"
            disabled={busy || !isSupabaseConfigured}
          >
            {busy ? "Login हो रहा है…" : "Login करें"}
          </button>
        </form>
      </div>
    );
  return (
    <div className="admin-shell">
      <div className="admin-dashboard">
        <div className="admin-top">
          <div>
            <Link to="/" className="back-link">
              ← Website
            </Link>
            <h1>Admin panel</h1>
            <a href="#/blog">View blog</a>
          </div>
          <button
            className="btn btn-outline-dark"
            onClick={async () => {
              await supabase?.auth.signOut();
              navigate("/admin");
            }}
          >
            Logout
          </button>
        </div>
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
        <div className="cms">
          <div className="cm-tabs">
            {["Requests", "Blog posts", "Designs"].map((key) => (
              <button
                key={key}
                aria-pressed={key === section}
                onClick={() => {
                  if (
                    key !== section &&
                    (!document.querySelector(
                      ".cm-sheet input:not([type=search])",
                    ) ||
                      confirm(
                        "Leave this editor? Unsaved changes will be lost.",
                      ))
                  )
                    setSection(key);
                }}
              >
                {key}
              </button>
            ))}
          </div>
        </div>
        {section === "Requests" ? (
          <Records />
        ) : section === "Blog posts" ? (
          <Blog admin home="#/" />
        ) : (
          <>
            <div className="admin-stats">
              <div>
                <small>Total Designs</small>
                <b>{designs.length}</b>
              </div>
              <div>
                <small>Published</small>
                <b>{designs.filter((d) => d.is_published).length}</b>
              </div>
              <div>
                <small>Hidden</small>
                <b>{designs.filter((d) => !d.is_published).length}</b>
              </div>
            </div>
            <form className="editor-card" onSubmit={save}>
              <h2>{editing ? "Design Edit करें" : "नया Design जोड़ें"}</h2>
              <div className="form-grid">
                <label>
                  Category
                  <select value={cat} onChange={(e) => setCat(e.target.value)}>
                    {CATEGORIES.filter((c) => c !== "सभी").map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Title
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </label>
                <label className="wide">
                  Image URL
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://..."
                    required
                  />
                </label>
                <label className="wide">
                  Description
                  <textarea
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    rows={3}
                  />
                </label>
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={published}
                    onChange={(e) => setPublished(e.target.checked)}
                  />{" "}
                  Published
                </label>
              </div>
              <div className="editor-actions">
                <button className="btn btn-primary" disabled={busy}>
                  {busy ? "Saving…" : editing ? "Update Design" : "Save Design"}
                </button>
                {editing && (
                  <button
                    type="button"
                    className="btn btn-outline-dark"
                    onClick={reset}
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
            <section className="admin-list">
              <div className="list-heading">
                <h2>Gallery Designs</h2>
                <button
                  className="btn btn-outline-dark"
                  onClick={() => void refresh()}
                >
                  Refresh
                </button>
              </div>
              {designs.map((d) => (
                <article className="admin-design" key={d.id}>
                  <img src={imageUrl(d.image_url)} alt="" />
                  <div className="admin-design-info">
                    <b>{d.title}</b>
                    <small>
                      {normalizeCategory(d.category)} ·{" "}
                      {d.is_published ? "Published" : "Hidden"}
                    </small>
                  </div>
                  <button onClick={() => edit(d)} className="small-action">
                    Edit
                  </button>
                  <button
                    onClick={() => void remove(d.id)}
                    className="small-action danger"
                  >
                    Delete
                  </button>
                </article>
              ))}
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/admin" element={<Admin />} />
    </Routes>
  );
}
