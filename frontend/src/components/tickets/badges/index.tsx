import { Badge } from "@/components/ui/badge";

export function UrgencyBadge({ urgency }: { urgency?: "LOW" | "MEDIUM" | "HIGH" }) {
  if (!urgency) return <Badge variant="secondary">No urgency</Badge>;

  if (urgency === "HIGH") return <Badge className="bg-red-600 text-white hover:bg-red-600">HIGH</Badge>;
  if (urgency === "MEDIUM") return <Badge className="bg-amber-500 text-white hover:bg-amber-500">MEDIUM</Badge>;
  return <Badge className="bg-green-600 text-white hover:bg-green-600">LOW</Badge>;
}

export function StatusBadge({ status }: { status: string }) {
  const s = status?.toUpperCase?.() ?? status;

  if (s === "FAILED") return <Badge variant="destructive">FAILED</Badge>;
  if (s === "READY") return <Badge className="bg-indigo-600 text-white hover:bg-indigo-600">READY</Badge>;
  if (s === "PROCESSING") return <Badge variant="secondary">PROCESSING</Badge>;
  if (s === "RESOLVED") return <Badge className="bg-zinc-800 text-white hover:bg-zinc-800">RESOLVED</Badge>;
  return <Badge variant="outline">NEW</Badge>;
}
