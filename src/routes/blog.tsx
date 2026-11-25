import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PageShell, PageHeading } from "@/components/cafe/SiteLayout";
import { articles, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/blog")({
  head: () =>
    pageHead(
      "Notes from the mountains",
      "Explore Himachal travel guides, café culture, and stories of mountain life from Musafir Pahadi Café.",
    ),
  component: Blog,
});
function Blog() {
  const [filter, setFilter] = useState("All");
  const categories = ["All", ...new Set(articles.map((a) => a.category))];
  return (
    <PageShell>
      <PageHeading eyebrow="A little inspiration for the road" title="Notes from the mountains">
        Places to wander. Things to notice. Stories to take with you.
      </PageHeading>
      <section className="section">
        <div className="container-cafe">
          <div className="filter-bar">
            {categories.map((c) => (
              <Button
                variant="chip"
                key={c}
                data-active={filter === c}
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
              >
                {c === "All" ? "All stories" : c.toLowerCase()}
              </Button>
            ))}
          </div>
          <div className="item-grid">
            {articles
              .filter((a) => filter === "All" || a.category === filter)
              .map((a) => (
                <Link
                  key={a.slug}
                  to="/blog/$slug"
                  params={{ slug: a.slug }}
                  className="editorial-card"
                >
                  <div className="image-wrap">
                    <img src={a.image} alt={a.title} />
                  </div>
                  <div className="card-meta">
                    {a.category} · {a.read}
                  </div>
                  <h3>{a.title}</h3>
                  <p>{a.excerpt}</p>
                  <p>{a.date}</p>
                </Link>
              ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
