import { getProject } from "../../studio/drafts";
import { looks } from "../../directions";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { eq } from "drizzle-orm";
import type { Board } from "../../studio/types";
const describe = (s: Shot) =>
  s.lines?.join(" / ") || s.caption || s.shows || s.label || s.cta || s.type;
const host = process.env.MOTION_WEB_URL || "http://127.0.0.1:5100";
type Shot = {
  id: string;
  beats: number;
  type: string;
  lines?: string[];
  shows?: string;
  label?: string;
  caption?: string;
  cta?: string;
};
type State = {
  dir: string;
  video: { title: string; shots: Shot[] };
  frames: Record<string, { url: string; stale: boolean }>;
  renders: Board["files"];
  versions: Board["versions"];
};
type Outcome<T> = {
  status: string;
  data: T;
  problems?: string[];
  error?: string;
  text: string;
};
async function request<T>(path: string, body?: object) {
  const binary = body instanceof Uint8Array;
  const res = await fetch(host + path, {
    cache: "no-store",
    method: body ? "POST" : "GET",
    headers: body
      ? {
          "content-type": binary
            ? "application/octet-stream"
            : "application/json",
        }
      : {},
    body: binary
      ? new Uint8Array(body)
      : body
        ? JSON.stringify(body)
        : undefined,
  }).catch(() => {
    throw Error(
      "Brief saved. The motion engine is offline. Start mgs web with a planning model, then retry.",
    );
  });
  const data = await res.json();
  if (!res.ok)
    throw Error(
      data.error || data.problems?.join(" ") || `Motion service: ${res.status}`,
    );
  return data as T;
}
export async function POST(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return new Response(null, { status: 400 });
  const { id, action, format, edit } = await req.json();
  const draft = await getProject(id);
  const stream = new ReadableStream({
    async start(c) {
      const emit = (data: object) => {
        if (c.desiredSize !== null)
          c.enqueue(new TextEncoder().encode(JSON.stringify(data) + "\n"));
      };
      async function run<T = unknown>(
        cmd: string,
        input: object,
        label: string,
      ) {
        emit({ progress: label });
        const data = await request<Outcome<T> & { job?: string }>(
          "/v1/" + cmd,
          input,
        );
        let outcome: Outcome<T> = data;
        if (data.job) {
          for (;;) {
            await new Promise((r) => setTimeout(r, 1100));
            const job = await request<{
              status: string;
              progress: string;
              outcome: Outcome<T>;
            }>("/v1/jobs/" + data.job);
            if (job.status === "finished") {
              outcome = job.outcome;
              break;
            }
            emit({ progress: job.progress || `${label} — ${job.status}` });
          }
        }
        if (outcome?.status !== "done")
          throw Error(
            outcome?.problems?.join(" ") ||
              outcome?.error ||
              outcome?.text ||
              "The job ended without an outcome.",
          );
        return outcome.data;
      }
      try {
        let project = draft.engine;
        if (!project) {
          if (action !== "plan") throw Error("Plan a storyboard first.");
          await request("/v1");
          project = (
            await run<{ id: string }>(
              "new",
              { name: draft.title.slice(0, 40) },
              "Creating project",
            )
          ).id;
          await db
            .update(projects)
            .set({ engine: project })
            .where(eq(projects.id, id));
        }
        const path = "/web/projects/" + project;
        const state = () => request<State>(path);
        if (!draft.ready && action !== "plan")
          throw Error("Plan a storyboard first.");
        if (action === "plan") {
          const m = draft.messages.at(-1)!;
          const look = looks[m.style][1];
          const text =
            draft.messages
              .map((v, i) => (i ? "Revision request: " : "") + v.prompt)
              .join("\n\n") +
            "\nVisual direction: " +
            (look || "Custom. Follow the written direction and references.");
          await run("brief", { project, text }, "Saving direction");
          for (const [i, ref] of m.refs.entries()) {
            const name =
              "ref-" +
              draft.messages.length +
              "-" +
              i +
              "-" +
              crypto.randomUUID().slice(0, 6);
            if (ref.src.startsWith("http"))
              await run(
                "capture",
                { project, url: ref.src, name },
                "Capturing website",
              );
            else {
              emit({ progress: "Extracting screenshot" });
              const shot = await request<{
                path: string;
                width: number;
                height: number;
              }>(
                path +
                  "/upload?kind=screenshot&file=" +
                  encodeURIComponent(ref.name) +
                  "&name=" +
                  name,
                Buffer.from(ref.src.split(",")[1], "base64"),
              );
              const { regions } = await request<{ regions: object[] }>(
                path + "/regions",
                { upload: shot.path },
              );
              await request(path + "/screen", {
                upload: shot.path,
                name,
                width: shot.width,
                height: shot.height,
                regions,
                replace: true,
              });
            }
          }
          const builtIn = look === "machined" || look === "gradient-pop";
          await run(
            "plan",
            { project, guided: true, ...(builtIn ? { look } : {}) },
            "Planning",
          );
          if (!builtIn) {
            // The guided planner only composes built-in shots. Keep the approved engine timing and copy, and have mgs write the scenes in the selected medium.
            const { video } = await state();
            const shots = video.shots.map((shot) => ({
              id: shot.id,
              beats: shot.beats,
              type: "custom",
              scene: `v${draft.messages.length}-${shot.id}`,
              shows:
                `${describe(shot)}. ${look || "Custom"} direction: ${m.prompt}`.slice(
                  0,
                  240,
                ),
            }));
            const custom = {
              ...video,
              style: look ? { look } : { mix: { medium: "own" } },
              shots,
            };
            await run(
              "save",
              { project, file: "video.json", text: JSON.stringify(custom) },
              "Setting creative direction",
            );
            for (const shot of shots)
              await run(
                "write",
                { project, shot: shot.id, software: true },
                `Drawing ${shot.id}`,
              );
          }
          await db
            .update(projects)
            .set({ ready: 1 })
            .where(eq(projects.id, id));
        } else if (action === "edit") {
          const { video } = await state();
          const s = video.shots[Number(edit.index)];
          s.beats = Number(edit.beats);
          if (typeof edit.text === "string") {
            if (s.lines) s.lines = edit.text.split(" / ");
            else if (s.caption) s.caption = edit.text;
          }
          await run(
            "save",
            { project, file: "video.json", text: JSON.stringify(video) },
            "Saving shot",
          );
        }
        if (["plan", "edit"].includes(action))
          await run(
            "storyboard",
            { project, software: true },
            "Drawing storyboard",
          );
        if (action === "render") {
          const { dir } = await state();
          await run("check", { project, software: true }, "Checking shots");
          await run(
            "render",
            {
              project,
              format: [format === "9:16" ? format : "16:9"],
              out: dir + "/renders",
              software: true,
            },
            "Rendering",
          );
        }
        const s = await state();
        const media = (url: string) =>
          `/api/media?id=${id}&file=${encodeURIComponent(url)}`;
        const board: Board = {
          title: s.video.title,
          shots: s.video.shots.map((v) => ({
            id: v.id,
            beats: v.beats,
            text: describe(v),
            editable: !!(v.lines || v.caption),
            image:
              s.frames[v.id] && !s.frames[v.id].stale
                ? media(s.frames[v.id].url)
                : undefined,
          })),
          files: s.renders.map((f) => ({ name: f.name, url: media(f.url) })),
          versions: s.versions,
        };
        emit({ board });
      } catch (e) {
        const message = (e as Error).message;
        emit({
          error: message.includes("no model answers")
            ? "Brief saved. The planning model is not connected to the motion engine."
            : message.slice(0, 700),
        });
      } finally {
        if (c.desiredSize !== null) c.close();
      }
    },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Cache-Control": "no-store",
    },
  });
}
