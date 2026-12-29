import { Link, useLocation, useNavigate } from "react-router-dom";
import { House, Images, RefreshCw } from "lucide-react";
import { loadStudioGallery, sendStudioRequest } from "./studioData";
import { useLayoutEffect, useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ShoppingBag,
  MessageCircle,
  Menu,
  X,
  MapPin,
  Clock,
  Heart,
  Check,
  Send,
  ClipboardList,
  Search,
  Languages,
  ChevronDown,
  Plus,
  Minus,
} from "lucide-react";
import { imageUrl, normalizeCategory } from "./types";

const groups = [
  [
    "Wedding Cards",
    "शादी कार्ड",
    "Traditional|Floral|Minimal|Digital invite",
    "पारंपरिक|फ्लोरल|साधारण|डिजिटल कार्ड",
  ],
  [
    "Business Cards",
    "विज़िटिंग कार्ड",
    "Matte|Gloss|Foil|Double-sided",
    "मैट|ग्लॉस|फॉइल|दोनों तरफ़",
  ],
  [
    "Banners & Flex",
    "बैनर और फ्लेक्स",
    "Shop sign|Event banner|Stage backdrop|Poster",
    "दुकान का बोर्ड|इवेंट बैनर|स्टेज बैकड्रॉप|पोस्टर",
  ],
  [
    "Logo & Branding",
    "लोगो और ब्रांडिंग",
    "Custom logo|Packaging|Letterhead|Brand kit",
    "लोगो|पैकेजिंग|लेटरहेड|ब्रांड किट",
  ],
  [
    "Brochures & Flyers",
    "ब्रोशर और पर्चे",
    "Bi-fold|Tri-fold|Flyer|Catalogue",
    "दो फोल्ड|तीन फोल्ड|पर्चा|कैटलॉग",
  ],
  [
    "Stickers & Labels",
    "स्टिकर और लेबल",
    "Die-cut|Round|Bottle label|Product label",
    "डाई कट|गोल|बोतल का लेबल|प्रोडक्ट लेबल",
  ],
  [
    "Invitations",
    "निमंत्रण कार्ड",
    "Birthday|Bhagwat|Housewarming|Other event",
    "जन्मदिन|भागवत|गृह प्रवेश|अन्य आयोजन",
  ],
  [
    "Digital Graphics",
    "डिजिटल ग्राफ़िक्स",
    "Social media|Festival post|YouTube thumbnail|Digital poster",
    "सोशल मीडिया|त्योहार पोस्ट|यूट्यूब थंबनेल|डिजिटल पोस्टर",
  ],
  [
    "Office Printing",
    "ऑफ़िस प्रिंटिंग",
    "Bill book|Receipt book|Certificate|Document printing",
    "बिल बुक|रसीद बुक|प्रमाणपत्र|दस्तावेज़ प्रिंट",
  ],
  [
    "Shop Services",
    "दुकान की सेवाएँ",
    "Online form help|Photocopy|Scan to PDF|AEPS enquiry",
    "ऑनलाइन फ़ॉर्म|फ़ोटोकॉपी|पीडीएफ़ स्कैन|AEPS की जानकारी",
  ],
];
const art = [0, 1, 2, 3, 4, 5, 0, 4, 1, 3];
const titles = [
  "Palace Garden",
  "Aura Gold",
  "Sunday Pop",
  "Sol Studio",
  "Type Play",
  "Groovy Mix",
];
const slots = ["Morning", "Afternoon", "Evening"];
type Panel =
  | "order"
  | "booking"
  | "message"
  | "history"
  | "browse"
  | "sample"
  | "saved"
  | "done"
  | "";
