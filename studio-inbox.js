// Called after the existing Supabase admin role check. RLS also enforces access.
function setupStudioInbox(client) {
  const root = document.getElementById("requests"),
    list = root.querySelector("[data-list]");
  const reload = root.querySelector("button"),
    filter = root.querySelector("select");
  const message = root.querySelector("[role=status]");
  let page = 0;
  const [previous, next] = root.querySelectorAll("[data-page]");
  const line = (tag, value) => {
    const el = document.createElement(tag);
    el.textContent = value;
    return el;
  };
  async function load() {
    list.replaceChildren();
    message.textContent = "Loading…";
    previous.disabled =
      next.disabled =
      reload.disabled =
      filter.disabled =
        true;
    let query = client
      .from("studio_requests")
      .select("*")
      .order("created_at", { ascending: false })
      .range(page * 20, page * 20 + 20);
    if (filter.value) query = query.eq("kind", filter.value);
    const { data, error } = await query;
    reload.disabled = filter.disabled = false;
    previous.disabled = page === 0;
    if (error) {
      message.textContent =
        "Inbox unavailable. Check Supabase setup and access.";
      return;
    }
    message.textContent = data.length
      ? "Page " + (page + 1)
      : "अभी कोई अनुरोध नहीं है।";
    next.disabled = data.length <= 20;
    for (const r of data.slice(0, 20)) {
      const card = document.createElement("article");
      card.append(
        line(
          "strong",
          "PP-" +
            r.id.slice(0, 8).toUpperCase() +
            " · " +
            r.kind +
            " · " +
            new Date(r.created_at).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            }),
        ),
        line("p", r.customer_name + " · " + r.reply),
      );
      if (r.service)
        card.append(
          line(
            "p",
            r.service +
              " · " +
              r.variant +
              (r.quantity ? " × " + r.quantity : ""),
          ),
        );
      if (r.preferred_date)
        card.append(line("p", r.preferred_date + " · " + r.slot + " (IST)"));
      card.append(line("p", r.details));
      const select = document.createElement("select");
      select.setAttribute("aria-label", "Status for " + r.id);
      for (const state of [
        "New",
        "Reviewing",
        "Confirmed",
        "Completed",
        "Declined",
      ])
        select.add(new Option(state, state, false, r.status === state));
      select.onchange = async () => {
        select.disabled = true;
        const result = await client
          .from("studio_requests")
          .update({ status: select.value })
          .eq("id", r.id)
          .select("status")
          .single();
        if (result.error) {
          select.value = r.status;
          message.textContent = "Status update failed.";
        } else {
          r.status = result.data.status;
          message.textContent = "Status saved. No notification sent.";
        }
        select.disabled = false;
      };
      card.append(select);
      list.append(card);
    }
  }
  reload.onclick = load;
  filter.onchange = () => {
    page = 0;
    load();
  };
  previous.onclick = () => {
    page--;
    load();
  };
  next.onclick = () => {
    page++;
    load();
  };
  load();
  if (location.hash === "#requests") root.scrollIntoView();
}
