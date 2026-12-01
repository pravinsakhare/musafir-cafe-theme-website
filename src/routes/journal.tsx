import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHeading, Eyebrow } from "@/components/cafe/SiteLayout";
import { SubmissionForm } from "@/components/cafe/SubmissionForm";
import { stories, images, pageHead } from "@/features/cafe/content";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getPublishedStories } from "@/features/cafe/stories.functions";
const publishedOptions = queryOptions({
  queryKey: ["published-stories"],
  queryFn: () => getPublishedStories(),
});
export const Route = createFileRoute("/journal")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publishedOptions),
  head: () =>
    pageHead(
      "Traveller’s journal",
      "Read stories from imagined Musafir travellers and share your own mountain memories with our traveller’s journal.",
    ),
  component: Journal,
});
function Journal() {
  const { data: published } = useSuspenseQuery(publishedOptions);
  return (
    <PageShell>
      <PageHeading eyebrow="Every journey leaves a story" title="Traveller’s Journal">
        A collection of little moments, unexpected friendships, and memories from the road.
      </PageHeading>
      <section className="section">
        <div className="container-cafe">
          <div className="item-grid">
            {stories.map((s) => (
              <article className="story" key={s.name}>
                <Eyebrow>{s.title}</Eyebrow>
                <blockquote>“{s.quote}”</blockquote>
                <div className="story-author">
                  {s.name} · {s.city}
                </div>
              </article>
            ))}
          </div>
          <p className="prose-copy text-center">
            Stories above are fictional entries from our café concept.
          </p>
          {published.length > 0 && (
            <div className="item-grid mt-12">
              {published.map((story) => (
                <article className="story" key={story.id}>
                  <Eyebrow>{story.title}</Eyebrow>
                  <blockquote className="whitespace-pre-wrap break-words">
                    “{story.message}”
                  </blockquote>
                  <div className="story-author">{story.name}</div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
      <section className="section soft-section">
        <div className="container-cafe form-grid">
          <div>
            <Eyebrow>A page for your journey</Eyebrow>
            <h2>
              What’s your
              <br />
              <em>Musafir story?</em>
            </h2>
            <p className="prose-copy">
              A memorable conversation. A journey that changed you. A quiet morning you still think
              about. We’d love to hear it.
            </p>
            <p className="prose-copy">
              Your email stays private. Stories are reviewed before they appear in the journal.
            </p>
            <img
              src={images.coffee}
              className="w-full rounded-sm mt-8"
              alt="A cup of coffee and a book waiting for another story"
              loading="lazy"
            />
          </div>
          <SubmissionForm kind="story" />
        </div>
      </section>
    </PageShell>
  );
}
