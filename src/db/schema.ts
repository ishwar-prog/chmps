import {
  integer,
  pgTable,
  uuid,
  text,
  jsonb,
  timestamp,
} from "drizzle-orm/pg-core";
export type Message = {
  prompt: string;
  style: number;
  refs: { name: string; src: string }[];
};
export const projects = pgTable("motion_briefs", {
  id: uuid().primaryKey().defaultRandom(),
  owner: text().notNull(),
  title: text().notNull(),
  messages: jsonb().$type<Message[]>().notNull(),
  engine: text(),
  ready: integer().default(0).notNull(),
  updated: timestamp().defaultNow().notNull(),
});
