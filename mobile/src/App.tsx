import DeveloperPortfolio from "./DeveloperPortfolio";
import {
  AdminOverview,
  Records,
  RequestForm,
  ServiceCatalog,
  modules,
} from "./Management";
import InfoPage from "./InfoPage";
import UpdateChecker from "./UpdateChecker";
import { App as NativeApp } from "@capacitor/app";
import { useLocation, Navigate } from "react-router-dom";
import { PushNotifications } from "@capacitor/push-notifications";
import {
  Camera as NativeCamera,
  CameraResultType,
  CameraSource,
} from "@capacitor/camera";
import { SplashScreen } from "@capacitor/splash-screen";
import { Capacitor } from "@capacitor/core";
import { useEffect, useState, type FormEvent } from "react";
import { Link, Route, Routes, useNavigate } from "react-router-dom";
import { supabase, isSupabaseConfigured } from "./lib/supabase";
import { CATEGORIES, imageUrl, normalizeCategory, type Design } from "./types";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Camera,
  CheckCircle2,
  FileText,
  Fingerprint,
  Heart,
  Menu,
  MessageCircle,
  Printer,
  ShieldCheck,
  X,
} from "lucide-react";

import Storefront from "./Storefront";
import { Records as StudioInbox } from "./cms/Records";
import { Blog } from "./cms/Blog";
const logo = "./logo.png";

function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="brand" to="/" onClick={close}>
          <img src={logo} alt="Pramod Printers" />
          <span>
            प्रमोद प्रिंटर्स<small>जनरल शॉप</small>
          </span>
        </Link>
        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "nav-links open" : "nav-links"}>
          {[
            ["सेवाएँ", "#services"],
            ["निमंत्रण कार्ड", "#gallery"],
            ["ऑनलाइन फॉर्म", "#forms"],
            ["हमारे बारे में", "#about"],
            ["Developer", "#developer"],
            ["Blog", "#blog"],
            ["Admin", "#admin"],
            ["संपर्क", "#contact"],
          ].map(([label, href]) => (
            <Link key={href} to={href.replace("#", "/")} onClick={close}>
              {label}
            </Link>
          ))}
          <Link className="nav-cta" to="/contact" onClick={close}>
            <MessageCircle size={16} /> Contact us
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <div className="footer-brand">
            <img src={logo} alt="" />
            <b>प्रमोद प्रिंटर्स</b>
          </div>
          <p>डिजिटल सेवाएँ, ऑनलाइन आवेदन और आकर्षक प्रिंटिंग समाधान — एक ही जगह।</p>
        </div>
        <div>
          <h4>त्वरित लिंक</h4>
          <Link to="/services">हमारी सेवाएँ</Link>
          <Link to="/gallery">निमंत्रण कार्ड</Link>
          <Link to="/contact">संपर्क करें</Link>
        </div>
        <div>
          <h4>सहायता</h4>
          <Link to="/forms">ऑनलाइन फॉर्म</Link>
          <Link to="/about">हमारे बारे में</Link>
          <Link to="/order">Custom Order</Link>
          <Link to="/developer">Developer</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
        <div>
          <h4>संपर्क</h4>
          <Link to="/contact">
            <MessageCircle size={15} /> संदेश भेजें
          </Link>
        </div>
      </div>
      <div className="copyright">
        © {new Date().getFullYear()} प्रमोद प्रिंटर्स – जनरल शॉप. सर्वाधिकार सुरक्षित।
      </div>
    </footer>
  );
}

