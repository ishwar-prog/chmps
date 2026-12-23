"use server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { projects as p, type Message } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { looks } from "../directions";
async function owner() {
  const c = await cookies();
  let id = c.get("motion_session")?.value;
  if (!id) {
    id = crypto.randomUUID();
    c.set("motion_session", id, {
      sameSite: "lax",
      httpOnly: true,
      maxAge: 31536000,
      path: "/",
    });
  }
  return id;
}
export async function list() {
  return db
    .select({ id: p.id, title: p.title, updated: p.updated })
    .from(p)
    .where(eq(p.owner, await owner()))
    .orderBy(desc(p.updated));
}
export async function getProject(id: string) {
  const [project] = await db
    .select()
    .from(p)
    .where(and(eq(p.id, id), eq(p.owner, await owner())));
  if (!project) throw Error("Missing project");
  return project;
}
export async function save(id: string | undefined, m: Message) {
  if (
    typeof m.prompt !== "string" ||
    !m.prompt.trim() ||
    m.prompt.length > 20000 ||
    !Number.isInteger(m.style) ||
    !looks[m.style] ||
    !Array.isArray(m.refs) ||
    m.refs.length > 4 ||
    m.refs.some(
      (r) =>
        typeof r.name !== "string" ||
        typeof r.src !== "string" ||
        !/^https?:\/\/|^data:image\/(png|jpeg|webp);base64,/.test(r.src),
    )
  )
    throw Error("Invalid message");
  const token = await owner();
  if (id) {
    const old = await getProject(id);
    return (
      await db
        .update(p)
        .set({ messages: [...old.messages, m], ready: 0, updated: new Date() })
        .where(and(eq(p.id, id), eq(p.owner, token)))
        .returning()
    )[0];
  }
  return (
    await db
      .insert(p)
      .values({
        owner: token,
        title:
          m.prompt
            .split("\n")[0]
            .replace(/^(create|make|generate) (a |an )?/i, "")
            .slice(0, 60) || "New video",
        messages: [m],
      })
      .returning()
  )[0];
}
export async function remove(id: string) {
  await db.delete(p).where(and(eq(p.id, id), eq(p.owner, await owner())));
}