type Sample = {
  id: string;
  name: string;
  src: string;
  group: number;
  tag: string;
  info?: string;
};
type Entry = {
  id: string;
  kind: string;
  service: string;
  option: string;
  quantity: number;
  date: string;
  slot: string;
  created: number;
};
function read<T>(k: string, init: T): T {
  try {
    return JSON.parse(localStorage.getItem("pp:" + k) || "null") ?? init;
  } catch {
    return init;
  }
}
function write(k: string, v: unknown) {
  try {
    localStorage.setItem("pp:" + k, JSON.stringify(v));
  } catch {
    /* storage optional */
  }
}
function Brand() {
  return (
    <a
      className="shop-brand"
      href="#/"
      onClick={() => window.scrollTo(0, 0)}
      aria-label="Pramod Printers home"
    >
      <svg width="47" height="47" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#184adc" d="M4 13 22 3h9a14 14 0 0 1 0 28h-8v9L12 46V21z" />
        <path fill="#ffb900" d="M4 13 19 5v27L4 40z" />
        <path fill="#ff502a" d="M4 13h21a11 11 0 0 1 0 22h-9v7l-12 5z" />
        <path fill="#ff265e" d="M12 13h10v22h-6v7l-4 2z" />
        <path fill="#fff" d="M16 21h9a3 3 0 0 1 0 6h-9z" />
      </svg>
      <span>
        Pramod Printers<small>&amp; GENERAL SHOP</small>
      </span>
    </a>
  );
}
function Photo({ item }: { item: Sample }) {
  const [fail, set] = useState(false);
  return fail ? (
    <span className="unavailable">Image unavailable · चित्र उपलब्ध नहीं</span>
  ) : (
    <img
      src={item.src}
      loading="lazy"
      alt={item.name}
      onError={() => set(true)}
    />
  );
}
const photo = (i: number) => "./studio/p" + art[i] + ".webp";
const samples: Sample[] = titles.map((name, group) => ({
  id: "p" + group,
  name,
  group,
  src: photo(group),
  tag: "",
}));
const nextDate = () =>
  new Date(Date.now() + 106200000).toISOString().slice(0, 10);

