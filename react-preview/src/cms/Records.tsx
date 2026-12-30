"use client";
import { useEffect, useState, type FormEvent } from "react";
import {
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Save,
  Inbox,
  ShoppingBag,
  CalendarDays,
  MessagesSquare,
} from "lucide-react";
import { dateLabel, stages, uid, type Customer } from "./model";
import { records, storeRecord } from "./data";
import "./cms.css";
const filters = [
  ["all", "All requests", "सभी अनुरोध", Inbox],
  ["order", "Orders", "ऑर्डर", ShoppingBag],
  ["booking", "Bookings", "बुकिंग", CalendarDays],
  ["message", "Messages", "संदेश", MessagesSquare],
] as const;
const hindi = ["नया", "समीक्षा में", "पुष्टि हुई", "पूरा", "अस्वीकृत"];
const ref = (r: Customer) => "PP-" + r.id.slice(0, 8).toUpperCase();
export function Records({ hi = false }: { hi?: boolean }) {
  const t = (a: string, b: string) => (hi ? b : a);
  const [rows, list] = useState<Customer[]>([]),
    [edit, draft] = useState<Customer | null>(null);
  const [kind, filter] = useState("all"),
    [q, search] = useState(""),
    [page, go] = useState(0);
  const [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [saved, notice] = useState("");
  async function load() {
    setLoading(true);
    fail("");
    try {
      const data = await records();
      list(data);
      go(0);
    } catch {
      fail(
        t(
          "Could not load the inbox. Check your connection and database access.",
          "इनबॉक्स लोड नहीं हुआ। कनेक्शन और डेटाबेस की अनुमति जाँचें।",
        ),
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void load();
  }, []);
  const visible = rows.filter(
    (r) =>
      (kind === "all" || r.kind === kind) &&
      [
        r.name,
        r.reply,
        r.details,
        r.service,
        r.option,
        r.date,
        ref(r),
        r.status,
      ]
        .join(" ")
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  function start(row?: Customer) {
    fail("");
    notice("");
    draft(
      row ?? {
        id: uid(),
        kind: kind === "booking" || kind === "message" ? kind : "order",
        name: "",
        reply: "",
        service: "",
        option: "",
        quantity: 1,
        date: "",
        slot: "Morning",
        details: "",
        status: "New",
        created: 0,
      },
    );
  }
  function patch(fields: Partial<Customer>) {
    if (edit) draft({ ...edit, ...fields });
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!edit || busy) return;
    const r = {
      ...edit,
      name: edit.name.trim(),
      reply: edit.reply.trim(),
      details: edit.details.trim(),
      quantity: edit.kind === "order" ? edit.quantity : 0,
      service: edit.kind === "message" ? "" : edit.service.trim(),
      option: edit.kind === "message" ? "" : edit.option.trim(),
      date: edit.kind === "booking" ? edit.date : "",
      slot: edit.kind === "booking" ? edit.slot : "",
    };
    if (
      r.name.length < 2 ||
      r.details.length < 2 ||
      (!r.service && r.kind !== "message") ||
      !/^(?:[6-9]\d{9}|[^@\s]+@[^@\s]+\.[^@\s]+)$/.test(r.reply)
    )
      return fail(
        t(
          "Check name, service, email or 10-digit mobile and details.",
          "नाम, सेवा, ईमेल या 10 अंक का मोबाइल और विवरण जाँचें।",
        ),
      );
    setBusy(true);
    fail("");
    try {
      await storeRecord(r);
      draft(null);
      filter("all");
      search("");
      notice(ref(r) + " · " + t("Saved", "सेव हो गया"));
      await load();
    } catch {
      fail(
        t(
          "Save failed. Check access and try again.",
          "सेव नहीं हुआ। अनुमति जाँचकर फिर कोशिश करें।",
        ),
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="cms">
      {edit ? (
        <form className="cm-sheet" onSubmit={submit}>
          <div className="cm-row">
            <h2>
              {edit.created
                ? t("Edit record", "रिकॉर्ड बदलें")
                : t("Add record", "नया रिकॉर्ड")}
            </h2>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                draft(null);
                fail("");
              }}
            >
              {t("Cancel", "रद्द करें")}
            </button>
          </div>
          <fieldset disabled={busy} className="cm-fields">
            <label>
              {t("Type", "प्रकार")}
              <select
                value={edit.kind}
                onChange={(e) =>
                  patch({
                    kind: e.target.value as Customer["kind"],
                    slot: edit.slot || "Morning",
                    quantity: edit.quantity || 1,
                  })
                }
              >
                {filters.slice(1).map(([key, en, h]) => (
                  <option key={key} value={key}>
                    {t(en, h)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Status", "स्टेटस")}
              <select
                value={edit.status}
                onChange={(e) =>
                  patch({ status: e.target.value as Customer["status"] })
                }
              >
                {stages.map((s, i) => (
                  <option key={s} value={s}>
                    {t(s, hindi[i])}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {t("Customer name", "ग्राहक का नाम")}
              <input
                required
                minLength={2}
                maxLength={80}
                value={edit.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </label>
            <label>
              {t("Email or mobile", "ईमेल या मोबाइल")}
              <input
                required
                maxLength={160}
                value={edit.reply}
                onChange={(e) => patch({ reply: e.target.value })}
              />
            </label>
            {edit.kind !== "message" && (
              <>
                <label>
                  {t("Service", "सेवा")}
                  <input
                    required
                    maxLength={100}
                    placeholder={t("Wedding cards", "शादी कार्ड")}
                    value={edit.service}
                    onChange={(e) => patch({ service: e.target.value })}
                  />
                </label>
                <label>
                  {t("Design / option", "डिज़ाइन या विकल्प")}
                  <input
                    maxLength={180}
                    value={edit.option}
                    onChange={(e) => patch({ option: e.target.value })}
                  />
                </label>
              </>
            )}
            {edit.kind === "order" && (
              <label>
                {t("Quantity", "संख्या")}
                <input
                  type="number"
                  min="1"
                  max="100000"
                  required
                  value={edit.quantity || ""}
                  onChange={(e) => patch({ quantity: +e.target.value })}
                />
              </label>
            )}
            {edit.kind === "booking" && (
              <>
                <label>
                  {t("Booking date", "बुकिंग तारीख")}
                  <input
                    type="date"
                    required
                    value={edit.date}
                    onChange={(e) => patch({ date: e.target.value })}
                  />
                </label>
                <label>
                  {t("Time (IST)", "समय")}
                  <select
                    value={edit.slot}
                    onChange={(e) => patch({ slot: e.target.value })}
                  >
                    {["Morning", "Afternoon", "Evening"].map((v, i) => (
                      <option key={v} value={v}>
                        {t(v, ["सुबह", "दोपहर", "शाम"][i])}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
            <label className="cm-full">
              {t("Details", "विवरण")}
              <textarea
                rows={4}
                required
                minLength={2}
                maxLength={1200}
                value={edit.details}
                onChange={(e) => patch({ details: e.target.value })}
              />
            </label>
          </fieldset>
          {error && <p role="alert">{error}</p>}
          <button className="cm-primary" disabled={busy}>
            <Save />
            {busy
              ? t("Saving…", "सेव हो रहा है…")
              : t("Save record", "रिकॉर्ड सेव करें")}
          </button>
        </form>
      ) : (
        <>
          <div className="cm-row">
            <h2>{t("Studio inbox", "स्टूडियो इनबॉक्स")}</h2>
            <div className="cm-actions">
              <button disabled={loading} onClick={load} aria-label="Refresh">
                <RefreshCw />
              </button>
              <button className="cm-primary" onClick={() => start()}>
                <Plus />
                {t("Add record", "रिकॉर्ड जोड़ें")}
              </button>
            </div>
          </div>
          <div className="cm-counts">
            {filters.map(([key, en, h, Icon]) => (
              <button
                key={key}
                aria-pressed={kind === key}
                onClick={() => {
                  filter(key);
                  go(0);
                }}
              >
                <Icon />
                {t(en, h)}
                <b>
                  {loading
                    ? "…"
                    : rows.filter((r) => r.kind === key || key === "all")
                        .length}
                </b>
              </button>
            ))}
          </div>
          <label className="cm-search">
            <Search />
            <input
              type="search"
              placeholder={t(
                "Search name, ID, service, status",
                "नाम, आईडी, सेवा या स्टेटस खोजें",
              )}
              value={q}
              onChange={(e) => {
                search(e.target.value);
                go(0);
              }}
            />
          </label>
          {saved && <p role="status">{saved}</p>}
          {error && <p role="alert">{error}</p>}
          {!loading && !visible.length && !error && (
            <p className="cm-sheet">
              {t(
                "No matching requests. Use Add record to create one.",
                "कोई रिकॉर्ड नहीं मिला। नया बनाने के लिए रिकॉर्ड जोड़ें चुनें।",
              )}
            </p>
          )}
          {visible.slice(page * 20, page * 20 + 20).map((r) => (
            <article key={r.id} className="cm-sheet">
              <div className="cm-row">
                <strong>
                  {ref(r)} ·{" "}
                  {filters.find((f) => f[0] === r.kind)?.[hi ? 2 : 1]}
                </strong>
                <button onClick={() => start(r)}>
                  <Pencil />
                  {t("Edit", "बदलें")}
                </button>
              </div>
              <small>
                {dateLabel(r.created)} ·{" "}
                {t(r.status, hindi[stages.indexOf(r.status)])}
              </small>
              <h3>{r.name}</h3>
              <p>{r.reply}</p>
              {r.service && (
                <b>
                  {r.service} {r.option}{" "}
                  {r.quantity > 0 ? "× " + r.quantity : ""}
                </b>
              )}
              {r.date && (
                <p>
                  {r.date} · {r.slot} IST
                </p>
              )}
              <p className="cm-note">{r.details}</p>
            </article>
          ))}
          {visible.length > 20 && (
            <div className="cm-row">
              <button disabled={!page} onClick={() => go(page - 1)}>
                {t("Previous", "पिछला")}
              </button>
              {page + 1}
              <button
                disabled={20 * (page + 1) >= visible.length}
                onClick={() => go(page + 1)}
              >
                {t("Next", "अगला")}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
