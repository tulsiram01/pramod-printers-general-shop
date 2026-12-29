import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";

type Row = {
  id: string;
  kind: string;
  customer_name: string;
  reply: string;
  details: string;
  service: string;
  variant: string;
  quantity: number;
  preferred_date: string | null;
  slot: string;
  status: string;
  created_at: string;
};
const states = ["New", "Reviewing", "Confirmed", "Completed", "Declined"];
export default function StudioInbox() {
  const [rows, setRows] = useState<Row[]>([]),
    [kind, filter] = useState(""),
    [page, go] = useState(0),
    [tick, reload] = useState(0);
  const [loading, wait] = useState(true),
    [saving, save] = useState(false),
    [note, notify] = useState("");
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    wait(true);
    notify("");
    setRows([]);
    let req = supabase
      .from("studio_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .range(page * 20, page * 20 + 20);
    if (kind) req = req.eq("kind", kind);
    void req.then(({ data, error }) => {
      if (!active) return;
      if (error)
        notify(
          "Studio inbox unavailable. Check studio-requests.sql and admin permissions. Earlier requests remain in Printing orders and Enquiries.",
        );
      else setRows(data ?? []);
      wait(false);
    });
    return () => {
      active = false;
    };
  }, [kind, page, tick]);
  async function update(id: string, status: string) {
    if (!supabase || saving) return;
    save(true);
    notify("");
    const { data, error } = await supabase
      .from("studio_requests")
      .update({ status })
      .eq("id", id)
      .select("status")
      .single();
    if (error || !data) notify("Status could not be updated.");
    else {
      setRows((old) =>
        old.map((r) => (r.id === id ? { ...r, status: data.status } : r)),
      );
      notify("Status saved. Contact the customer separately.");
    }
    save(false);
  }
  return (
    <section className="pp-panel">
      <h2>Studio inbox</h2>
      <div className="pp-tools">
        <select
          aria-label="Request type"
          value={kind}
          disabled={saving}
          onChange={(e) => {
            filter(e.target.value);
            go(0);
          }}
        >
          <option value="">All requests</option>
          <option value="order">Orders</option>
          <option value="booking">Bookings</option>
          <option value="message">Messages</option>
        </select>
        <button
          disabled={saving || loading}
          onClick={() => reload((v) => v + 1)}
        >
          Refresh
        </button>
      </div>
      <p role="status">
        {loading
          ? "Loading…"
          : note || (!rows.length ? "No requests yet." : "")}
      </p>
      <div className="pp-records">
        {rows.slice(0, 20).map((r) => (
          <article key={r.id}>
            <b>
              PP-{r.id.slice(0, 8).toUpperCase()} · {r.kind}
            </b>
            <p>
              {new Date(r.created_at).toLocaleString("en-IN", {
                timeZone: "Asia/Kolkata",
              })}{" "}
              IST
            </p>
            <p>
              {r.customer_name} · {r.reply}
            </p>
            {r.service && (
              <strong>
                {r.service} · {r.variant} {r.quantity > 0 && "× " + r.quantity}
              </strong>
            )}
            {r.preferred_date && (
              <p>
                {r.preferred_date} · {r.slot} IST
              </p>
            )}
            <p>{r.details}</p>
            <label className="pp-field">
              Status
              <select
                value={r.status}
                disabled={saving}
                onChange={(e) => void update(r.id, e.target.value)}
              >
                {states.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </article>
        ))}
      </div>
      <div className="pp-tools">
        <button
          disabled={loading || saving || page === 0}
          onClick={() => go(page - 1)}
        >
          Previous
        </button>
        Page {page + 1}
        <button
          disabled={loading || saving || rows.length <= 20}
          onClick={() => go(page + 1)}
        >
          Next
        </button>
      </div>
    </section>
  );
}
