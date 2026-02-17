import express from "express";
import cors from "cors";
import { env } from "./env";
import { ticketsRouter } from "./routes/tickets";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/tickets", ticketsRouter);

app.listen(env.PORT, () => console.log(`API running on http://localhost:${env.PORT}`));
