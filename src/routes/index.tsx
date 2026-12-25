import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Check,
  Inbox,
  ShieldCheck,
  Wrench,
  Database,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/design-system/catchbox/components/button";
import { Card } from "@/design-system/catchbox/components/card";
import { Badge } from "@/design-system/catchbox/components/badge";
import { CatchboxMark } from "@/design-system/catchbox/components/catchbox-mark";
import { AppearanceMenu } from "@/components/appearance-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/design-system/catchbox/components/tabs";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Catchbox — catch scraper failures before they become bad data" },
      {
        name: "description",
        content:
          "Catchbox turns failed and incomplete web scrapes into reviewable cases, so you can fix missing data and approve only records you trust.",
      },
      {
        property: "og:title",
        content: "Catchbox — catch scraper failures before they become bad data",
      },
      {
        property: "og:description",
        content: "Review failed scrapes, fill missing fields, and approve only records you trust.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Landing,
});

const previewRows = [
  {
    site: "books.toscrape.com",
    reason: "The page changed",
    detail: "The price moved somewhere new",
    tone: "text-warning",
  },
  {
    site: "shop.example-outdoors.com",
    reason: "Information was missing",
    detail: "No product code came back",
    tone: "text-primary",
  },
  {
    site: "shop.example-outdoors.com",
    reason: "Blocked by the site",
    detail: "Got a 'verify you are human' page",
    tone: "text-destructive",
  },
];

const steps = [
  {
    icon: Inbox,
    title: "It lands in your inbox",
    body: "Your scraper hits a wall and tells Catchbox instead of crashing or saving nonsense.",
  },
  {
    icon: Wrench,
    title: "You fix it in seconds",
    body: "You see what the scraper managed to grab, what it missed, and why. Type in the missing piece.",
  },
  {
    icon: ShieldCheck,
    title: "Then it counts as real data",
    body: "Approve it and the record joins your approved data. Nothing broken slips through unnoticed.",
  },
];

