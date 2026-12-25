import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Inbox } from "lucide-react";
import { useMemo, useState } from "react";

import { AppShell } from "@/components/app-shell";
import { ReasonBadge } from "@/components/reason-badge";
import { Card } from "@/design-system/catchbox/components/card";
import { Button } from "@/design-system/catchbox/components/button";
import { Input } from "@/design-system/catchbox/components/input";
import { Skeleton } from "@/design-system/catchbox/components/skeleton";
import { fetchCatches, seedExamples } from "@/lib/catchbox-service";
import type { CatchReason } from "@/lib/catchbox-service";
import { shortUrl, timeAgo } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/queue")({
  head: () => ({
    meta: [
      { title: "Things that need a quick look — Catchbox" },
      {
        name: "description",
        content: "Every scrape that got stuck, newest first, with a one-line reason why.",
      },
      { property: "og:title", content: "Things that need a quick look — Catchbox" },
      {
        property: "og:description",
        content: "Every scrape that got stuck, newest first, with a one-line reason why.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QueuePage,
});

const reasons: Array<{ value: "all" | CatchReason; label: string }> = [
  { value: "all", label: "All reasons" },
  { value: "page_changed", label: "Page changed" },
  { value: "blocked", label: "Blocked" },
  { value: "missing_info", label: "Missing info" },
  { value: "other", label: "Other" },
];

const PAGE_SIZE = 20;

function QueuePage() {
  const [query, setQuery] = useState("");
  const [reason, setReason] = useState<"all" | CatchReason>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const { data, isPending, error } = useQuery({
    queryKey: ["catches", "pending"],
    queryFn: async () => {
      await seedExamples();
      return fetchCatches("pending");
    },
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? []).filter((item) => {
      if (reason !== "all" && item.error_type !== reason) return false;
      if (!q) return true;
      return item.site.toLowerCase().includes(q) || item.url.toLowerCase().includes(q);
    });
  }, [data, query, reason]);

  const waiting = data?.length ?? 0;
  const shown = filtered.slice(0, visible);

  return (
    <AppShell
      title="Things that need a quick look"
      subtitle="Each one is a scrape that got stuck. Open it, fill in what's missing, and approve it — newest first."
      actions={
        <div className="glass rounded-lg border border-border bg-card px-4 py-3 text-sm">
          <span className="font-display text-xl font-semibold text-primary">{waiting}</span>{" "}
          <span className="text-muted-foreground">waiting</span>
        </div>
      }
    >
      {error ? (
        <Card className="border-destructive/40 bg-destructive/10 p-6 text-sm">
          We couldn't load your inbox just now. Please refresh the page and try again.
        </Card>
      ) : isPending ? (
        <div className="space-y-3">
          {[0, 1, 2].map((key) => (
            <Skeleton key={key} className="h-24 w-full rounded-xl" />
          ))}
        </div>
      ) : waiting === 0 ? (
        <Card className="border-border bg-card p-10 text-center">
          <Inbox className="mx-auto size-8 text-primary" />
          <h2 className="mt-4 text-lg font-semibold">Nothing needs you right now</h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            Every scrape is going through cleanly. When one gets stuck, it will show up here.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <Link to="/connect">Connect your scraper</Link>
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisible(PAGE_SIZE);
              }}
              placeholder="Filter by site or URL"
              aria-label="Filter catches by site or URL"
              className="sm:max-w-xs"
            />
            <select
              value={reason}
              onChange={(e) => {
                setReason(e.target.value as "all" | CatchReason);
                setVisible(PAGE_SIZE);
              }}
              aria-label="Filter by reason"
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              {reasons.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {filtered.length !== waiting ? (
              <p className="self-center text-sm text-muted-foreground">
                Showing {filtered.length} of {waiting}
              </p>
            ) : null}
          </div>

          {filtered.length === 0 ? (
            <Card className="border-border bg-card p-8 text-center text-sm text-muted-foreground">
              No catches match this filter.
            </Card>
          ) : (
            <ul className="space-y-3">
              {shown.map((item) => (
                <li key={item.id}>
                  <Link
                    to="/fix/$id"
                    params={{ id: item.id }}
                    className="glass group block rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-surface"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <ReasonBadge reason={item.error_type} />
                          <span className="text-xs text-muted-foreground">
                            waiting {timeAgo(item.created_at)}
                          </span>
                        </div>
                        <p className="mt-3 font-display text-base font-medium">{item.site}</p>
                        <p className="mt-1 truncate font-mono text-xs text-muted-foreground">
                          {shortUrl(item.url)}
                        </p>
                        {item.missing_fields.length > 0 ? (
                          <p className="mt-2 text-sm text-muted-foreground">
                            Missing: {item.missing_fields.join(", ")}
                          </p>
                        ) : null}
                      </div>
                      <span className="flex items-center gap-1 text-sm text-primary opacity-0 transition-opacity group-hover:opacity-100">
                        Fix it
                        <ArrowRight className="size-4" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {filtered.length > visible ? (
            <div className="flex justify-center pt-2">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Show more
              </Button>
            </div>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}
