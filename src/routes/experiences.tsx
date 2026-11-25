import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, PageHeading, Eyebrow } from "@/components/cafe/SiteLayout";
import { experiences, images, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/experiences")({
  head: () =>
    pageHead(
      "Mountain experiences",
      "Discover mountain-view mornings, reading corners, bonfire evenings, and traveller meetups at Musafir Pahadi Café.",
    ),
  component: Experiences,
});
function Experiences() {
  return (
    <PageShell>
      <PageHeading eyebrow="Stay a little longer" title="Find your kind of moment">
        There is no perfect itinerary. Just a few simple ways to feel a little more here.
      </PageHeading>
      <section className="section">
        <div className="container-cafe">
          <div className="item-grid">
            {experiences.map((e) => (
              <div className="editorial-card" key={e.title}>
                <div className="image-wrap">
                  <img src={e.image} alt={e.title} />
                </div>
                <div className="card-meta">{e.category}</div>
                <h3>{e.title}</h3>
                <p>{e.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section soft-section">
        <div className="container-cafe intro-grid">
          <div>
            <Eyebrow>Better together</Eyebrow>
            <h2>
              Different roads.
              <br />
              <em>The same table.</em>
            </h2>
            <p className="prose-copy">
              Our imagined traveller meetups bring together people with one thing in common:
              curiosity. Swap trail notes, share a song, or simply listen. Everyone is welcome at
              the table.
            </p>
            <p className="prose-copy">
              Ask us about a gathering when planning your visit. Outdoor evenings depend on the
              weather and local safety guidance.
            </p>
            <Link to="/contact" className="text-link">
              Enquire about an experience <ArrowRight size={15} />
            </Link>
          </div>
          <div className="intro-photo">
            <img
              src={images.bonfire}
              alt="Travellers share a conversation around the café bonfire"
              loading="lazy"
            />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
