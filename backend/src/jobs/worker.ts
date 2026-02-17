import { Worker } from "bullmq";
import { connection } from "./queue";
import { prisma } from "../db";
import { runTriage } from "../ai/triage";

new Worker(
  "triage",
  async (job) => {
    console.log("🟡 Worker received job:", job.id, job.data);

    const ticketId = job.data.ticketId as string;

    await prisma.ticket.update({
      where: { id: ticketId },
      data: { status: "PROCESSING", aiError: null },
    });

    console.log("🔵 Processing ticket:", ticketId);

    try {
      const ticket = await prisma.ticket.findUnique({
        where: { id: ticketId },
      });
      if (!ticket) return;

      const triage = await runTriage({
        subject: ticket.subject,
        complaint: ticket.complaint,
      });

      console.log("🟢 AI triage done:", triage);

      await prisma.ticket.update({
        where: { id: ticketId },
        data: {
          status: "READY",
          category: triage.category,
          urgency: triage.urgency,
          sentimentScore: triage.sentiment_score,
          aiDraft: triage.draft,
          aiRawJson: triage,
        },
      });

      console.log("✅ Ticket ready:", ticketId);
    } catch (err: any) {
      await prisma.ticket.update({
        where: { id: ticketId },
        data: { status: "FAILED", aiError: String(err?.message || err) },
      });
      console.error("❌ Error processing ticket:", ticketId, err);
      throw err;
    }
  },
  { connection, concurrency: 5 },
);
