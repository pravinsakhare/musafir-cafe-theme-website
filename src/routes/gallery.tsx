import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell, PageHeading } from "@/components/cafe/SiteLayout";
import { galleryItems, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/gallery")({
  head: () =>
    pageHead(
      "A glimpse of Musafir",
      "Explore our imagined Himalayan café through photographs of mountain views, wooden interiors, local food, and bonfire evenings.",
    ),
  component: Gallery,
});
function Gallery() {
  const [filter, setFilter] = useState("All");
  const [selected, setSelected] = useState<number | null>(null);
  const items = galleryItems.filter((i) => filter === "All" || i.category === filter);
  const active = selected !== null ? items[selected] : undefined;
  useEffect(() => {
    if (selected === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "ArrowRight") setSelected((i) => (i === null ? null : (i + 1) % items.length));
      if (e.key === "ArrowLeft")
        setSelected((i) => (i === null ? null : (i - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", handle);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", handle);
    };
  }, [selected, items.length]);
  return (
    <PageShell>
      <PageHeading eyebrow="Little glimpses. Lasting feelings." title="Through the Musafir lens">
        The light on a wooden table. The warmth of a fire. The mountains, just being mountains.
      </PageHeading>
      <section className="section">
        <div className="container-cafe">
          <div className="filter-bar">
            {["All", "Mountains", "Café Life", "Food", "Experiences"].map((c) => (
              <Button
                key={c}
                variant="chip"
                aria-pressed={filter === c}
                data-active={filter === c}
                onClick={() => {
                  setFilter(c);
                  setSelected(null);
                }}
              >
                {c}
              </Button>
            ))}
          </div>
          <div className="gallery-grid">
            {items.map((i, index) => (
              <Button
                variant="ghost"
                key={i.title}
                className="gallery-button"
                onClick={() => setSelected(index)}
                aria-label={`View ${i.title}`}
              >
                <img src={i.image} alt={i.title} />
                <span>{i.title}</span>
              </Button>
            ))}
          </div>
        </div>
      </section>
      {active && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setSelected(null)}
        >
          <Button
            variant="lightbox"
            size="icon"
            className="lightbox-close"
            aria-label="Close photograph"
            autoFocus
            onClick={() => setSelected(null)}
          >
            <X />
          </Button>
          <Button
            variant="lightbox"
            size="icon"
            className="lightbox-prev"
            aria-label="Previous photograph"
            onClick={(e) => {
              e.stopPropagation();
              setSelected((i) => (i === null ? null : (i - 1 + items.length) % items.length));
            }}
          >
            <ChevronLeft />
          </Button>
          <img src={active.image} alt={active.title} onClick={(e) => e.stopPropagation()} />
          <Button
            variant="lightbox"
            size="icon"
            className="lightbox-next"
            aria-label="Next photograph"
            onClick={(e) => {
              e.stopPropagation();
              setSelected((i) => (i === null ? null : (i + 1) % items.length));
            }}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </PageShell>
  );
}
