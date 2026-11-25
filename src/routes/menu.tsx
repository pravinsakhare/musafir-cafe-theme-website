import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Coffee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell, PageHeading } from "@/components/cafe/SiteLayout";
import { menuCategories, menuItems, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/menu")({
  head: () =>
    pageHead(
      "The menu",
      "Browse freshly brewed coffee, warm chai, café classics, and traditional Himachali specialties at Musafir Pahadi Café.",
    ),
  component: Menu,
});
function Menu() {
  const [category, setCategory] = useState<string>("All");
  const items = menuItems.filter((item) => category === "All" || item.category === category);
  return (
    <PageShell>
      <PageHeading eyebrow="Freshly made. Slowly enjoyed." title="A taste of the mountains">
        Comfort in a cup. A little home on a plate. Good things are worth taking your time over.
      </PageHeading>
      <section className="section">
        <div className="container-cafe">
          <div className="filter-bar" aria-label="Menu categories">
            {menuCategories.map((c) => (
              <Button
                key={c}
                variant="chip"
                data-active={category === c}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c === "Coffee" && <Coffee />}
                {c}
              </Button>
            ))}
          </div>
          <div className="menu-grid" aria-live="polite">
            {items.map((item) => (
              <div className="menu-item" key={item.name}>
                <div className="menu-item-top">
                  <h3>{item.name}</h3>
                  <span className="price">₹{item.price}</span>
                </div>
                <p>{item.description}</p>
                {item.tag && <div className="menu-tag">{item.tag}</div>}
              </div>
            ))}
          </div>
          <p className="prose-copy text-center mt-10">
            Please let us know about any allergies before ordering. Menu and prices are part of our
            fictional café concept.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
