import { Separator } from "@/components/ui/separator";

export default function TicketsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-6">
        <div className="mb-4">
          <h1 className="text-2xl font-semibold tracking-tight">AI Support Hub</h1>
          <p className="text-sm text-muted-foreground">
            Triage runs asynchronously. Tickets update from NEW → PROCESSING → READY/FAILED.
          </p>
        </div>
        <Separator className="my-4" />
        {children}
      </div>
    </div>
  );
}
