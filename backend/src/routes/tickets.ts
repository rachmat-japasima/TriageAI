import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db";
import { triageQueue } from "../jobs/queue";

export const ticketsRouter = Router();

const CreateTicketSchema = z.object({
  customerEmail: z.string().email().optional(),
  subject: z.string().min(1),
  complaint: z.string().min(1),
});

ticketsRouter.post("/", async (req, res) => {
  const parsed = CreateTicketSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const ticket = await prisma.ticket.create({
    data: {
      customerEmail: parsed.data.customerEmail,
      subject: parsed.data.subject,
      complaint: parsed.data.complaint,
      status: "NEW",
    },
  });

  await triageQueue.add(
    "triage_ticket",
    { ticketId: ticket.id },
    { attempts: 2, backoff: { type: "exponential", delay: 1000 } }
  );

  return res.status(201).json(ticket);
});

ticketsRouter.get("/", async (_req, res) => {
  const items = await prisma.ticket.findMany({ orderBy: { createdAt: "desc" } });
  res.json(items);
});

ticketsRouter.get("/:id", async (req, res) => {
  const item = await prisma.ticket.findUnique({ where: { id: req.params.id } });
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

const UpdateDraftSchema = z.object({ aiDraft: z.string().min(1) });

ticketsRouter.patch("/:id/draft", async (req, res) => {
  const parsed = UpdateDraftSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });

  const item = await prisma.ticket.update({
    where: { id: req.params.id },
    data: { aiDraft: parsed.data.aiDraft },
  });
  res.json(item);
});

ticketsRouter.post("/:id/resolve", async (req, res) => {
  const item = await prisma.ticket.update({
    where: { id: req.params.id },
    data: { status: "RESOLVED" },
  });
  res.json(item);
});
