import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowDown, MapPin, Coffee, Mountain, Heart, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell, Eyebrow } from "@/components/cafe/SiteLayout";
import { articles, experiences, images, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "A little closer to the mountains",
      "Slow down at Musafir Café in Himachal Pradesh. Mountain views, soulful coffee, local flavours, and stories worth sharing.",
    ),
  component: Home,
});
function Home() {
  return (
    <PageShell>
      <section className="hero">
        <div className="hero-media">
          <img
            src={images.terrace}
            alt="Wooden café terrace overlooking the Himalayan mountains at sunrise"
            fetchPriority="high"
          />
        </div>
        <div className="hero-grain" aria-hidden="true" />
        <span className="hero-rail" aria-hidden="true">
          Naggar · Kullu Valley · Himachal
        </span>
        <div className="container-cafe hero-content">
          <p className="eyebrow">
            <span className="eyebrow-line" />
            Somewhere in the Himalayas
          </p>
          <h1>
            <span className="hero-line">
              <span className="hero-brand">Musafir Café</span>
            </span>
            <span className="hero-line">
              <span>
                <em>A little closer</em>
              </span>
            </span>
            <span className="hero-line">
              <span>to the mountains.</span>
            </span>
          </h1>
          <p className="hero-copy">
            Good coffee. Unhurried conversations. A place to pause,
            <br className="hidden sm:block" /> belong, and let your story unfold.
          </p>
          <div className="hero-actions">
            <Button asChild variant="heroLight" size="lg">
              <Link to="/menu">
                Explore our menu <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="heroOutline" size="lg">
              <Link to="/experiences">Find your experience</Link>
            </Button>
          </div>
        </div>
        <div className="container-cafe hero-aside">
          <div className="hero-card">
            <span className="hero-card-head">
              <i className="hero-card-dot" />
              Now at the café
            </span>
            <p>11°C, clear skies over the valley.</p>
            <p>Window seats free · bonfire at 7:00.</p>
          </div>
        </div>
        <div className="container-cafe hero-bottom">
          <span className="hero-location">
            <MapPin size={14} /> Naggar, Himachal Pradesh, India
          </span>
          <a href="#welcome" className="scroll-note">
            Slow down. Scroll a little. <span className="scroll-line" />
            <ArrowDown size={17} />
          </a>
        </div>
      </section>
      <div className="welcome-strip">
        <span>
          <Mountain size={17} /> Mountains on the horizon
        </span>
        <i className="strip-dot" />
        <span>
          <Coffee size={17} /> Coffee for the soul
        </span>
        <i className="strip-dot" />
        <span>
          <Heart size={16} /> A home for every traveller
        </span>
      </div>
      <section className="section" id="welcome">
        <div className="container-cafe intro-grid">
          <div>
            <Eyebrow>More than a café</Eyebrow>
            <h2>
              Some places are found.
              <br />
              <em>Others are felt.</em>
            </h2>
            <p className="prose-copy">
              Tucked away in the quiet hills of Himachal, Musafir is a little haven for wandering
              souls. Here, the coffee is warm, the views are endless, and there’s always room for
              one more story.
            </p>
            <p className="prose-copy">
              Come with a book, a friend, or just yourself. Stay for a cup.
              <br />
              Leave with something more.
            </p>
            <Link className="text-link" to="/about">
              The story behind Musafir <ArrowRight size={15} />
            </Link>
          </div>
          <div className="intro-photo">
            <img
              src={images.coffee}
              alt="A cappuccino and an open book beside a mountain-view café window"
              loading="lazy"
            />
            <span className="photo-note">A cup of coffee. A world of possibilities.</span>
          </div>
        </div>
      </section>
      <section className="section soft-section">
        <div className="container-cafe">
          <div className="section-head">
            <div>
              <Eyebrow>Make a little room for living</Eyebrow>
              <h2>Moments, not just memories.</h2>
            </div>
            <Link to="/experiences" className="text-link">
              All experiences <ArrowRight size={15} />
            </Link>
          </div>
          <div className="item-grid">
            {experiences.map((item) => (
              <Link to="/experiences" className="editorial-card" key={item.title}>
                <div className="image-wrap">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
                <div className="card-meta">{item.category}</div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container-cafe intro-grid">
          <div className="intro-photo">
            <img
              src={images.food}
              alt="Traditional Himachali siddu served with ghee and green chutney"
              loading="lazy"
            />
          </div>
          <div>
            <Eyebrow>Rooted in the hills</Eyebrow>
            <h2>
              A little local.
              <br />
              <em>A lot of heart.</em>
            </h2>
            <p className="prose-copy">
              Freshly brewed favourites meet the comforting flavours of Himachal. From our signature
              cappuccino to homemade siddu, every plate is a little invitation to stay.
            </p>
            <Link to="/menu" className="text-link">
              Take a look at our menu <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <div className="quote-band">
        <BookOpen size={24} className="mx-auto mb-5" />
        <blockquote>
          “Maybe the best journeys aren’t about finding a place.
          <br />
          Maybe they’re about finding a little of yourself.”
        </blockquote>
        <p>THE MUSAFIR WAY</p>
      </div>
      <section className="section">
        <div className="container-cafe">
          <div className="section-head">
            <div>
              <Eyebrow>Notes from the mountains</Eyebrow>
              <h2>Stories for the road.</h2>
            </div>
            <Link to="/blog" className="text-link">
              Read the blog <ArrowRight size={15} />
            </Link>
          </div>
          <div className="item-grid">
            {articles.map((a) => (
              <Link
                to="/blog/$slug"
                params={{ slug: a.slug }}
                key={a.slug}
                className="editorial-card"
              >
                <div className="image-wrap">
                  <img src={a.image} alt={a.title} loading="lazy" />
                </div>
                <div className="card-meta">
                  {a.category} · {a.read}
                </div>
                <h3>{a.title}</h3>
                <p>{a.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
