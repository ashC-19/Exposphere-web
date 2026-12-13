import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/content/site";

const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.contact.address)}`;
const linkClass = "font-semibold text-midnight underline-offset-4 hover:underline";

// Approved contact data (PROGRESS). Plain address and a plain Maps link: no embed, no third-party script (Q-2.7-5).
export function ContactDetails() {
  return (
    <section aria-labelledby="contact-details" className="rounded-card bg-ivory p-6 lg:p-8">
      <h2 id="contact-details" className="font-heading text-h4 font-bold">
        Contact details
      </h2>
      <ul className="mt-6 space-y-5 text-body">
        <li className="flex gap-3">
          <Mail aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-dark" />
          <a href={`mailto:${site.contact.email}`} className={linkClass}>
            {site.contact.email}
          </a>
        </li>
        <li className="flex gap-3">
          <Phone aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-dark" />
          <a href={site.contact.phoneHref} className={linkClass}>
            {site.contact.phoneDisplay}
          </a>
        </li>
        <li className="flex gap-3">
          <MapPin aria-hidden="true" size={20} strokeWidth={1.75} className="mt-0.5 shrink-0 text-gold-dark" />
          <div>
            <address className="not-italic">{site.contact.address}</address>
            <a href={mapsHref} className="mt-1 inline-flex min-h-6 items-center text-small text-gold-dark underline underline-offset-4">
              Open in Google Maps
            </a>
          </div>
        </li>
      </ul>
    </section>
  );
}
