export type Ticket = {
  id: string;
  subject: string;
  complaint: string;
  status: "NEW" | "PROCESSING" | "READY" | "RESOLVED" | "FAILED";
  category?: string;
  urgency?: "LOW" | "MEDIUM" | "HIGH";
  sentimentScore?: number;
  aiDraft?: string;
  aiError?: string;
  createdAt?: string;
};