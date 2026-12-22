import type { Profile } from "@/lib/fitness";
import {
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export type StoredProfile = Omit<Profile, "health"> & { health?: Profile["health"] };

export type SessionEntry = {
  exercise: string;
  equipmentType: string;
  weightKg: number | null;
  reps: number;
  sets: number;
  rpe: number | null;
  note?: string;
};

export const memberProfiles = pgTable("member_profiles", {
  id: text("id").primaryKey().default("local"),
  data: jsonb("data").$type<StoredProfile>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const trainingSessions = pgTable("training_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  durationMinutes: integer("duration_minutes").notNull().default(0),
  perceivedEffort: real("perceived_effort"),
  note: text("note"),
  entries: jsonb("entries").$type<SessionEntry[]>().notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
});
