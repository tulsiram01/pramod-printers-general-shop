import { supabase } from "./lib/supabase";
import type { Design } from "./types";
const cache = "pp-public-gallery-v1";

export async function loadStudioGallery(
  signal: AbortSignal,
): Promise<{ rows: Design[]; offline: boolean }> {
  try {
    if (!supabase) throw Error();
    const { data, error } = await supabase
      .from("designs")
      .select("id,title,category,image_url,description,is_published,created_at")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .abortSignal(signal);
    if (error || signal.aborted) throw Error();
    const rows = (data ?? []) as Design[];
    try {
      localStorage.setItem(cache, JSON.stringify({ at: Date.now(), rows }));
    } catch {
      /* Optional offline cache. */
    }
    return { rows, offline: false };
  } catch {
    let rows: Design[] = [];
    try {
      const old = JSON.parse(localStorage.getItem(cache) || "null");
      if (old && Date.now() - old.at < 86400000 && Array.isArray(old.rows))
        rows = old.rows.filter((d: Design) => d.is_published === true);
    } catch {
      /* No readable cache. */
    }
    return { rows, offline: true };
  }
}

type Submission = {
  id: string;
  kind: string;
  service: string;
  option: string;
  quantity: number;
  date: string;
  slot: string;
  name: string;
  reply: string;
  details: string;
};
export async function sendStudioRequest(request: Submission) {
  if (!supabase) throw Error("unavailable");
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 20000);
  try {
    const { data, error } = await supabase
      .rpc("submit_studio_request", { payload: request })
      .abortSignal(abort.signal);
    if (!error && data === request.id) return;
    // Only a missing RPC allows use of the original app endpoint. Never
    // resubmit through a second channel after an ambiguous network failure.
    if (error?.code !== "PGRST202") throw Error("unconfirmed");
    if (!/^[6-9]\d{9}$/.test(request.reply)) throw Error("mobile-required");
    const order = request.kind === "order";
    const subject = [
      request.kind,
      request.service,
      "PP-" + request.id.slice(0, 8).toUpperCase(),
    ]
      .filter(Boolean)
      .join(" · ");
    const result = await supabase
      .rpc("pp_submit_request", {
        p_kind: order ? "orders" : "enquiries",
        p_name: request.name,
        p_phone: request.reply,
        p_subject: subject,
        p_quantity: order ? request.quantity : 1,
        p_details: [
          request.option,
          request.date && request.date + " " + request.slot + " IST",
          request.details,
        ]
          .filter(Boolean)
          .join("\n"),
      })
      .abortSignal(abort.signal);
    if (result.error || result.data === false) throw Error("unconfirmed");
  } finally {
    clearTimeout(timer);
  }
}