export default function Storefront() {
  const { pathname } = useLocation(),
    navigate = useNavigate();
  const [zoom, setZoom] = useState(false),
    [refresh, reload] = useState(0),
    [loading, setLoading] = useState(true);
  const [cached, usingCache] = useState(false);
  function jump(id: string) {
    toggle(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }
  const [hi, language] = useState(true),
    t = (a: string, b: string) => (hi ? b : a);
  const [panel, show] = useState<Panel>(""),
    [menu, toggle] = useState(false),
    [active, mark] = useState("home");
  const [group, choose] = useState(0),
    [sample, pick] = useState<Sample | null>(null);
  const [saved, save] = useState<string[]>([]),
    [history, record] = useState<Entry[]>([]);
  const [items, populate] = useState<Sample[]>([]),
    [filter, select] = useState(""),
    [query, search] = useState("");
  const [busy, working] = useState(false),
    [error, fail] = useState(""),
    [receipt, confirm] = useState<Entry>();
  const [galleryError, offline] = useState(false),
    [qty, setQty] = useState("1");
  const rail = useRef<HTMLDivElement>(null),
    modal = useRef<HTMLDialogElement>(null),
    token = useRef("");
  const order = panel === "order",
    book = panel === "booking";
  const all = [...items, ...samples];
  const caption = (i: number) => groups[i][hi ? 1 : 0];
  const label = (kind: string) =>
    kind === "order"
      ? t("Print order", "प्रिंट ऑर्डर")
      : kind === "booking"
        ? t("Booking", "बुकिंग")
        : t("Message", "संदेश");
  const options = groups[group][hi ? 3 : 2].split("|");
  const pickSlot = (s: string) =>
    hi ? ["सुबह", "दोपहर", "शाम"][slots.indexOf(s)] : s;
  const categories = Array.from(
    new Set(all.map((i) => i.tag || String(i.group))),
  );
  const category = (v: string) => (/^\d$/.test(v) ? caption(+v) : v);
  const listed = all.filter(
    (i) =>
      (!filter || (i.tag || String(i.group)) === filter) &&
      (i.name + " " + groups[i.group].join(" ") + " " + i.tag)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function open(p: Panel, i = 0, item: Sample | null = null) {
    if (busy) return;
    toggle(false);
    fail("");
    choose(i);
    pick(item);
    setQty("1");
    show(p);
    if (["order", "message", "booking"].includes(p))
      token.current = crypto.randomUUID();
  }
  function star(id: string) {
    const n = saved.includes(id)
      ? saved.filter((a) => a !== id)
      : [...saved, id];
    save(n);
    write("saved", n);
  }
  useEffect(() => {
    language(read("hindi", true));
    save(read("saved", []));
    record(read("history", []));
    function scroll() {
      mark(
        ["about", "cards", "services", "home"].find(
          (id) =>
            (document.getElementById(id)?.getBoundingClientRect().top ?? 999) <
            160,
        ) || "home",
      );
    }
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = hi ? "hi" : "en";
  }, [hi]);
  useEffect(() => {
    const control = new AbortController();
    let ok = true;
    const timeout = setTimeout(() => control.abort(), 15000);
    setLoading(true);
    loadStudioGallery(control.signal)
      .then(({ rows, offline: unavailable }) => {
        if (!ok) return;
        offline(unavailable);
        usingCache(unavailable && rows.length > 0);
        populate(
          rows
            .filter((d) => d.is_published && imageUrl(d.image_url))
            .map((d) => {
              const tag = normalizeCategory(d.category);
              const g = groups.findIndex((row) => row.includes(tag));
              return {
                id: d.id,
                name: d.title,
                src: imageUrl(d.image_url),
                info: d.description || "",
                group: g < 0 ? 6 : g,
                tag: g < 0 ? tag : "",
              };
            }),
        );
      })
      .catch(() => {
        if (ok) offline(true);
      })
      .finally(() => {
        clearTimeout(timeout);
        if (ok) setLoading(false);
      });
    return () => {
      ok = false;
      control.abort();
      clearTimeout(timeout);
    };
  }, [refresh]);
  useEffect(() => {
    const map: Record<string, string> = {
      wedding: "0",
      birthday: "जन्मदिन",
      bhagwat: "भागवत",
      "griha-pravesh": "गृह प्रवेश",
      other: "अन्य",
    };
    if (pathname.startsWith("/gallery"))
      select(map[pathname.split("/")[2]] || "");
    const action: Record<string, Panel> = {
      "/contact": "message",
      "/order": "order",
      "/booking": "booking",
      "/requests": "history",
    };
    if (action[pathname]) open(action[pathname]);
    else show("");
    const frame = requestAnimationFrame(() => {
      if (pathname.startsWith("/gallery")) jump("cards");
      else if (pathname === "/categories") jump("services");
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
  useLayoutEffect(() => {
    const back = () => {
      if (zoom) setZoom(false);
      else if (menu) toggle(false);
      else close();
    };
    window.addEventListener("studio-back", back);
    return () => window.removeEventListener("studio-back", back);
  });
  useEffect(() => {
    const d = modal.current!;
    if (!panel) {
      d.close();
      return;
    }
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    d.querySelector<HTMLElement>("h2")?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [panel]);
  function close() {
    if (busy) return;
    if (zoom) {
      setZoom(false);
      return;
    }
    show("");
    if (["/contact", "/booking", "/order", "/requests"].includes(pathname))
      navigate("/", { replace: true });
  }
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const f = new FormData(e.currentTarget),
      field = (k: string) => String(f.get(k) ?? "").trim();
    const name = field("name"),
      reply = field("reply"),
      details = field("details");
    if (!/^(?:[6-9]\d{9}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(reply))
      return fail(
        t(
          "Enter an email or a 10-digit Indian mobile number.",
          "ईमेल या 10 अंकों का भारतीय मोबाइल नंबर भरें।",
        ),
      );
    if (name.length < 2 || details.length < 2)
      return fail(
        t("Please add your name and a short message.", "अपना नाम और संदेश भरें।"),
      );
    if (book && field("date") < nextDate())
      return fail(
        t("Choose tomorrow or a later date.", "कल या उसके बाद की तारीख चुनें।"),
      );
    const entry = {
      id: token.current,
      kind: panel,
      service: panel === "message" ? "" : groups[group][0],
      option: [field("option"), sample?.name]
        .filter(Boolean)
        .join(" · ")
        .slice(0, 180),
      quantity: order ? Number(qty) : 0,
      date: field("date"),
      slot: field("slot"),
      created: Date.now(),
    };
    working(true);
    fail("");
    try {
      const { created, ...request } = entry;
      await sendStudioRequest({ ...request, name, reply, details });
      const next = [entry, ...history.filter((x) => x.id !== entry.id)].slice(
        0,
        60,
      );
      record(next);
      write("history", next);
      confirm(entry);
      show("done");
    } catch (err) {
      if (err instanceof Error && err.message === "mobile-required")
        return fail(
          t(
            "Email replies are not enabled yet. Use a mobile number to send the request.",
            "अभी ईमेल सुविधा उपलब्ध नहीं है। अनुरोध भेजने के लिए अपना मोबाइल नंबर भरें।",
          ),
        );
      fail(
        t(
          "We could not confirm receipt. Your form is still here. Check your connection and try again.",
          "प्राप्ति की पुष्टि नहीं हुई। आपका फ़ॉर्म खुला है। कनेक्शन जाँचकर फिर कोशिश करें।",
        ),
      );
    } finally {
      working(false);
    }
  }
  const contact = t("Contact us", "संपर्क करें"),
    start = t("Start an order", "ऑर्डर करें"),
    booking = t("Book a session", "बुकिंग करें");
  const nav = [
    ["home", t("Home", "होम")],
    ["services", t("Categories", "कैटेगरी")],
    ["cards", t("Design gallery", "डिज़ाइन गैलरी")],
  ];
  const heading = order
    ? t("Request an order", "ऑर्डर का अनुरोध")
    : book
      ? t("Book a design session", "डिज़ाइन सेशन बुक करें")
      : panel === "message"
        ? contact
        : panel === "browse"
          ? t("All categories", "सभी कैटेगरी")
          : panel === "saved"
            ? t("Saved designs", "पसंदीदा डिज़ाइन")
            : panel === "history"
              ? t("My requests", "मेरे अनुरोध")
              : panel === "done"
                ? t("Request received", "अनुरोध मिल गया")
                : sample?.name;
  function tiles(list: Sample[]) {
    return (
      <div className="shop-design-grid">
        {list.map((i) => (
          <article key={i.id}>
            <button
              type="button"
              className="tile"
              onClick={() => open("sample", i.group, i)}
            >
              <Photo item={i} />
              <strong>{i.name}</strong>
              <span>
                {i.tag || caption(i.group)}
                {i.id.length === 2 ? " · " + t("Sample", "नमूना") : ""}
              </span>
            </button>
            <button
              className="save round"
              aria-pressed={saved.includes(i.id)}
              aria-label={t("Save ", "पसंद करें ") + i.name}
              onClick={() => star(i.id)}
            >
              <Heart fill={saved.includes(i.id) ? "currentColor" : "none"} />
            </button>
          </article>
        ))}
      </div>
    );
  }
  return (
    <div className={"pp" + (hi ? " hi" : "")} id="home">
      <header>
        <div className="wrap head">
          <Brand />
          <nav className={menu ? "expanded" : ""}>
            {nav.map(([id, text]) => (
              <a
                key={id}
                className={active === id ? "active" : ""}
                onClick={(e) => {
                  e.preventDefault();
                  jump(id);
                }}
                href={
                  "#/" +
                  (id === "home"
                    ? ""
                    : id === "cards"
                      ? "gallery"
                      : "categories")
                }
              >
                {text}
              </a>
            ))}
            <button onClick={() => open("booking")}>
              {t("Bookings", "बुकिंग")}
            </button>
            <button onClick={() => open("history")}>
              {t("My orders", "मेरे ऑर्डर")}
            </button>
            <button className="mobile" onClick={() => open("message")}>
              {contact}
            </button>
            <Link className="mobile" to="/services">
              {t("Other services", "अन्य सेवाएँ")}
            </Link>
            <Link className="mobile" to="/developer">
              Developer
            </Link>
            <Link className="mobile" to="/admin">
              Admin
            </Link>
          </nav>
          <div className="tools">
            <button
              className="lang"
              onClick={() => {
                language(!hi);
                write("hindi", !hi);
              }}
            >
              <Languages />
              {hi ? "EN" : "हिंदी"}
            </button>
            <button
              className="likes"
              aria-label={t("Saved designs", "पसंदीदा डिज़ाइन")}
              onClick={() => open("saved")}
            >
              <Heart />
              {saved.length > 0 && <b>{saved.length}</b>}
            </button>
            <button className="shop-btn dark" onClick={() => open("message")}>
              <MessageCircle />
              {contact}
            </button>
            <button
              className="mobile"
              onClick={() => toggle(!menu)}
              aria-expanded={menu}
              aria-label="Menu"
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        <div className="shop-hero">
          <div className="wrap layout">
            <div className="intro">
              <div className="overline">
                <svg viewBox="0 0 28 28" aria-hidden="true">
                  {[0, 30, 60, 90, 120, 150].map((r) => (
                    <path
                      key={r}
                      transform={"rotate(" + r + " 14 14)"}
                      stroke="currentColor"
                      strokeWidth="3.6"
                      d="M14 1V27"
                    />
                  ))}
                </svg>
                {t("Design & print studio", "डिज़ाइन और प्रिंट स्टूडियो")}
              </div>
              <h1>
                {t("Your ideas,", "आपकी सोच,")}
                <br />
                <em>{t("in print.", "हमारी छपाई।")}</em>
              </h1>
              <p>
                {t(
                  "From wedding invitations to brand identities, get custom designs and quality printing in one place.",
                  "शादी के कार्ड से लेकर आपके बिज़नेस के लोगो तक, अपनी पसंद का डिज़ाइन और प्रिंटिंग एक ही जगह पाएँ।",
                )}
              </p>
              <div className="actions">
                <button className="shop-btn hot" onClick={() => open("order")}>
                  <ShoppingBag />
                  {start}
                </button>
                <button
                  className="shop-btn line"
                  onClick={() => open("booking")}
                >
                  <CalendarDays />
                  {booking}
                </button>
              </div>
            </div>
            <div className="shop-hero-art">
              <img
                src="./studio/print.webp"
                width="1536"
                height="1024"
                alt={t(
                  "Custom booklet, Indian wedding invitation, business cards and colour samples",
                  "बुकलेट, विवाह निमंत्रण, विज़िटिंग कार्ड और रंगों के नमूने",
                )}
              />
            </div>
          </div>
        </div>
        <section id="services" className="wrap products">
          <div className="section-head">
            <h2>{t("Shop by category", "कैटेगरी चुनें")}</h2>
            <div className="controls">
              <button className="view" onClick={() => open("browse")}>
                {t("View all", "सभी देखें")}
              </button>
              {[-1, 1].map((n) => (
                <button
                  className="round"
                  key={n}
                  aria-label={
                    n === 1 ? "Next categories" : "Previous categories"
                  }
                  onClick={() => {
                    const el = rail.current!;
                    const end = el.scrollWidth - el.clientWidth;
                    el.scrollTo({
                      left:
                        n > 0 && el.scrollLeft >= end - 2
                          ? 0
                          : n < 0 && el.scrollLeft <= 2
                            ? end
                            : el.scrollLeft +
                              n *
                                ((el.children[1] as HTMLElement).offsetLeft -
                                  (el.children[0] as HTMLElement).offsetLeft),
                      behavior: "smooth",
                    });
                  }}
                >
                  {n === 1 ? <ArrowRight /> : <ArrowLeft />}
                </button>
              ))}
            </div>
          </div>
          <div className="rail" ref={rail}>
            {groups.map((g, i) => (
              <button key={g[0]} onClick={() => open("order", i)}>
                <img src={photo(i)} alt="" />
                <strong>{caption(i)}</strong>
              </button>
            ))}
          </div>
        </section>
        <section id="cards" className="wrap gallery">
          <div className="section-head">
            <h2>{t("Design gallery", "डिज़ाइन गैलरी")}</h2>
            <button
              className="round"
              disabled={loading}
              aria-label="Refresh gallery"
              onClick={() => reload((n) => n + 1)}
            >
              <RefreshCw />
            </button>
            <label className="search">
              <Search />
              <input
                type="search"
                placeholder={t("Search designs", "डिज़ाइन खोजें")}
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
          </div>
          <div className="chips">
            {["", ...categories].map((k) => (
              <button
                key={k}
                aria-pressed={filter === k}
                onClick={() => select(k)}
              >
                {k ? category(k) : t("All designs", "सभी डिज़ाइन")}
              </button>
            ))}
          </div>
          {loading && (
            <p role="status">{t("Loading designs…", "डिज़ाइन लोड हो रहे हैं…")}</p>
          )}
          {!loading && cached && (
            <p role="status">
              {t(
                "Offline · showing cached designs",
                "ऑफ़लाइन · पिछले डिज़ाइन दिख रहे हैं",
              )}
            </p>
          )}
          {!loading && galleryError && !cached && (
            <p role="status">
              {t(
                "Live designs are unavailable. Showing samples.",
                "अभी केवल नमूने उपलब्ध हैं।",
              )}
            </p>
          )}
          {listed.length ? (
            tiles(listed)
          ) : (
            <p>
              {t("No matching designs.", "कोई डिज़ाइन नहीं मिला।")}{" "}
              <button
                className="view"
                onClick={() => {
                  search("");
                  select("");
                }}
              >
                {t("Clear filters", "फ़िल्टर हटाएँ")}
              </button>
            </p>
          )}
        </section>
        <section className="wrap about" id="about">
          <div>
            <h2>{t("Have a custom project?", "कुछ अलग बनवाना है?")}</h2>
            <p>
              {t(
                "Tell us the size, quantity and deadline. We’ll discuss the design and price before printing.",
                "साइज़, संख्या और तारीख बताइए। छपाई से पहले हम डिज़ाइन और कीमत पर आपसे बात करेंगे।",
              )}
            </p>
            <span>
              <MapPin />
              {t(
                "Near Gram Panchayat, Lakhanpur Kala, Kawardha, CG",
                "ग्राम पंचायत के पास, लखनपुर कला, कवर्धा, छत्तीसगढ़",
              )}
            </span>
          </div>
          <button className="shop-btn hot" onClick={() => open("message")}>
            <MessageCircle />
            {contact}
          </button>
        </section>
      </main>
      <footer className="wrap">
        <Brand />
        <button onClick={() => open("history")}>
          <ClipboardList />
          {t("My requests", "मेरे अनुरोध")}
        </button>
        <a href="#/services">{t("Services", "सेवाएँ")}</a>
        <button onClick={() => open("message")}>{contact}</button>
        <Link to="/forms">{t("Online forms", "ऑनलाइन फ़ॉर्म")}</Link>
        <Link to="/aeps">AEPS</Link>
        <Link to="/about">
          {t("About & notifications", "परिचय और नोटिफिकेशन")}
        </Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/developer">Developer</Link>
        <Link to="/admin/login">Admin</Link>
      </footer>
      <div className="dock" role="navigation" aria-label="Shop">
        <button aria-pressed={active === "home"} onClick={() => jump("home")}>
          <House />
          {t("Home", "होम")}
        </button>
        <button
          aria-pressed={active === "services"}
          onClick={() => open("browse")}
        >
          <ShoppingBag />
          {t("Categories", "कैटेगरी")}
        </button>
        <button
          aria-pressed={active === "cards"}
          onClick={() => {
            select("");
            search("");
            jump("cards");
          }}
        >
          <Images />
          {t("Gallery", "गैलरी")}
        </button>
        <button onClick={() => open("history")}>
          <ClipboardList />
          {t("Orders", "ऑर्डर")}
        </button>
        <button onClick={() => open("message")}>
          <MessageCircle />
          {t("Contact", "संपर्क")}
        </button>
      </div>
      <dialog
        ref={modal}
        aria-labelledby="panel-name"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => {
          if (e.target === modal.current) close();
        }}
      >
        <div className="inside" key={panel}>
          <div className="section-head">
            <h2 id="panel-name" tabIndex={-1}>
              {heading}
            </h2>
            <button
              className="round"
              disabled={busy}
              aria-label="Close"
              onClick={close}
            >
              <X />
            </button>
          </div>
          {panel === "browse" && (
            <div className="browse">
              {groups.map((g, i) => (
                <button key={g[0]} onClick={() => open("order", i)}>
                  <img src={photo(i)} alt="" />
                  <strong>{caption(i)}</strong>
                </button>
              ))}
            </div>
          )}
          {panel === "saved" &&
            (all.some((i) => saved.includes(i.id)) ? (
              tiles(all.filter((i) => saved.includes(i.id)))
            ) : (
              <div className="shop-empty">
                <Heart />
                <p>
                  {t(
                    "Tap the heart on a design to save it here.",
                    "डिज़ाइन को यहाँ रखने के लिए दिल पर टैप करें।",
                  )}
                </p>
                <a
                  href="#/gallery"
                  onClick={(e) => {
                    e.preventDefault();
                    close();
                    requestAnimationFrame(() => jump("cards"));
                  }}
                  className="shop-btn dark"
                >
                  {t("Browse designs", "डिज़ाइन देखें")}
                </a>
              </div>
            ))}
          {panel === "sample" && sample && (
            <div className="detail">
              <button
                type="button"
                className={zoom ? "zoom-photo" : "enlarge"}
                aria-label={zoom ? "Close fullscreen" : "Fullscreen"}
                onClick={() => setZoom(!zoom)}
              >
                <Photo item={sample} />
                {zoom && <X />}
              </button>
              <p>{sample.info || caption(group)}</p>
              <div className="actions">
                <button
                  className="shop-btn hot"
                  onClick={() => open("order", group, sample)}
                >
                  <ShoppingBag />
                  {start}
                </button>
                <button
                  className="shop-btn line"
                  onClick={() => star(sample.id)}
                >
                  <Heart
                    fill={saved.includes(sample.id) ? "currentColor" : "none"}
                  />
                  {saved.includes(sample.id)
                    ? t("Saved", "सेव है")
                    : t("Save", "सेव करें")}
                </button>
              </div>
            </div>
          )}
          {panel === "history" && (
            <>
              <p>
                {t(
                  "Receipts saved on this device.",
                  "इस डिवाइस पर सेव की गई रसीदें।",
                )}
              </p>
              {error && <p role="alert">{error}</p>}
              {!history.length && !error && (
                <div className="shop-empty">
                  <ClipboardList />
                  <p>{t("No requests yet.", "अभी कोई अनुरोध नहीं है।")}</p>
                  <button
                    className="shop-btn hot"
                    onClick={() => open("order")}
                  >
                    {start}
                  </button>
                </div>
              )}
              {history.map((h: Entry) => (
                <div key={h.id} className="entry">
                  <b>
                    {label(h.kind)} · PP-{h.id.slice(0, 8).toUpperCase()}
                  </b>
                  <small>
                    {new Date(h.created).toLocaleString(
                      hi ? "hi-IN" : "en-IN",
                      { timeZone: "Asia/Kolkata" },
                    )}
                  </small>
                  {h.service && (
                    <div>
                      {h.service} · {h.option}{" "}
                      {h.quantity ? " × " + h.quantity : ""}
                    </div>
                  )}
                  {h.date && (
                    <div>
                      {h.date} · {pickSlot(h.slot)}
                    </div>
                  )}
                  {h.kind !== "message" && (
                    <button
                      className="view"
                      onClick={() =>
                        open(
                          h.kind === "booking" ? "booking" : "order",
                          Math.max(
                            0,
                            groups.findIndex((g) => g[0] === h.service),
                          ),
                        )
                      }
                    >
                      {t(
                        "New request in this category",
                        "इसी कैटेगरी में नया अनुरोध",
                      )}
                    </button>
                  )}
                </div>
              ))}
            </>
          )}
          {panel === "done" && receipt && (
            <div role="status" className="shop-empty">
              <Check />
              <h3>
                {label(receipt.kind)} · PP-
                {receipt.id.slice(0, 8).toUpperCase()}
              </h3>
              <p>
                {t(
                  "The shop received your request. Orders and appointments require separate confirmation.",
                  "दुकान को अनुरोध मिल गया। ऑर्डर और समय की पुष्टि अलग से होगी।",
                )}
              </p>
              <button className="shop-btn dark" onClick={() => open("history")}>
                {t("View requests", "अनुरोध देखें")}
              </button>
            </div>
          )}
          {(order || book || panel === "message") && (
            <form onSubmit={send}>
              <p>
                {order
                  ? t(
                      "Choose your print or design. We’ll confirm the price before starting.",
                      "अपना प्रिंट या डिज़ाइन चुनें। काम शुरू करने से पहले कीमत की पुष्टि होगी।",
                    )
                  : book
                    ? t(
                        "Request a preferred time in IST. The shop will confirm availability.",
                        "अपनी पसंद का समय चुनें। दुकान उपलब्धता की पुष्टि करेगी।",
                      )
                    : t(
                        "Ask about a design, a price or an existing order.",
                        "डिज़ाइन, कीमत या पुराने ऑर्डर के बारे में पूछें।",
                      )}
              </p>
              {sample && (
                <div className="selected">
                  <Photo item={sample} />
                  {sample.name}
                </div>
              )}
              {(order || book) && (
                <>
                  <div className="pair">
                    <label>
                      {t("Category", "कैटेगरी")}
                      <span className="select">
                        <select
                          value={group}
                          onChange={(e) => {
                            choose(+e.target.value);
                            pick(null);
                          }}
                        >
                          {groups.map((g, i) => (
                            <option key={g[0]} value={i}>
                              {caption(i)}
                            </option>
                          ))}
                        </select>
                        <ChevronDown />
                      </span>
                    </label>
                    <label>
                      {t("Service", "सेवा")}
                      <span className="select">
                        <select key={group} name="option">
                          {options.map((v, i) => (
                            <option
                              value={groups[group][2].split("|")[i]}
                              key={v}
                            >
                              {v}
                            </option>
                          ))}
                          <option value="Custom">{t("Custom", "कस्टम")}</option>
                        </select>
                        <ChevronDown />
                      </span>
                    </label>
                  </div>
                  {group === 9 && (
                    <p>
                      {t(
                        "AEPS assistance is available in store only. Never share Aadhaar, PIN, OTP or banking details here.",
                        "AEPS सहायता केवल दुकान पर मिलेगी। आधार, पिन, ओटीपी या बैंक की जानकारी यहाँ न दें।",
                      )}
                    </p>
                  )}
                  {order ? (
                    <div className="count">
                      <label htmlFor="quantity">{t("Quantity", "मात्रा")}</label>
                      <span>
                        <button
                          type="button"
                          aria-label="Decrease"
                          onClick={() => setQty(String(Math.max(1, +qty - 1)))}
                        >
                          <Minus />
                        </button>
                        <input
                          id="quantity"
                          type="number"
                          min="1"
                          max="100000"
                          required
                          value={qty}
                          onChange={(e) => setQty(e.target.value)}
                        />
                        <button
                          type="button"
                          aria-label="Increase"
                          onClick={() =>
                            setQty(String(Math.min(100000, +qty + 1)))
                          }
                        >
                          <Plus />
                        </button>
                      </span>
                    </div>
                  ) : (
                    <div className="pair">
                      <label>
                        {t("Preferred date", "तारीख")}
                        <input
                          name="date"
                          type="date"
                          min={nextDate()}
                          required
                        />
                      </label>
                      <label>
                        {t("Preferred time", "समय")}
                        <span className="select">
                          <select name="slot">
                            {slots.map((s) => (
                              <option key={s} value={s}>
                                {pickSlot(s)}
                              </option>
                            ))}
                          </select>
                          <ChevronDown />
                        </span>
                      </label>
                    </div>
                  )}
                </>
              )}
              <div className="pair">
                <label>
                  {t("Your name", "आपका नाम")}
                  <input
                    name="name"
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    required
                  />
                </label>
                <label>
                  {t("Email or mobile", "ईमेल या मोबाइल")}
                  <input name="reply" maxLength={160} required />
                </label>
              </div>
              <label>
                {t("Message", "संदेश")}
                <textarea
                  name="details"
                  minLength={2}
                  maxLength={1200}
                  rows={3}
                  placeholder={
                    order
                      ? t(
                          "Size, paper, wording and deadline…",
                          "साइज़, पेपर, टेक्स्ट और तारीख…",
                        )
                      : t("How can we help?", "आपको क्या चाहिए?")
                  }
                  required
                />
              </label>
              <small>
                {t(
                  "Your reply address will be used to discuss this request. Do not include sensitive information.",
                  "जवाब के लिए हम दिए गए ईमेल या मोबाइल का उपयोग करेंगे। संवेदनशील जानकारी न दें।",
                )}
              </small>
              {error && <p role="alert">{error}</p>}
              <label className="agree">
                <input type="checkbox" required />
                {t(
                  "I agree to be contacted about this request.",
                  "मैं इस अनुरोध के बारे में संपर्क की अनुमति देता हूँ।",
                )}
              </label>
              <button type="submit" className="shop-btn hot" disabled={busy}>
                {busy ? (
                  <>
                    <Clock />
                    {t("Saving…", "सेव हो रहा है…")}
                  </>
                ) : (
                  <>
                    <Send />
                    {book
                      ? t("Request booking", "बुकिंग अनुरोध भेजें")
                      : order
                        ? t("Send order request", "ऑर्डर अनुरोध भेजें")
                        : t("Send message", "संदेश भेजें")}
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
