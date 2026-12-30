import { supabase } from "../lib/supabase";
import type { Customer, Story } from "./model";
function database() {
  if (!supabase) throw Error("Supabase is not configured");
  return supabase;
}
export async function records() {
  const list: Customer[] = [];
  for (let from = 0; ; from += 100) {
    const { data, error } = await database()
      .from("studio_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .range(from, from + 99);
    if (error) throw error;
    for (const r of data)
      list.push({
        id: r.id,
        created: Date.parse(r.created_at),
        kind: r.kind,
        name: r.customer_name,
        reply: r.reply,
        service: r.service,
        option: r.variant,
        quantity: r.quantity,
        date: r.preferred_date || "",
        slot: r.slot,
        details: r.details,
        status: r.status,
      });
    if (data.length < 100) return list;
  }
}
export async function storeRecord(row: Customer) {
  const values = {
    kind: row.kind,
    customer_name: row.name,
    reply: row.reply,
    service: row.service,
    variant: row.option,
    quantity: row.quantity,
    preferred_date: row.date || null,
    slot: row.slot,
    details: row.details,
    status: row.status,
  };
  const table = database().from("studio_requests");
  const query = row.created
    ? table.update(values).eq("id", row.id)
    : table.insert({ ...values, id: row.id });
  const { error } = await query.select("id").single();
  if (error) throw error;
}
export async function stories(kind: Story["kind"], published = false) {
  if (kind !== "blog") throw Error("Use the design manager");
  const list: Story[] = [];
  for (let from = 0; ; from += 10) {
    let q = database()
      .from("studio_posts")
      .select("id,title,category,blocks,published,updated_at")
      .order("updated_at", { ascending: false })
      .order("id")
      .range(from, from + 9);
    if (published) q = q.eq("published", true);
    const { data, error } = await q;
    if (error) throw error;
    for (const row of data)
      list.push({
        kind,
        id: row.id,
        title: row.title,
        category: row.category,
        blocks: row.blocks,
        published: row.published,
        updated: Date.parse(row.updated_at),
      });
    if (data.length < 10) return list;
  }
}
export async function storeStory({
  id,
  title,
  category,
  blocks,
  published,
}: Story) {
  const { error } = await database()
    .from("studio_posts")
    .upsert({
      id,
      title,
      category,
      blocks,
      published,
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (error) throw error;
}
const media = () => database().storage.from("studio-blog");
export async function upload(file: File) {
  const path =
    crypto.randomUUID() +
    "." +
    { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[
      file.type
    ];
  const { error } = await media().upload(path, file, {
    contentType: file.type,
    cacheControl: "0",
  });
  if (error) throw error;
  return path;
}
export async function photoURL(key: string) {
  const { data, error } = await media().download(key);
  if (error) throw error;
  return URL.createObjectURL(data);
}
