import { getProject } from "../../studio/drafts";
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const draft = await getProject(params.get("id") || "");
  const file = params.get("file") || "";
  if (
    !draft.engine ||
    !file.startsWith("/files/" + draft.engine + "/") ||
    !/^\/files\/[\w-]+\/(storyboard|renders)\/[\w.-]+\.(jpg|mp4|webm|mov)(\?v=\d+)?$/.test(
      file,
    )
  )
    return new Response(null, { status: 403 });
  const range = req.headers.get("range");
  const r = await fetch(
    (process.env.MOTION_WEB_URL || "http://127.0.0.1:5100") + file,
    { headers: range ? { range } : {}, cache: "no-store" },
  );
  const headers = new Headers({ "Cache-Control": "private" });
  for (const k of [
    "content-type",
    "content-length",
    "accept-ranges",
    "content-range",
  ])
    if (r.headers.has(k)) headers.set(k, r.headers.get(k)!);
  return new Response(r.body, { headers, status: r.status });
}
