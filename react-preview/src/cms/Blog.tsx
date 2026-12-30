"use client";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  ArrowDown,
  ImagePlus,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Heading,
  AlignLeft,
  Save,
  BookOpen,
  Upload,
  Images,
} from "lucide-react";
import { checkImage, dateLabel, uid, type Block, type Story } from "./model";
import { stories, storeStory, upload, photoURL } from "./data";
import "./cms.css";

function Photo({ block, title }: { block: Block; title: string }) {
  const [url, show] = useState(""),
    [bad, fail] = useState(false);
  useEffect(() => {
    let active = true,
      used = "";
    show("");
    fail(false);
    if (block.src)
      photoURL(block.src)
        .then((value) => {
          if (active) {
            used = value;
            show(value);
          } else if (value.startsWith("blob:")) URL.revokeObjectURL(value);
        })
        .catch(() => {
          if (active) fail(true);
        });
    return () => {
      active = false;
      if (used.startsWith("blob:")) URL.revokeObjectURL(used);
    };
  }, [block.src]);
  if (bad) return <small>Image unavailable · फ़ोटो उपलब्ध नहीं</small>;
  return url ? (
    <img
      src={url}
      alt={block.text || title}
      loading="lazy"
      onError={() => fail(true)}
    />
  ) : (
    <span>…</span>
  );
}
function Article({ story }: { story: Story }) {
  return (
    <article className="cm-article">
      <small>
        {story.category} · {dateLabel(story.updated)}
      </small>
      <h2>{story.title}</h2>
      {story.blocks.map((b, i) =>
        b.type === "image" ? (
          <figure key={i}>
            <Photo block={b} title={story.title} />
            {b.text && <figcaption>{b.text}</figcaption>}
          </figure>
        ) : b.type === "heading" ? (
          <h3 key={i}>{b.text}</h3>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </article>
  );
}
const blank = (): Block => ({ type: "paragraph", text: "" });
const language = () => {
  try {
    return localStorage.getItem("pp:hindi") === "true";
  } catch {
    return false;
  }
};
export function Blog({
  admin = false,
  design = false,
  hi: setting,
  home = "/",
}: {
  admin?: boolean;
  design?: boolean;
  hi?: boolean;
  home?: string;
}) {
  const [hindi, setHindi] = useState(false),
    hi = setting ?? hindi,
    t = (a: string, b: string) => (hi ? b : a);
  const [items, list] = useState<Story[]>([]),
    [loading, load] = useState(true),
    [busy, wait] = useState(false),
    [read, view] = useState<Story | null>(null);
  const [draft, edit] = useState<Story | null>(null),
    [preview, see] = useState(false),
    [error, fail] = useState(""),
    [note, say] = useState(""),
    [query, search] = useState("");
  const [dirty, changed] = useState(false),
    file = useRef<HTMLInputElement>(null),
    position = useRef({ at: 0, cursor: -1, replace: false });
  const top = useRef<HTMLElement>(null);
  const kind = design ? "design" : "blog";
  const title = design
    ? t("Gallery designs", "गैलरी डिज़ाइन")
    : t("Blog", "ब्लॉग");
  function up() {
    requestAnimationFrame(() =>
      top.current?.scrollIntoView({ block: "start" }),
    );
  }
  async function refresh() {
    load(true);
    fail("");
    try {
      list(await stories(kind, !admin));
    } catch {
      fail(
        t(
          "Could not load this section. Check the connection or database setup.",
          "डेटा लोड नहीं हुआ। कनेक्शन या डेटाबेस सेटअप जाँचें।",
        ),
      );
    } finally {
      load(false);
    }
  }
  useEffect(() => {
    setHindi(language());
    void refresh();
  }, [kind, admin]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function start(story?: Story) {
    see(false);
    fail("");
    say("");
    changed(false);
    up();
    edit(
      story ?? {
        id: uid(),
        kind,
        title: "",
        category: design ? "शादी कार्ड" : t("Printing", "प्रिंटिंग"),
        blocks: [blank()],
        published: false,
        updated: Date.now(),
      },
    );
  }
  function patch(p: Partial<Story>) {
    if (draft) {
      edit({ ...draft, ...p });
      changed(true);
      say("");
    }
  }
  function splice(at: number, count: number, ...blocks: Block[]) {
    if (!draft) return;
    const arr = draft.blocks.slice();
    arr.splice(at, count, ...blocks);
    patch({ blocks: arr.length ? arr : [blank()] });
  }
  function move(i: number, by: number) {
    if (!draft) return;
    const a = draft.blocks.slice();
    a.splice(i + by, 0, ...a.splice(i, 1));
    patch({ blocks: a });
  }
  function choose(at: number, cursor = -1, replace = false) {
    position.current = { at, cursor, replace };
    file.current?.click();
  }
  async function insert(f: File) {
    if (!draft) return;
    wait(true);
    fail("");
    const { at, cursor, replace } = position.current;
    try {
      checkImage(f);
      const src = await upload(f);
      const image: Block = {
        type: "image",
        src,
        text: replace ? draft.blocks[at].text : "",
      };
      if (replace) splice(at, 1, image);
      else if (cursor >= 0) {
        const b = draft.blocks[at],
          left = b.text.slice(0, cursor),
          right = b.text.slice(cursor);
        splice(at, 1, ...(left ? [{ ...b, text: left }] : []), image, {
          type: "paragraph",
          text: right,
        });
      } else splice(at, 0, image);
    } catch {
      fail(
        t(
          "Upload failed. Use a JPG, PNG or WebP up to 5 MB and check storage access.",
          "फ़ोटो अपलोड नहीं हुआ। 5 MB तक की JPG, PNG या WebP चुनें और स्टोरेज जाँचें।",
        ),
      );
    } finally {
      wait(false);
    }
  }
  async function persist(published: boolean) {
    if (!draft || busy) return;
    const blocks = draft.blocks.filter((b) => b.src || b.text.trim());
    if (
      !draft.title.trim() ||
      !draft.category.trim() ||
      !blocks.length ||
      (design && !blocks.some((b) => b.src))
    )
      return fail(
        t(
          "Add a title, category and content. Designs require an image.",
          "शीर्षक, कैटेगरी और सामग्री भरें। डिज़ाइन के लिए फ़ोटो ज़रूरी है।",
        ),
      );
    if (blocks.length > 100 || JSON.stringify(blocks).length > 130000)
      return fail(t("Please shorten this post.", "कृपया पोस्ट छोटी करें।"));
    wait(true);
    fail("");
    try {
      await storeStory({
        ...draft,
        blocks,
        published,
        title: draft.title.trim(),
        category: draft.category.trim(),
      });
      edit(null);
      see(false);
      changed(false);
      search("");
      say(
        published
          ? t("Published", "प्रकाशित हो गया")
          : t("Saved as draft", "ड्राफ्ट सेव हो गया"),
      );
      up();
      await refresh();
    } catch {
      fail(
        t(
          "Save failed. Your edits are still here.",
          "सेव नहीं हुआ। आपकी सामग्री अभी यहाँ है।",
        ),
      );
    } finally {
      wait(false);
    }
  }
  function cancel() {
    if (
      !dirty ||
      confirm(t("Discard unsaved changes?", "बिना सेव किए वापस जाएँ?"))
    ) {
      edit(null);
      changed(false);
      fail("");
      up();
    }
  }
  const result = items.filter((s) =>
    (s.title + " " + s.category + " " + s.blocks.map((b) => b.text).join(" "))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const homeLink = (
    <a className="cm-button" href={home}>
      {t("Shop", "दुकान")}
    </a>
  );
  if (read)
    return (
      <section className="cms cm-reader" ref={top}>
        <div className="cm-row">
          <button
            onClick={() => {
              view(null);
              up();
            }}
          >
            <BookOpen />
            {t("All posts", "सभी पोस्ट")}
          </button>
          {homeLink}
        </div>
        <Article story={read} />
      </section>
    );
  if (!draft)
    return (
      <section className={"cms" + (admin ? "" : " cm-reader")} ref={top}>
        <div className="cm-row">
          <h2>{title}</h2>
          {admin ? (
            <button className="cm-primary" onClick={() => start()}>
              <Plus />
              {design
                ? t("New design", "नया डिज़ाइन")
                : t("Write post", "पोस्ट लिखें")}
            </button>
          ) : (
            homeLink
          )}
        </div>
        {note && <p role="status">{note}</p>}
        {error && (
          <p role="alert">
            {error}{" "}
            <button onClick={refresh}>{t("Retry", "फिर कोशिश करें")}</button>
          </p>
        )}
        {loading ? (
          <p>{t("Loading…", "लोड हो रहा है…")}</p>
        ) : (
          <>
            {items.length > 0 && (
              <input
                type="search"
                placeholder={t(
                  "Search by title or category",
                  "शीर्षक या कैटेगरी खोजें",
                )}
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            )}
            {!error && !result.length && (
              <div className="cm-sheet">
                <BookOpen />
                <p>
                  {query
                    ? t("No matches", "कोई मिलान नहीं मिला")
                    : admin
                      ? t(
                          "Create your first entry above.",
                          "ऊपर दिए गए बटन से शुरुआत करें।",
                        )
                      : t(
                          "No published posts yet.",
                          "अभी कोई पोस्ट प्रकाशित नहीं हुई है।",
                        )}
                </p>
              </div>
            )}
            <div className="cm-posts">
              {result.map((s) => {
                const cover = s.blocks.find((b) => b.type === "image");
                return (
                  <article key={s.id} className="cm-sheet">
                    {cover && <Photo block={cover} title={s.title} />}
                    <small>
                      {s.category} · {dateLabel(s.updated)}{" "}
                      {admin &&
                        (s.published
                          ? t("· Published", "· प्रकाशित")
                          : t("· Draft", "· ड्राफ्ट"))}
                    </small>
                    <h3>{s.title}</h3>
                    <p>
                      {s.blocks
                        .find((b) => b.type === "paragraph")
                        ?.text.slice(0, 135)}
                    </p>
                    <div className="cm-actions">
                      {admin && (
                        <button onClick={() => start(s)}>
                          <Pencil />
                          {t("Edit", "बदलें")}
                        </button>
                      )}
                      <button
                        onClick={() => {
                          view(s);
                          up();
                        }}
                      >
                        <BookOpen />
                        {t("Read", "पढ़ें")}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
    );
  return (
    <section className="cms" ref={top}>
      <div className="cm-row">
        <h2>{title}</h2>
        <div className="cm-actions">
          <button
            disabled={busy}
            onClick={() => {
              see(!preview);
              up();
            }}
          >
            <Eye />
            {preview ? t("Edit", "संपादन") : t("Preview", "प्रीव्यू")}
          </button>
          <button disabled={busy} onClick={cancel}>
            {t("Cancel", "रद्द करें")}
          </button>
        </div>
      </div>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        ref={file}
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void insert(f);
        }}
      />
      {preview ? (
        <Article story={draft} />
      ) : (
        <fieldset className="cm-sheet" disabled={busy}>
          <div className="cm-fields">
            <label>
              {t("Title", "शीर्षक")}
              <input
                maxLength={150}
                value={draft.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
            </label>
            <label>
              {t("Category", "कैटेगरी")}
              <input
                maxLength={80}
                value={draft.category}
                onChange={(e) => patch({ category: e.target.value })}
              />
            </label>
          </div>
          <p>
            {t(
              "Place the cursor in a paragraph and choose Insert image. JPG, PNG or WebP, up to 5 MB.",
              "पैराग्राफ़ में जहाँ फ़ोटो चाहिए, वहाँ कर्सर रखकर फ़ोटो डालें चुनें। JPG, PNG या WebP, अधिकतम 5 MB।",
            )}
          </p>
          <button onClick={() => choose(0)}>
            <Images />
            {t("Image at top", "सबसे ऊपर फ़ोटो")}
          </button>
          {draft.blocks.map((b, i) => (
            <div className="cm-block" key={i}>
              <div className="cm-row">
                <b>
                  {b.type === "paragraph"
                    ? t("Paragraph", "पैराग्राफ़")
                    : b.type === "heading"
                      ? t("Heading", "उपशीर्षक")
                      : t("Image", "फ़ोटो")}
                </b>
                <div className="cm-actions">
                  <button
                    aria-label="Move up"
                    disabled={!i}
                    onClick={() => move(i, -1)}
                  >
                    <ArrowUp />
                  </button>
                  <button
                    aria-label="Move down"
                    disabled={i === draft.blocks.length - 1}
                    onClick={() => move(i, 1)}
                  >
                    <ArrowDown />
                  </button>
                  <button
                    aria-label="Remove block"
                    onClick={() => {
                      if (
                        (!b.src && !b.text) ||
                        confirm(t("Remove this block?", "यह हिस्सा हटाएँ?"))
                      )
                        splice(i, 1);
                    }}
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
              {b.type === "image" ? (
                <>
                  <Photo block={b} title={draft.title} />
                  <input
                    maxLength={250}
                    aria-label="Caption"
                    placeholder={t(
                      "Caption and image description",
                      "फ़ोटो का विवरण",
                    )}
                    value={b.text}
                    onChange={(e) =>
                      splice(i, 1, { ...b, text: e.target.value })
                    }
                  />
                </>
              ) : (
                <textarea
                  aria-label={b.type}
                  rows={b.type === "paragraph" ? 5 : 2}
                  maxLength={b.type === "paragraph" ? 12000 : 300}
                  placeholder={t("Start writing…", "यहाँ लिखें…")}
                  value={b.text}
                  onChange={(e) => splice(i, 1, { ...b, text: e.target.value })}
                />
              )}
              <div className="cm-actions">
                <button onClick={() => splice(i + 1, 0, blank())}>
                  <AlignLeft />
                  {t("Paragraph", "पैराग्राफ़")}
                </button>
                <button
                  onClick={() =>
                    splice(i + 1, 0, { type: "heading", text: "" })
                  }
                >
                  <Heading />
                  {t("Heading", "उपशीर्षक")}
                </button>
                <button
                  onClick={(e) => {
                    const field = e.currentTarget
                      .closest(".cm-block")
                      ?.querySelector("textarea");
                    if (field) choose(i, field.selectionStart);
                    else choose(i + 1);
                  }}
                >
                  <ImagePlus />
                  {t("Insert image", "फ़ोटो डालें")}
                </button>
                {b.src && (
                  <button onClick={() => choose(i, -1, true)}>
                    <Upload />
                    {t("Replace", "फ़ोटो बदलें")}
                  </button>
                )}
              </div>
            </div>
          ))}
        </fieldset>
      )}
      <div className="cm-save">
        {error && <p role="alert">{error}</p>}
        {busy ? (
          <p role="status">{t("Saving…", "सेव हो रहा है…")}</p>
        ) : (
          <div className="cm-actions">
            <button onClick={() => persist(false)}>
              <Save />
              {draft.published
                ? t("Unpublish to draft", "ड्राफ्ट में वापस लें")
                : t("Save draft", "ड्राफ्ट सेव करें")}
            </button>
            <button className="cm-primary" onClick={() => persist(true)}>
              {draft.published
                ? t("Update post", "अपडेट करें")
                : t("Publish", "प्रकाशित करें")}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