function Home({ page }: { page: string }) {
  const [pushStatus, setPushStatus] = useState("");
  const enablePush = async () => {
    try {
      if (!Capacitor.isNativePlatform())
        throw new Error("Android app required");
      const permission = await PushNotifications.requestPermissions();
      if (permission.receive !== "granted")
        throw new Error("Notification permission denied");
      await PushNotifications.register();
      setPushStatus("Registration requested");
    } catch (e) {
      setPushStatus(e instanceof Error ? e.message : "Registration failed");
    }
  };
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handles = [
      PushNotifications.addListener("registration", () =>
        setPushStatus("Device registered"),
      ),
      PushNotifications.addListener("registrationError", () =>
        setPushStatus("Registration failed; check Firebase setup"),
      ),
    ];
    return () => {
      void Promise.all(handles).then((xs) =>
        xs.forEach((x) => void x.remove()),
      );
    };
  }, []);
  const services = [
    {
      icon: FileText,
      title: "ऑनलाइन फॉर्म",
      desc: "सरकारी व निजी नौकरियों, छात्रवृत्ति और प्रवेश परीक्षाओं के आवेदन में सहायता।",
      href: "#forms",
    },
    {
      icon: Fingerprint,
      title: "AEPS / फिंगरप्रिंट",
      desc: "अधिकृत AEPS नेटवर्क के माध्यम से बैंकिंग सहायता।",
      href: "#aeps",
    },
    {
      icon: Heart,
      title: "शादी कार्ड",
      desc: "प्रीमियम विवाह निमंत्रण कार्ड डिजाइन और प्रिंटिंग।",
      href: "#gallery",
    },
    {
      icon: BookOpen,
      title: "भागवत कार्ड",
      desc: "धार्मिक आयोजनों के लिए सुंदर निमंत्रण पत्र।",
      href: "#gallery",
    },
    {
      icon: Printer,
      title: "प्रिंटिंग सेवाएँ",
      desc: "कलर प्रिंट, फोटोकॉपी, स्कैनिंग और स्टेशनरी।",
      href: "#contact",
    },
    {
      icon: Camera,
      title: "डिजिटल डिजाइन",
      desc: "आपकी जरूरत के अनुसार आकर्षक डिजाइन और क्रिएटिव कार्य।",
      href: "#contact",
    },
  ];
  return (
    <>
      <Header />
      <main className="mobile-page">
        {page === "services" && (
          <section className="section" id="services">
            <div className="section-heading">
              <span className="eyebrow">WHAT WE DO</span>
              <h2>हमारी प्रमुख सेवाएँ</h2>
              <p>आपकी आवश्यकता के अनुसार सभी डिजिटल एवं प्रिंटिंग समाधान।</p>
            </div>
            <div className="service-grid">
              {services.map(({ icon: Icon, ...s }) => (
                <Link
                  className="service-card"
                  to={s.href.replace("#", "/")}
                  key={s.title}
                >
                  <span className="service-icon">
                    <Icon />
                  </span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <span className="learn-more">
                    जानकारी लें <ArrowRight size={15} />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
        {page === "forms" && (
          <section className="split-section" id="forms">
            <div>
              <span className="eyebrow">DIGITAL HELP DESK</span>
              <h2>ऑनलाइन फॉर्म और डिजिटल सेवाएँ</h2>
              <p>
                सरकारी एवं निजी भर्ती, छात्रवृत्ति, प्रवेश परीक्षा, प्रमाण पत्र और विभिन्न
                ऑनलाइन आवेदन के लिए सहायता प्राप्त करें।
              </p>
              <Link className="btn btn-primary" to="/contact">
                संदेश भेजें <ArrowRight size={16} />
              </Link>
            </div>
            <div className="help-list">
              <div>
                <FileText />
                <span>
                  <b>परीक्षा एवं छात्रवृत्ति</b>
                  <small>स्कूल, कॉलेज और प्रतियोगी परीक्षाएँ</small>
                </span>
              </div>
              <div>
                <BadgeCheck />
                <span>
                  <b>सरकारी व निजी भर्ती</b>
                  <small>ऑनलाइन आवेदन में सहायता</small>
                </span>
              </div>
              <div>
                <ShieldCheck />
                <span>
                  <b>योजना एवं प्रमाण पत्र</b>
                  <small>विभिन्न डिजिटल सेवाएँ</small>
                </span>
              </div>
            </div>
          </section>
        )}
        {page === "aeps" && (
          <section className="section aeps-section" id="aeps">
            <div className="section-heading">
              <span className="eyebrow">BANKING ASSISTANCE</span>
              <h2>AEPS / फिंगरप्रिंट बैंकिंग सहायता</h2>
              <p>
                अधिकृत AEPS सेवा प्रदाता के माध्यम से उपलब्ध सेवाओं की जानकारी के लिए दुकान
                से संपर्क करें।
              </p>
            </div>
            <div className="aeps-pills">
              <span>नकद निकासी</span>
              <span>बैलेंस पूछताछ</span>
              <span>मिनी स्टेटमेंट</span>
              <span>मनी ट्रांसफर सहायता</span>
            </div>
            <p className="disclaimer">
              यह वेबसाइट स्वयं biometric transaction process नहीं करती और न ही किसी
              प्रकार का बैंक/बायोमेट्रिक डेटा स्टोर करती है।
            </p>
          </section>
        )}
        {page === "about" && (
          <section className="section about-section" id="about">
            <div className="section-heading">
              <span className="eyebrow">ABOUT OUR SHOP</span>
              <h2>हमारे बारे में</h2>
              <p>
                <b>प्रमोद प्रिंटर्स – जनरल शॉप</b> आपकी स्थानीय डिजिटल और प्रिंटिंग सेवा
                है। हमारा उद्देश्य आपको त्वरित, सुगम और उचित मूल्य पर गुणवत्तापूर्ण सेवा देना
                है।
              </p>
            </div>
            <div className="value-grid">
              <div>
                <Printer />
                <b>गुणवत्तापूर्ण प्रिंटिंग</b>
              </div>
              <div>
                <Heart />
                <b>आकर्षक कार्ड डिजाइन</b>
              </div>
              <div>
                <MessageCircle />
                <b>संदेश से सहायता</b>
              </div>
              <div>
                <CheckCircle2 />
                <b>एक ही जगह अनेक सेवाएँ</b>
              </div>
            </div>
          </section>
        )}

        {page === "about" && (
          <div className="pp-panel">
            <button
              className="btn btn-primary"
              onClick={() => void enablePush()}
            >
              Enable notifications
            </button>
            <p role="status">{pushStatus}</p>
          </div>
        )}
        {page === "services" && <ServiceCatalog />}
        {page === "forms" && <RequestForm table="form_requests" />}
        {["privacy", "terms"].includes(page) && <InfoPage page={page} />}
      </main>
      <Footer />
      <nav className="mobile-tabs" aria-label="Main navigation">
        <Link to="/">Home</Link>
        <Link to="/services">
          <Printer size={20} />
          Services
        </Link>
        <Link to="/gallery">
          <Heart size={20} />
          Gallery
        </Link>
        <Link to="/contact">
          <MessageCircle size={20} />
          Contact
        </Link>
        <Link to="/blog">
          <BookOpen size={20} />
          Blog
        </Link>
      </nav>
    </>
  );
}
function Admin() {
  const location = useLocation();
  const navigate = useNavigate();
  const [session, setSession] = useState<
    import("@supabase/supabase-js").Session | null
  >(null);
  const [authorized, setAuthorized] = useState(false);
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
  const [uploading, setUploading] = useState(false);
  const upload = async (source: CameraSource) => {
    if (!supabase || !session || !authorized || busy || uploading) return;
    setUploading(true);
    setError("");
    try {
      const photo = await NativeCamera.getPhoto({
        quality: 85,
        resultType: CameraResultType.Uri,
        source,
        correctOrientation: true,
      });
      if (!photo.webPath) throw new Error("Image unavailable");
      const response = await fetch(photo.webPath);
      if (!response.ok) throw new Error("Image read failed");
      const blob = await response.blob();
      const mime = blob.type || "image/jpeg";
      const ext: Record<string, string> = {
        "image/jpeg": "jpg",
        "image/png": "png",
        "image/webp": "webp",
      };
      if (!ext[mime] || blob.size > 10 * 1024 * 1024)
        throw new Error("Use JPG, PNG or WebP up to 10 MB");
      const path = `${session.user.id}/${crypto.randomUUID()}.${ext[mime]}`;
      const { error } = await supabase.storage
        .from("mobile-designs")
        .upload(path, blob, { contentType: mime, upsert: false });
      if (error) throw error;
      setUrl(
        supabase.storage.from("mobile-designs").getPublicUrl(path).data
          .publicUrl,
      );
      setMessage("Image uploaded. Save Design to publish.");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Image upload failed or cancelled",
      );
    } finally {
      setUploading(false);
    }
  };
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
    if (!supabase) {
      setChecking(false);
      return;
    }
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setChecking(false);
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession((previous) =>
        previous?.user.id === next?.user.id ? previous : next,
      );
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);
  useEffect(() => {
    let active = true;
    setAuthorized(false);
    if (!session || !supabase) return;
    const client = supabase;
    void client
      .from("admin_users")
      .select("user_id")
      .eq("user_id", session.user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error || !data) {
          setError("Admin access denied");
          void client.auth.signOut();
          return;
        }
        setAuthorized(true);
        void refresh();
      });
    return () => {
      active = false;
    };
  }, [session]);
  useEffect(() => {
    if (!authorized) return;
    let timer: ReturnType<typeof setTimeout>;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(
        () => {
          void supabase?.auth.signOut();
        },
        15 * 60 * 1000,
      );
    };
    reset();
    window.addEventListener("pointerdown", reset);
    window.addEventListener("keydown", reset);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("keydown", reset);
    };
  }, [authorized]);
  const login = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError("");
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setError(error.message);
    else {
      const { data: membership, error: membershipError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();
      if (membershipError || !membership) {
        await supabase.auth.signOut();
        setError("इस खाते को Admin access नहीं मिला है।");
      } else setMessage("Login सफल रहा।");
    }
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
    if (!supabase || !authorized) return;
    setBusy(true);
    setError("");
    if (!title.trim() || !/^https:\/\//i.test(url.trim())) {
      setError("Enter a title and HTTPS image URL.");
      setBusy(false);
      return;
    }
    const payload = {
      title: title.trim(),
      category: cat,
      image_url: url.trim(),
      description: desc.trim(),
      is_published: published,
    };
    const result = editing
      ? await supabase
          .from("designs")
          .update(payload)
          .eq("id", editing)
          .select("id")
          .single()
      : await supabase.from("designs").insert(payload).select("id").single();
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
    if (
      !supabase ||
      !authorized ||
      !window.confirm("क्या आप इस design को delete करना चाहते हैं?")
    )
      return;
    const { error } = await supabase
      .from("designs")
      .delete()
      .eq("id", id)
      .select("id")
      .single();
    if (error) setError(error.message);
    else {
      setMessage("Design delete कर दिया गया।");
      await refresh();
    }
  };
  if (checking || (session && !authorized))
    return (
      <div className="admin-shell">
        <div className="admin-card">
          Session जाँच रहे हैं… <p>{error}</p>
          <button onClick={() => void supabase?.auth.signOut()}>
            Cancel / Sign out
          </button>
        </div>
      </div>
    );
  if (session && authorized && location.pathname === "/admin/login")
    return <Navigate to="/admin/dashboard" replace />;
  if (!session && location.pathname !== "/admin/login")
    return <Navigate to="/admin/login" replace />;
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
            <h1>Admin Dashboard</h1>
            <Link to="/admin/dashboard">Dashboard</Link> ·{" "}
            <Link to="/admin/designs">Manage designs</Link>
            <p>Pramod Printers record management</p>
          </div>
          <button
            className="btn btn-outline-dark"
            onClick={async () => {
              await supabase?.auth.signOut();
              navigate("/admin/login");
            }}
          >
            Logout
          </button>
        </div>
        {error && <div className="alert error">{error}</div>}
        {message && <div className="alert success">{message}</div>}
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
        <nav className="pp-tools" aria-label="Admin modules">
          <Link to="/admin/dashboard">Dashboard</Link>
          <Link to="/admin/designs">Designs</Link>
          <Link to="/admin/studio">Studio inbox</Link>
          <Link to="/admin/blog">Blog posts</Link>
          {Object.entries(modules).map(([key, m]) => (
            <Link key={key} to={"/admin/" + key}>
              {m.title}
            </Link>
          ))}
          <Link to="/admin/reports">Reports</Link>
        </nav>
        {location.pathname === "/admin/studio" && <StudioInbox />}
        {location.pathname === "/admin/blog" && <Blog admin home="#/" />}
        {(location.pathname === "/admin/dashboard" ||
          location.pathname === "/admin/reports") && (
          <AdminOverview designCount={designs.length} />
        )}
        {Object.keys(modules).map(
          (key) =>
            location.pathname === "/admin/" + key && (
              <Records key={key} table={key} />
            ),
        )}
        {location.pathname === "/admin/designs" && (
          <>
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
                <div className="wide mobile-upload">
                  <button
                    type="button"
                    disabled={uploading || busy}
                    onClick={() => void upload(CameraSource.Camera)}
                  >
                    <Camera size={18} /> Camera
                  </button>
                  <button
                    type="button"
                    disabled={uploading || busy}
                    onClick={() => void upload(CameraSource.Photos)}
                  >
                    Choose photo
                  </button>
                  {uploading && <span>Uploading…</span>}
                </div>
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
                <button
                  className="btn btn-primary"
                  disabled={busy || uploading}
                >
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
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handle = NativeApp.addListener("backButton", () => {
      if (
        document.querySelector(
          ".pp dialog[open],.pp nav.expanded,.pp .zoom-photo",
        )
      ) {
        window.dispatchEvent(new Event("studio-back"));
        return;
      }
      if (
        location.pathname.startsWith("/admin/") &&
        location.pathname !== "/admin/dashboard" &&
        location.pathname !== "/admin/login"
      )
        navigate("/admin/dashboard");
      else if (location.pathname !== "/") navigate("/");
      else void NativeApp.minimizeApp();
    });
    return () => {
      void handle.then((h) => h.remove());
    };
  }, [location.pathname, navigate]);
  useEffect(() => {
    if (Capacitor.isNativePlatform()) void SplashScreen.hide().catch(() => {});
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  return (
    <>
      <UpdateChecker />
      <Routes>
        {[
          "/",
          "/order",
          "/contact",
          "/booking",
          "/requests",
          "/gallery",
          "/gallery/:id",
          "/categories",
        ].map((path) => (
          <Route key={path} path={path} element={<Storefront />} />
        ))}
        {["services", "forms", "aeps", "about", "privacy", "terms"].map(
          (page) => (
            <Route
              key={page}
              path={"/" + page}
              element={<Home page={page} />}
            />
          ),
        )}
        <Route path="/blog" element={<Blog home="#/" />} />
        <Route path="/developer" element={<DeveloperPortfolio />} />
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
        <Route path="/admin/login" element={<Admin />} />
        <Route path="/admin/dashboard" element={<Admin />} />
        <Route path="/admin/designs" element={<Admin />} />
        {[...Object.keys(modules), "reports", "studio", "blog"].map((key) => (
          <Route key={key} path={"/admin/" + key} element={<Admin />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
