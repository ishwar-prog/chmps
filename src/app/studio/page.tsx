"use client";
import { useEffect, useRef, useState } from "react";
import {
  PanelLeft,
  Plus,
  History,
  Settings,
  User,
  ArrowUp,
  ImagePlus,
  Link2,
  X,
  Check,
  ChevronDown,
  Pencil,
  Trash2,
  Clapperboard,
  Download,
  RotateCcw,
  LoaderCircle,
} from "lucide-react";
import { Logo, Mascot } from "../brand";
import { looks } from "../directions";
import { list, save, remove, getProject } from "./drafts";
import type { Message } from "@/db/schema";
import type { Board } from "./types";
import "./studio.css";
function Thumb({ i }: { i: number }) {
  return i === 6 ? <Pencil /> : <img src={`/${i}.jpg`} alt="" />;
}
function Refs({
  refs,
  onRemove,
}: {
  refs: Message["refs"];
  onRemove?: (i: number) => void;
}) {
  return (
    <div className="refs">
      {refs.map(({ src, name }, i) => (
        <span key={i}>
          {src.startsWith("data:") ? (
            <img src={src} alt="" />
          ) : (
            <Link2 size={16} />
          )}
          <span title={name}>{name}</span>
          {onRemove && (
            <button aria-label="Remove reference" onClick={() => onRemove(i)}>
              <X />
            </button>
          )}
        </span>
      ))}
    </div>
  );
}
export default function Studio() {
  const [open, sidebar] = useState(false),
    [mobile, setMobile] = useState(false),
    [menu, pop] = useState(""),
    [panel, show] = useState(""),
    [style, choose] = useState(2),
    [prompt, type] = useState(""),
    [refs, attach] = useState<Message["refs"]>([]),
    [url, link] = useState(""),
    [history, update] = useState<Awaited<ReturnType<typeof list>>>([]),
    [project, select] = useState<Awaited<ReturnType<typeof getProject>> | null>(
      null,
    ),
    [busy, status] = useState(""),
    [error, warn] = useState(""),
    [name, rename] = useState("Guest"),
    [enter, shortcut] = useState(true),
    [board, result] = useState<Board>(),
    [format, ratio] = useState("16:9");
  const field = useRef<HTMLTextAreaElement>(null),
    file = useRef<HTMLInputElement>(null),
    modal = useRef<HTMLDialogElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  function refresh() {
    list()
      .then(update)
      .catch(() => warn("Project history is unavailable. Please reload."));
  }
  useEffect(() => {
    refresh();
    const media = window.matchMedia("(max-width: 760px)");
    const resize = () => {
      setMobile(media.matches);
      sidebar(!media.matches);
    };
    resize();
    media.addEventListener("change", resize);
    rename(localStorage.motionName || "Guest");
    shortcut(localStorage.motionEnter !== "no");
    const val = Number(new URLSearchParams(location.search).get("style") ?? 2);
    if (looks[val]) choose(val);
    const close = (e: MouseEvent) => {
      if (!(e.target as Element).closest(".controls")) pop("");
    };
    document.addEventListener("pointerdown", close);
    return () => {
      media.removeEventListener("change", resize);
      document.removeEventListener("pointerdown", close);
    };
  }, []);
  useEffect(() => {
    if (panel) modal.current?.showModal();
    else modal.current?.close();
  }, [panel]);
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [project, busy, error, board]);
  useEffect(() => {
    const el = field.current!;
    el.style.height = "auto";
    el.style.height = Math.min(180, Math.max(74, el.scrollHeight)) + "px";
  }, [prompt]);
  async function produce(
    action: string,
    id = project?.id,
    edit?: { index: number; beats: number; text?: string },
  ) {
    if (!id) return;
    warn("");
    status("Connecting to Motion Lab");
    try {
      const res = await fetch("/api/production", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, format, edit }),
      });
      if (!res.ok) throw Error("Production unavailable. Your brief is saved.");
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          const data = JSON.parse(line);
          if (data.error) throw Error(data.error);
          if (data.progress) status(data.progress);
          if (data.board) result(data.board);
        }
      }
    } catch (e) {
      warn((e as Error).message);
    } finally {
      status("");
    }
  }
  async function send() {
    if (!prompt.trim() || busy) return;
    pop("");
    warn("");
    status("Saving brief");
    try {
      const next = await save(project?.id, {
        prompt: prompt.trim(),
        refs,
        style,
      });
      select(next);
      type("");
      attach([]);
      result(undefined);
      refresh();
      await produce("plan", next.id);
    } catch {
      warn("Could not save the brief. Check your connection and try again.");
      status("");
    }
  }
  async function load(id?: string) {
    if (busy) return;
    show("");
    if (mobile) sidebar(false);
    warn("");
    pop("");
    attach([]);
    type("");
    result(undefined);
    select(null);
    if (!id) {
      field.current?.focus();
      return;
    }
    status("Opening project");
    try {
      const next = await getProject(id);
      select(next);
      choose(next.messages.at(-1)!.style);
      if (next.ready) await produce("state", id);
    } catch {
      warn("Unable to open this project.");
    } finally {
      status("");
    }
  }
  function addImage(f?: File) {
    if (!f) return;
    pop("");
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
      f.size > 3000000
    )
      return warn("Choose a PNG, JPEG or WebP under 3 MB.");
    const reader = new FileReader();
    reader.onload = () =>
      attach((old) => [...old, { name: f.name, src: String(reader.result) }]);
    reader.readAsDataURL(f);
  }
  function recent(all = false) {
    return history.length ? (
      history.slice(0, all ? undefined : 6).map((p) => (
        <div className="project" key={p.id}>
          <button
            disabled={!!busy}
            className={project?.id === p.id ? "current" : ""}
            onClick={() => load(p.id)}
          >
            <strong>{p.title}</strong>
            <time>
              {new Date(p.updated).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </time>
          </button>
          {all && (
            <button
              className="icon"
              disabled={!!busy}
              aria-label="Delete brief"
              onClick={async () => {
                if (
                  confirm(
                    "Delete this conversation? Engine files are not deleted.",
                  )
                ) {
                  await remove(p.id);
                  if (project?.id === p.id) load();
                  refresh();
                }
              }}
            >
              <Trash2 />
            </button>
          )}
        </div>
      ))
    ) : (
      <p>No projects yet</p>
    );
  }
  return (
    <div
      className="studio"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          pop("");
          if (mobile) sidebar(false);
        }
      }}
    >
      {open && (
        <>
          {mobile && (
            <button
              className="scrim"
              aria-label="Close navigation"
              onClick={() => sidebar(false)}
            />
          )}
          <aside>
            <div className="row">
              <Logo />
              <button
                className="icon"
                aria-label="Collapse sidebar"
                onClick={() => sidebar(false)}
              >
                <PanelLeft />
              </button>
            </div>
            <button className="btn" disabled={!!busy} onClick={() => load()}>
              <Plus />
              New video
            </button>
            <button onClick={() => show("Project history")}>
              <History />
              Project history
            </button>
            <div className="recent">
              <h3>Recent projects</h3>
              {recent()}
            </div>
            <button onClick={() => show("Settings")}>
              <Settings />
              Settings
            </button>
            <button onClick={() => show("Account")}>
              <User />
              {name || "Account"}
            </button>
          </aside>
        </>
      )}
      <main>
        <header>
          {!open && (
            <button
              className="icon"
              aria-label="Open sidebar"
              onClick={() => sidebar(true)}
            >
              <PanelLeft />
            </button>
          )}
          <span>{project?.title || "Motion Lab"}</span>
          <button
            className="icon"
            disabled={!!busy}
            aria-label="New video"
            onClick={() => load()}
          >
            <Plus />
          </button>
        </header>
        <div className={"workspace " + (!project ? "empty" : "")}>
          {!project ? (
            <section>
              <div className="mini">
                <Mascot />
              </div>
              <h1>Let’s make something move.</h1>
              <p>Describe your idea. We’ll take it from there.</p>
            </section>
          ) : (
            <div ref={scroll} className="thread">
              {project.messages.map((m, i) => (
                <article key={i}>
                  <div className="bubble">
                    {m.prompt}
                    <Refs refs={m.refs} />
                    <div className="row">
                      <Thumb i={m.style} />
                      {looks[m.style][0]}
                    </div>
                  </div>
                  <div className="row saved">
                    <img src="/logo.svg" width="30" alt="Chumps" />
                    Brief {i + 1} saved
                  </div>
                </article>
              ))}
              {board && (
                <section>
                  <h2>{board.title}</h2>
                  {board.shots.map((s, i) => (
                    <details key={s.id + s.beats + s.text}>
                      <summary>
                        {s.image && <img src={s.image} alt="" />}
                        <span>{s.text}</span>
                        <small>{s.beats} beats</small>
                        <Pencil size={15} />
                      </summary>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const f = new FormData(e.currentTarget);
                          produce("edit", project.id, {
                            index: i,
                            beats: Number(f.get("beats")),
                            text: f.get("copy")?.toString(),
                          });
                        }}
                      >
                        {s.editable && (
                          <input name="copy" defaultValue={s.text} required />
                        )}
                        <label>
                          Beats{" "}
                          <input
                            type="number"
                            name="beats"
                            defaultValue={s.beats}
                            min="2"
                            max="96"
                          />
                        </label>
                        <button disabled={!!busy}>Save shot</button>
                      </form>
                    </details>
                  ))}
                  <div className="row">
                    <select
                      value={format}
                      onChange={(e) => ratio(e.target.value)}
                    >
                      <option>16:9</option>
                      <option>9:16</option>
                    </select>
                    <button
                      className="btn"
                      disabled={!!busy}
                      onClick={() => produce("render")}
                    >
                      <Clapperboard />
                      Render video
                    </button>
                    <button onClick={() => show("Version history")}>
                      <History />
                      Versions
                    </button>
                  </div>
                  {board.files.map((f) => (
                    <div key={f.url}>
                      <video controls preload="metadata" src={f.url} />
                      <a download href={f.url} className="row">
                        <Download size={18} />
                        {f.name}
                      </a>
                    </div>
                  ))}
                  {board.files.length > 0 && (
                    <button onClick={() => field.current?.focus()}>
                      Create another version
                    </button>
                  )}
                </section>
              )}
              {!board && !busy && !error && (
                <button onClick={() => produce("plan")}>Plan storyboard</button>
              )}
            </div>
          )}
          {busy && (
            <div role="status" className="notice row">
              <LoaderCircle className="animate-spin" />
              {busy}
            </div>
          )}
          {error && (
            <div role="alert" className="notice">
              {error}{" "}
              {project && !busy && (
                <button onClick={() => produce(board ? "state" : "plan")}>
                  <RotateCcw /> {board ? "Reload" : "Retry planning"}
                </button>
              )}
              <button aria-label="Dismiss" onClick={() => warn("")}>
                <X />
              </button>
            </div>
          )}
          <div className="composer">
            <Refs
              refs={refs}
              onRemove={(i) => attach(refs.filter((_, j) => j !== i))}
            />
            <textarea
              ref={field}
              aria-label="Video prompt"
              disabled={!!busy}
              placeholder={
                project
                  ? "Describe what you’d like to change..."
                  : "Describe the video you want to create..."
              }
              value={prompt}
              onChange={(e) => type(e.target.value)}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing &&
                  (enter || e.ctrlKey || e.metaKey)
                ) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <div
              className="controls"
              onKeyDown={(e) => {
                if (menu && ["ArrowUp", "ArrowDown"].includes(e.key)) {
                  e.preventDefault();
                  const items = Array.from(
                    e.currentTarget.querySelectorAll<HTMLButtonElement>(
                      ".popup button",
                    ),
                  );
                  items[
                    (items.indexOf(
                      document.activeElement as HTMLButtonElement,
                    ) +
                      (e.key === "ArrowDown" ? 1 : -1) +
                      items.length) %
                      items.length
                  ]?.focus();
                }
              }}
            >
              <button
                aria-label="Add reference"
                aria-expanded={menu === "ref"}
                disabled={!!busy || refs.length >= 4}
                onClick={() => pop(menu === "ref" ? "" : "ref")}
              >
                <Plus />
                <span>Reference</span>
              </button>
              <input
                hidden
                ref={file}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  addImage(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              <button
                disabled={!!busy}
                aria-label={"Design: " + looks[style][0]}
                aria-expanded={menu === "design"}
                onClick={() => pop(menu === "design" ? "" : "design")}
              >
                <Thumb i={style} />
                {looks[style][0]}
                <ChevronDown />
              </button>
              <button
                className="send"
                aria-label="Send brief"
                disabled={!prompt.trim() || !!busy}
                onClick={send}
              >
                <ArrowUp />
              </button>
              {menu === "design" && (
                <div className="popup designs">
                  {looks.map(([label], i) => (
                    <button
                      key={label}
                      aria-pressed={i === style}
                      onClick={() => {
                        choose(i);
                        pop("");
                        field.current?.focus();
                      }}
                    >
                      <Thumb i={i} />
                      {label}
                      {i === style && <Check />}
                    </button>
                  ))}
                </div>
              )}
              {menu === "ref" && (
                <div className="popup">
                  <button onClick={() => pop("url")}>
                    <Link2 />
                    Add website link
                  </button>
                  <button onClick={() => file.current?.click()}>
                    <ImagePlus />
                    Image or screenshot
                  </button>
                </div>
              )}
              {menu === "url" && (
                <form
                  className="popup"
                  onSubmit={(e) => {
                    e.preventDefault();
                    attach([...refs, { src: url, name: url }]);
                    link("");
                    pop("");
                    field.current?.focus();
                  }}
                >
                  <input
                    type="url"
                    required
                    autoFocus
                    pattern="https?://.+"
                    placeholder="https://example.com"
                    value={url}
                    onChange={(e) => link(e.target.value)}
                  />
                  <button>Add link</button>
                </form>
              )}
            </div>
          </div>
          <p className="hint">
            {style === 6
              ? looks[6][2]
              : enter
                ? "Enter to send, Shift + Enter for a new line"
                : "Ctrl / ⌘ + Enter to send"}
          </p>
        </div>
      </main>
      <dialog ref={modal} onClose={() => show("")}>
        <div className="row">
          <h2>{panel}</h2>
          <button className="icon" aria-label="Close" onClick={() => show("")}>
            <X />
          </button>
        </div>
        {panel === "Project history" ? (
          recent(true)
        ) : panel === "Version history" ? (
          board?.versions.map((v) => (
            <p key={v.id}>
              {v.what} — {new Date(v.at).toLocaleString()}
            </p>
          ))
        ) : panel === "Settings" ? (
          <label>
            <input
              type="checkbox"
              checked={enter}
              onChange={(e) => {
                shortcut(e.target.checked);
                localStorage.motionEnter = e.target.checked ? "yes" : "no";
              }}
            />{" "}
            Enter to send
          </label>
        ) : (
          <>
            <label>
              Display name
              <input
                value={name}
                maxLength={30}
                onChange={(e) => {
                  rename(e.target.value);
                  localStorage.motionName = e.target.value;
                }}
              />
            </label>
            <p>
              Guest workspace. Your projects are linked to this browser’s
              cookie.
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}
