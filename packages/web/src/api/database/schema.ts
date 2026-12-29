import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** Subjects the student takes. Dates everywhere are stored as YYYY-MM-DD text. */
export const subjects = sqliteTable("subjects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#8CE8FF"),
  teacher: text("teacher"),
  /** Self-rated score level: perfect | high | mid | low. Null until set. */
  level: text("level"),
  orderIndex: integer("order_index").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Homework, assignments, projects and revision. kind drives which tracker shows it. */
export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  subjectId: integer("subject_id"),
  kind: text("kind").notNull().default("homework"),
  dueDate: text("due_date").notNull(),
  tonight: integer("tonight", { mode: "boolean" }).notNull().default(false),
  /** Pinned tasks float to the top of every task list, in any view. */
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  priority: text("priority").notNull().default("normal"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const exams = sqliteTable("exams", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  subjectId: integer("subject_id"),
  date: text("date").notNull(),
  time: text("time"),
  notes: text("notes"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** School breaks. kind: "break" (mid-term, eid, etc.) or "summer". */
export const breaks = sqliteTable("breaks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  kind: text("kind").notNull().default("break"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Monthly goals, grouped by YYYY-MM. */
export const goals = sqliteTable("goals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  month: text("month").notNull(),
  title: text("title").notNull(),
  completed: integer("completed", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Small key/value store. Used for the PIN lock so it works on every device. */
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

/** Personal note cards. Free text, newest first, optional subject tag. */
export const notes = sqliteTable("notes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title"),
  body: text("body").notNull(),
  subjectId: integer("subject_id"),
  pinned: integer("pinned", { mode: "boolean" }).notNull().default(false),
  /** Archived notes leave the essential Notes page and live in their subject file. */
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Images stored in the archive. subjectId is the file it belongs to (null = Unfiled).
 * noteId set = attached to that note; noteId null = loose in the subject's gallery.
 */
export const noteImages = sqliteTable("note_images", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectId: integer("subject_id"),
  noteId: integer("note_id"),
  objectKey: text("object_key").notNull(),
  caption: text("caption"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** Plain text reminders. No dates — they just sit there until ticked off. */
export const reminders = sqliteTable("reminders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  text: text("text").notNull(),
  done: integer("done", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * Every line of conversation with N.E.X.U.S., oldest first by id.
 *
 * This is what gives him memory. It lives in the database rather than the page so
 * the same conversation follows Selim from his phone to his laptop, and survives a
 * refresh. role is "user" or "assistant".
 */
export const nexusMessages = sqliteTable("nexus_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  role: text("role").notNull(),
  content: text("content").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/**
 * The one-sentence N.E.X.U.S. line shown on Home, cached by day so opening Home
 * twenty times costs one AI call instead of twenty.
 */
export const nexusDaily = sqliteTable("nexus_daily", {
  date: text("date").primaryKey(),
  line: text("line").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

/** One row per day: sleep, study load and time off. */
export const wellbeing = sqliteTable("wellbeing", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  date: text("date").notNull().unique(),
  sleepHours: real("sleep_hours").notNull().default(0),
  studyMinutes: integer("study_minutes").notNull().default(0),
  offMinutes: integer("off_minutes").notNull().default(0),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});
