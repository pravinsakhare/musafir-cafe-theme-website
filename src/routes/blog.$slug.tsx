import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageShell, PageHeading } from "@/components/cafe/SiteLayout";
import { articles, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const article = articles.find((a) => a.slug === params.slug);
    if (!article) throw notFound();
    return article;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead(loaderData.title, loaderData.excerpt)
      : pageHead("Story unavailable", "This mountain story could not be found."),
  component: Article,
  notFoundComponent: () => (
    <PageShell>
      <PageHeading eyebrow="A different path" title="Story not found">
        This story isn’t in our journal. There are others waiting for you.
      </PageHeading>
      <div className="container-cafe section">
        <Link to="/blog" className="text-link">
          <ArrowLeft size={15} />
          Back to all stories
        </Link>
      </div>
    </PageShell>
  ),
});
function Article() {
  const a = Route.useLoaderData();
  return (
    <PageShell>
      <PageHeading eyebrow={`${a.category} · ${a.read}`} title={a.title}>
        {a.date} · Musafir Journal
      </PageHeading>
      <section className="section">
        <div className="container-cafe">
          <article className="article">
            <img src={a.image} alt={a.title} />
            <p>{a.excerpt}</p>
            {a.sections.map((s) => (
              <section key={s.title}>
                <h2>{s.title}</h2>
                <p>{s.text}</p>
              </section>
            ))}
            <Link to="/blog" className="text-link mt-10">
              <ArrowLeft size={15} />
              Back to all stories
            </Link>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
