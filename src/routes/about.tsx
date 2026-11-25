import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, PageHeading, Eyebrow } from "@/components/cafe/SiteLayout";
import { images, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/about")({
  head: () =>
    pageHead(
      "Our story",
      "Meet the spirit of Musafir: a fictional Himalayan café built around slow living, friendships, local flavours, and meaningful conversations.",
    ),
  component: About,
});
function About() {
  return (
    <PageShell>
      <PageHeading eyebrow="A place to belong" title="The story of Musafir">
        Somewhere between a journey and a destination, there is a place that feels like home.
      </PageHeading>
      <section className="section">
        <div className="container-cafe intro-grid">
          <div>
            <Eyebrow>Wanderers, welcome</Eyebrow>
            <h2>
              Born from a feeling.
              <br />
              <em>Made for people.</em>
            </h2>
            <p className="prose-copy">
              Musafir means traveller. Our café began as a simple imagined dream: a wooden home in
              the mountains where nobody has to rush, a good cup is always waiting, and strangers
              can become friends.
            </p>
            <p className="prose-copy">
              Inspired by the warm, reflective atmosphere of Musafir Cafe, this fictional café
              celebrates the things that make a journey meaningful — shared meals, honest
              conversations, and the freedom to be yourself.
            </p>
            <p className="prose-copy">
              We chose Naggar in the Kullu Valley as our setting for its quiet lanes, mountain
              traditions, and unhurried spirit. This is our little love letter to life in the hills.
            </p>
          </div>
          <div className="intro-photo">
            <img
              src={images.terrace}
              alt="The imagined Musafir wooden café in the Himalayan foothills"
            />
          </div>
        </div>
      </section>
      <section className="section soft-section">
        <div className="container-cafe">
          <Eyebrow>Things we believe in</Eyebrow>
          <h2>A simpler kind of richness.</h2>
          <div className="item-grid mt-10">
            {[
              {
                title: "The joy of slowing down",
                text: "Not every moment needs to be filled. Sometimes a view, a book, and a warm cup are enough.",
              },
              {
                title: "Rooted in the mountains",
                text: "Local flavours, traditional materials, and respect for the landscape are at the heart of our imagined café.",
              },
              {
                title: "Room for your story",
                text: "Every traveller brings a different journey. There is a seat for solo explorers, old friends, and new beginnings.",
              },
            ].map((v) => (
              <div className="editorial-card" key={v.title}>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
          <Link className="text-link" to="/journal">
            Meet our travellers <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