function Landing() {
  const [walkthroughStep, setWalkthroughStep] = useState("failed");

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-6 lg:px-10">
        <div className="flex items-center gap-2">
          <CatchboxMark className="size-7" />
          <span className="font-display text-lg font-semibold">Catchbox</span>
        </div>
        <div className="flex items-center gap-1">
          <AppearanceMenu align="end" className="text-muted-foreground" />
          <Button asChild variant="ghost" size="sm">
            <Link to="/auth">Sign in</Link>
          </Button>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-12 px-5 pt-10 pb-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:px-10 lg:pt-20">
          <div>
            <Badge
              variant="outline"
              className="border-primary/40 bg-primary/10 font-normal text-primary"
            >
              Human-in-the-loop recovery for web scrapers
            </Badge>
            <h1 className="mt-6 text-4xl leading-tight font-semibold text-balance lg:text-5xl">
              Catch scraper failures before they become bad data.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
              When a site changes, blocks a request, or leaves fields empty, Catchbox turns that run
              into a reviewable case. See what was captured, fill what is missing, and approve the
              record only when it is ready to use.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link to="/auth">
                  Get started
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <span className="text-sm text-muted-foreground">
                Connect an existing scraper with your personal Catchbox key.
              </span>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {[
                "Keep failed records out of approved data",
                "See what failed and why",
                "Review missing fields in one place",
                "Export approved data as a spreadsheet",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <Check className="size-4 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Card className="overflow-hidden border-border bg-card p-0">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <p className="font-display text-sm font-semibold">Example recovery inbox</p>
                <p className="text-xs text-muted-foreground">Failed runs, ready for review</p>
              </div>
              <Inbox className="size-4 text-primary" />
            </div>
            <ul className="divide-y divide-border">
              {previewRows.map((row) => (
                <li key={row.detail} className="px-5 py-4">
                  <p className="font-mono text-xs text-muted-foreground">{row.site}</p>
                  <p className={`mt-1 text-sm font-medium ${row.tone}`}>{row.reason}</p>
                  <p className="text-sm text-muted-foreground">{row.detail}</p>
                </li>
              ))}
            </ul>
            <div className="border-t border-border bg-surface px-5 py-4 text-xs text-muted-foreground">
              Example cases show how Catchbox surfaces scrape failures for review.
            </div>
          </Card>
        </section>

        <section className="border-t border-border bg-sidebar/60">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:px-10">
            <div className="max-w-2xl">
              <Badge
                variant="outline"
                className="border-primary/40 bg-primary/10 font-normal text-primary"
              >
                Product walkthrough
              </Badge>
              <h2 className="mt-4 text-2xl font-semibold lg:text-3xl">
                From failed scrape to trusted record
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Follow one example through Catchbox. This is a guided product illustration, not a
                live account.
              </p>
            </div>
            <Tabs value={walkthroughStep} onValueChange={setWalkthroughStep} className="mt-8">
              <TabsList className="grid h-auto w-full grid-cols-3 gap-1 sm:w-auto">
                <TabsTrigger value="failed" className="min-h-10 px-2 text-xs sm:px-4 sm:text-sm">
                  1. Catch
                </TabsTrigger>
                <TabsTrigger value="review" className="min-h-10 px-2 text-xs sm:px-4 sm:text-sm">
                  2. Review
                </TabsTrigger>
                <TabsTrigger value="approved" className="min-h-10 px-2 text-xs sm:px-4 sm:text-sm">
                  3. Approve
                </TabsTrigger>
              </TabsList>
              <Card className="mt-5 grid gap-6 border-border bg-card p-5 sm:p-7 md:grid-cols-[1fr_1.2fr] md:items-center">
                <div className="min-w-0">
                  <p className="font-mono text-xs text-muted-foreground">
                    books.toscrape.com · product page
                  </p>
                  {walkthroughStep === "failed" ? (
                    <>
                      <h3 className="mt-3 flex items-center gap-2 text-lg font-semibold">
                        <AlertTriangle className="size-5 text-warning" /> Price selector stopped
                        matching
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        The scraper found the title and stock, but the site moved the price markup.
                        Catchbox records the failure and keeps the incomplete record out of approved
                        data.
                      </p>
                    </>
                  ) : walkthroughStep === "review" ? (
                    <>
                      <h3 className="mt-3 flex items-center gap-2 text-lg font-semibold">
                        <Wrench className="size-5 text-primary" /> Inspect and repair the catch
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        The review screen shows captured fields, the missing price, and the failure
                        reason. A person fills the gap and checks the result before approval.
                      </p>
                    </>
                  ) : (
                    <>
                      <h3 className="mt-3 flex items-center gap-2 text-lg font-semibold">
                        <ShieldCheck className="size-5 text-primary" /> Approved data stays
                        intentional
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        After approval, the corrected record joins the usable dataset and can be
                        exported. Unresolved catches remain in the review queue.
                      </p>
                    </>
                  )}
                </div>
                <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                    <p className="text-sm font-semibold">
                      {walkthroughStep === "approved"
                        ? "Approved record"
                        : walkthroughStep === "review"
                          ? "Review catch"
                          : "Needs a quick look"}
                    </p>
                    {walkthroughStep === "approved" ? (
                      <Badge variant="outline" className="text-primary">
                        Approved
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-warning">
                        Needs review
                      </Badge>
                    )}
                  </div>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                    <dt className="text-muted-foreground">Title</dt>
                    <dd className="break-words">The Black Maria</dd>
                    <dt className="text-muted-foreground">Price</dt>
                    <dd className="break-words">
                      {walkthroughStep === "failed" ? (
                        <span className="text-destructive">
                          Missing · selector no longer matches
                        </span>
                      ) : walkthroughStep === "review" ? (
                        <span>
                          £35.75{" "}
                          <span className="text-xs text-muted-foreground">entered for review</span>
                        </span>
                      ) : (
                        <span>£35.75</span>
                      )}
                    </dd>
                    <dt className="text-muted-foreground">Stock</dt>
                    <dd className="break-words">In stock (12 available)</dd>
                  </dl>
                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                    {walkthroughStep === "approved" ? (
                      <Database className="size-4 text-primary" />
                    ) : (
                      <Inbox className="size-4 text-primary" />
                    )}
                    {walkthroughStep === "approved"
                      ? "Saved to approved data"
                      : "Incomplete data held from approval"}
                  </div>
                </div>
              </Card>
            </Tabs>
          </div>
        </section>

        <section className="glass border-t border-border bg-sidebar">
          <div className="mx-auto max-w-6xl px-5 py-16 lg:px-10">
            <h2 className="text-2xl font-semibold lg:text-3xl">How it works</h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((step, index) => (
                <Card key={step.title} className="border-border bg-card p-6">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <step.icon className="size-5" />
                  </div>
                  <p className="mt-5 font-mono text-xs text-muted-foreground">Step {index + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20 text-center lg:px-10">
          <h2 className="text-3xl font-semibold text-balance">
            Keep unreliable scrape results from slipping into your data.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Connect your scraper with a personal key. When a run fails or returns incomplete data,
            Catchbox gives you a clear place to review and resolve it.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link to="/auth">
              Get started
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-muted-foreground lg:px-10">
          <span>Catchbox</span>
          <span>Catch failures. Review the data. Approve with confidence.</span>
        </div>
      </footer>
    </div>
  );
}
