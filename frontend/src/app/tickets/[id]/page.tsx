"use client";

import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getTicketById, resolveTicket, updateDraft } from "@/lib/tickets.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { UrgencyBadge, StatusBadge } from "@/components/tickets/badges";
import {
  Loader2,
  RefreshCcw,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { Ticket } from "@/types/ticket.type";
import Link from "next/link";

export default function TicketDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [err, setErr] = useState("");

  const shouldPoll = useMemo(
    () => ticket?.status === "NEW" || ticket?.status === "PROCESSING",
    [ticket?.status],
  );

  async function load() {
    if (!id) return;
    setErr("");
    try {
      const t = await getTicketById(id);
      setTicket(t);
      setDraft(t.aiDraft || "");
    } catch (e: unknown) {
      setErr(String((e as { message?: string }).message || e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!shouldPoll) return;
    const t = setInterval(load, 2000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldPoll]);

  async function onSaveDraft() {
    if (!id) return;
    setSaving(true);
    setErr("");
    try {
      const updated = await updateDraft(id, draft);
      setTicket(updated);
    } catch (e: unknown) {
      setErr(String((e as { message?: string }).message || e));
    } finally {
      setSaving(false);
    }
  }

  async function onResolve() {
    if (!id) return;
    setResolving(true);
    setErr("");
    try {
      const updated = await resolveTicket(id);
      setTicket(updated);
    } catch (e: unknown) {
      setErr(String((e as { message?: string }).message || e));
    } finally {
      setResolving(false);
    }
  }

  if (!id)
    return (
      <div className="text-sm text-muted-foreground">Missing ticket id</div>
    );
  if (loading)
    return <div className="text-sm text-muted-foreground">Loading…</div>;

  return (
    <div className="space-y-4">
      {err ? (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription className="whitespace-pre-wrap">
            {err}
          </AlertDescription>
        </Alert>
      ) : null}

      <Link href="/tickets">
        <Button variant="outline" size="sm" className="mb-4 cursor-pointer">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
      </Link>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle className="text-lg">
                {ticket?.subject ?? "Ticket"}
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                {ticket?.complaint}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={load}
              className="cursor-pointer"
            >
              <RefreshCcw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={ticket?.status ?? "NEW"} />
            <UrgencyBadge urgency={ticket?.urgency} />
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-sm">
            <div className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">Category</div>
              <div className="font-medium">{ticket?.category ?? "-"}</div>
            </div>
            <div className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">Sentiment</div>
              <div className="font-medium">{ticket?.sentimentScore ?? "-"}</div>
            </div>
            <div className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">Status</div>
              <div className="font-medium">{ticket?.status ?? "-"}</div>
            </div>
          </div>

          {ticket?.aiError ? (
            <Alert variant="destructive">
              <AlertTitle>AI Failed</AlertTitle>
              <AlertDescription className="whitespace-pre-wrap">
                {ticket.aiError}
              </AlertDescription>
            </Alert>
          ) : null}

          <Separator />

          <div className="space-y-2">
            <div className="text-sm font-semibold">AI Draft (editable)</div>
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={9}
              placeholder="Draft will appear when triage is READY…"
            />
            <div className="flex flex-wrap gap-2">
              <Button
                onClick={onSaveDraft}
                disabled={saving || !draft.trim()}
                className="cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Save Draft
              </Button>

              <Button
                variant="secondary"
                onClick={onResolve}
                disabled={resolving || ticket?.status === "RESOLVED"}
                className="cursor-pointer"
              >
                {resolving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                )}
                Resolve
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {shouldPoll ? (
        <p className="text-xs text-muted-foreground">
          Auto-refreshing while ticket is {ticket?.status}. (poll every 2s)
        </p>
      ) : null}
    </div>
  );
}
