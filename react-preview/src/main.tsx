import React from "react";
import ReactDOM from "react-dom/client";
import { HashRouter } from "react-router-dom";
import Storefront from "./Storefront";
import { supabase } from "./lib/supabase";
import "./storefront.css";
import type { Design } from "./types";

const root = ReactDOM.createRoot(document.getElementById("root")!);
async function loadGallery(): Promise<Design[]> {
  if (!supabase) throw Error("Gallery unavailable");
  const { data, error } = await supabase
    .from("designs")
    .select("id,title,category,image_url,description,is_published,created_at")
    .eq("is_published", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
const adminRoute = () => location.hash.startsWith("#/admin");
const admin = adminRoute();
const blogRoute = () => location.hash.startsWith("#/blog");
const blog = blogRoute();
window.addEventListener("hashchange", () => {
  if (adminRoute() !== admin || blogRoute() !== blog) location.reload();
});
if (blog) {
  import("./cms/Blog").then(({ Blog }) => root.render(<Blog home="#/" />));
} else if (admin) {
  import("./App").then(({ default: App }) =>
    root.render(
      <HashRouter>
        <App />
      </HashRouter>,
    ),
  );
} else {
  root.render(
    <React.StrictMode>
      <Storefront
        loadGallery={loadGallery}
        submit={async (entry) => {
          if (!supabase) throw Error("Not configured");
          const { created, ...request } = entry;
          const { error, data } = await supabase
            .rpc("submit_studio_request", { payload: request })
            .abortSignal(AbortSignal.timeout(18000));
          if (error || data !== entry.id) throw Error("Request not confirmed");
        }}
      />
    </React.StrictMode>,
  );
}
