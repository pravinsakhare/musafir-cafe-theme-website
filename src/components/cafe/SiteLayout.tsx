import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionOptions } from "@/features/admin/session";
import { supabase } from "@/integrations/supabase/client";
import { Menu, Mountain, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cafe, navigation } from "@/config/cafe";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header relative">
      <div className="container-cafe header-inner">
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <Mountain className="brand-icon" aria-hidden="true" />
          <span>
            <span className="brand-name block">Musafir</span>
            <span className="brand-sub block">Café</span>
          </span>
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-link"
              activeProps={{ className: "nav-link active" }}
              activeOptions={{ exact: item.to === "/" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Button asChild variant="cafe" className="header-visit">
          <Link to="/contact">Plan your visit</Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="mobile-nav-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {navigation.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="nav-link"
              activeProps={{ className: "nav-link active" }}
              activeOptions={{ exact: item.to === "/" }}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
export function SiteFooter() {
  const { data: user } = useQuery(sessionOptions);
  const client = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await client.cancelQueries();
    client.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  return (
    <footer className="site-footer">
      <div className="container-cafe">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand">
              <Mountain className="brand-icon" aria-hidden="true" />
              <span>
                <span className="brand-name block">Musafir</span>
                <span className="brand-sub block">Café</span>
              </span>
            </Link>
            <p>
              A mountain café for travellers, stories, good coffee, and conversations that stay with
              you.
            </p>
          </div>
          <div>
            <h2 className="footer-title">Explore</h2>
            <div className="footer-links">
              {navigation.slice(1, 5).map((i) => (
                <Link key={i.to} to={i.to}>
                  {i.label}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h2 className="footer-title">Visit</h2>
            <div className="footer-links">
              <span>{cafe.location}</span>
              <span>{cafe.hours}</span>
              <a href={`mailto:${cafe.email}`}>{cafe.email}</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Musafir Café. A fictional café concept.</span>
          <div className="flex items-center gap-4">
            <Link to={user ? "/admin" : "/auth"}>{user ? "Admin inbox" : "Admin sign in"}</Link>
            {user && (
              <Button variant="ghost" size="sm" onClick={signOut}>
                Sign out
              </Button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
export function PageHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="page-heading">
      <p className="eyebrow">
        <span className="eyebrow-line" />
        {eyebrow}
        <span className="eyebrow-line" />
      </p>
      <h1>{title}</h1>
      <p>{children}</p>
    </section>
  );
}
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="eyebrow text-earth">
      <span className="eyebrow-line" />
      {children}
    </p>
  );
}
