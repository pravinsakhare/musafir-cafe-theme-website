import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Clock, Mail } from "lucide-react";
import { PageShell, PageHeading, Eyebrow } from "@/components/cafe/SiteLayout";
import { SubmissionForm } from "@/components/cafe/SubmissionForm";
import { cafe } from "@/config/cafe";
import { images, pageHead } from "@/features/cafe/content";
export const Route = createFileRoute("/contact")({
  head: () =>
    pageHead(
      "Plan your visit",
      "Find our fictional café in Naggar, Himachal Pradesh, view opening hours, or send an enquiry to Musafir Pahadi Café.",
    ),
  component: Contact,
});
function Contact() {
  return (
    <PageShell>
      <PageHeading eyebrow="There’s a seat waiting for you" title="Let’s meet in the mountains">
        Have a question, a gathering in mind, or a story to share? Say hello.
      </PageHeading>
      <section className="section">
        <div className="container-cafe form-grid">
          <div>
            <Eyebrow>Find your way here</Eyebrow>
            <h2>
              A little off the road.
              <br />
              <em>Right where you belong.</em>
            </h2>
            <div className="info-line">
              <MapPin size={20} />
              <div>
                <strong>{cafe.location}</strong>
                {cafe.address}
              </div>
            </div>
            <div className="info-line">
              <Clock size={20} />
              <div>
                <strong>Opening hours</strong>
                {cafe.hours}
              </div>
            </div>
            <div className="info-line">
              <Mail size={20} />
              <div>
                <strong>Say hello</strong>
                <a href={`mailto:${cafe.email}`}>{cafe.email}</a>
              </div>
            </div>
            <p className="prose-copy">
              Musafir is a fictional café concept. The location, hours, and email are illustrative;
              no real-world reservations are made. Enquiries submitted here are stored for this
              portfolio project.
            </p>
            <img
              src={images.terrace}
              className="w-full rounded-sm mt-8"
              alt="Our imagined café terrace in Naggar"
              loading="lazy"
            />
          </div>
          <div>
            <h3 className="text-3xl mb-7">A note to Musafir</h3>
            <SubmissionForm kind="enquiry" />
          </div>
        </div>
      </section>
    </PageShell>
  );
}
