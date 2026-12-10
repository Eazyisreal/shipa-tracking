import { createApp } from "./app.ts";
import { buildContainer } from "./container.ts";

const databaseUrl = process.env.DATABASE_URL ?? "postgres://tracking:tracking@localhost:5433/tracking";
const port = Number(process.env.PORT ?? 3000);

const container = buildContainer(databaseUrl);
await container.database.sync();

const app = createApp(container, { allowDemoReset: process.env.NODE_ENV !== "production" });
app.listen(port, () => {
  console.log(`Tracking API listening on http://localhost:${port}`);
});
