import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Check, X, Mail, RotateCcw, ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageShell, PageHeading } from "@/components/cafe/SiteLayout";
import { pageHead } from "@/features/cafe/content";
import { getAdminInbox, reviewSubmission } from "@/features/admin/admin.functions";
const inboxOptions = queryOptions({
  queryKey: ["admin-inbox"],
  queryFn: () => getAdminInbox(),
  retry: false,
});
export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    ...pageHead(
      "Admin inbox",
      "Private enquiry inbox and traveller story moderation for Musafir Café.",
    ),
    meta: [
      ...pageHead(
        "Admin inbox",
        "Private enquiry inbox and traveller story moderation for Musafir Café.",
      ).meta,
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(inboxOptions),
  component: Admin,
});
function Admin() {
  const { data } = useSuspenseQuery(inboxOptions);
  const client = useQueryClient();
  const review = useServerFn(reviewSubmission);
  const mutation = useMutation({
    mutationFn: (input: { id: string; state: "approved" | "rejected" | "read" | "pending" }) =>
      review({ data: input }),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["admin-inbox"] });
      client.invalidateQueries({ queryKey: ["published-stories"] });
    },
  });
  const [kind, setKind] = useState("all");
  const [state, setState] = useState("all");
  const [search, setSearch] = useState("");
  const rows = data.rows.filter(
    (row) =>
      (kind === "all" || row.kind === kind) &&
      (state === "all" || row.review_state === state) &&
      `${row.name} ${row.email} ${row.title} ${row.message}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <PageShell>
      <PageHeading eyebrow="Behind the café" title="Admin inbox">
        Enquiries, traveller stories, and the next conversation.
      </PageHeading>
      <section className="section pt-0">
        <div className="container-cafe">
          {!data.allowed ? (
            <div className="py-12 text-center space-y-4">
              <ShieldCheck className="mx-auto size-8" />
              <h2 className="text-3xl">Administrator access required</h2>
              <p className="text-muted-foreground">
                This account does not have permission to view submissions.
              </p>
              <Button asChild variant="outline">
                <Link to="/auth">Switch account</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap justify-between gap-4 border-y border-border py-5 mb-6">
                <p>
                  <strong>
                    {data.rows.filter((row) => row.review_state === "pending").length}
                  </strong>{" "}
                  pending ·{" "}
                  <strong>{data.rows.filter((row) => row.kind === "enquiry").length}</strong>{" "}
                  enquiries ·{" "}
                  <strong>{data.rows.filter((row) => row.kind === "story").length}</strong> stories
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => client.invalidateQueries({ queryKey: ["admin-inbox"] })}
                >
                  <RefreshCw />
                  Refresh
                </Button>
              </div>
              <div className="flex flex-wrap gap-3 mb-6 items-center">
                <Input
                  className="max-w-sm"
                  aria-label="Search submissions"
                  placeholder="Search name, email, or message"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <select
                  aria-label="Submission type"
                  className="bg-background border border-border rounded-md p-2"
                  value={kind}
                  onChange={(event) => setKind(event.target.value)}
                >
                  <option value="all">All submissions</option>
                  <option value="enquiry">Enquiries</option>
                  <option value="story">Stories</option>
                </select>
                <select
                  aria-label="Review status"
                  className="bg-background border border-border rounded-md p-2"
                  value={state}
                  onChange={(event) => setState(event.target.value)}
                >
                  {["all", "pending", "approved", "rejected", "read"].map((value) => (
                    <option key={value} value={value}>
                      {value === "all" ? "All statuses" : value}
                    </option>
                  ))}
                </select>
              </div>
              {mutation.error && (
                <p role="alert" className="text-destructive mb-4">
                  {mutation.error.message}
                </p>
              )}
              {!rows.length && (
                <p className="text-muted-foreground py-12 text-center">
                  No submissions match this view.
                </p>
              )}
              <div className="space-y-4">
                {rows.map((row) => (
                  <article
                    key={row.id}
                    className="border border-border rounded-md bg-card p-5 sm:p-6"
                  >
                    <div className="flex flex-wrap justify-between gap-3 mb-3">
                      <span className="text-xs uppercase text-earth">
                        {row.kind} · {row.review_state}
                      </span>
                      <time className="text-xs text-muted-foreground" dateTime={row.created_at}>
                        {new Date(row.created_at).toLocaleString("en-GB")}
                      </time>
                    </div>
                    <h2 className="text-2xl break-words">
                      {row.title || "Enquiry from " + row.name}
                    </h2>
                    <p className="mt-2 break-words">
                      {row.name} ·{" "}
                      <a className="underline" href={`mailto:${row.email}`}>
                        {row.email}
                      </a>
                    </p>
                    <p className="whitespace-pre-wrap break-words text-muted-foreground mt-4 leading-relaxed">
                      {row.message}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-5">
                      {row.kind === "story" ? (
                        <>
                          <Button
                            disabled={mutation.isPending || row.review_state === "approved"}
                            onClick={() => mutation.mutate({ id: row.id, state: "approved" })}
                          >
                            <Check />
                            Approve story
                          </Button>
                          <Button
                            variant="outline"
                            disabled={mutation.isPending || row.review_state === "rejected"}
                            onClick={() => mutation.mutate({ id: row.id, state: "rejected" })}
                          >
                            <X />
                            Reject story
                          </Button>
                        </>
                      ) : (
                        <Button
                          disabled={mutation.isPending || row.review_state === "read"}
                          onClick={() => mutation.mutate({ id: row.id, state: "read" })}
                        >
                          <Mail />
                          Mark as read
                        </Button>
                      )}
                      {row.review_state !== "pending" && (
                        <Button
                          variant="ghost"
                          disabled={mutation.isPending}
                          onClick={() => mutation.mutate({ id: row.id, state: "pending" })}
                        >
                          <RotateCcw />
                          Move to pending
                        </Button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              <p className="text-xs text-muted-foreground mt-6">
                Showing the most recent 500 submissions.
              </p>
            </>
          )}
        </div>
      </section>
    </PageShell>
  );
}
