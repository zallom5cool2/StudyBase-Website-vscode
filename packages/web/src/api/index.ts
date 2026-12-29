import type { RouterClient } from "@orpc/server";
import { createApp } from "./__core/app";
import { breaks } from "./routes/breaks";
import { exams } from "./routes/exams";
import { goals } from "./routes/goals";
import { nexus } from "./routes/nexus";
import { noteImages } from "./routes/note-images";
import { notes } from "./routes/notes";
import { ping } from "./routes/ping";
import { reminders } from "./routes/reminders";
import { schedule } from "./routes/schedule";
import { settings } from "./routes/settings";
import { subjects } from "./routes/subjects";
import { tasks } from "./routes/tasks";
import { wellbeing } from "./routes/wellbeing";

export const router = {
  ping,
  subjects,
  tasks,
  exams,
  breaks,
  goals,
  wellbeing,
  notes,
  noteImages,
  reminders,
  nexus,
  schedule,
  settings,
};

export type AppRouter = typeof router;
/** Typed client for the router — used by the web and mobile api clients. */
export type AppRouterClient = RouterClient<AppRouter>;

const app = createApp(router);

export default app;
