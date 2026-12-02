import SiteHeader from "../site-header";
import ContactForm from "./contact-form";

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="contact-page">
        <section className="contact-information" aria-labelledby="contact-title">
          <h1 id="contact-title">Contact Information</h1>
          <address>
            <p>
              <span className="contact-icon" aria-hidden="true">⌖</span>
              2 Les Ferrands, 37800 DRACHE, France
            </p>
            <p>
              <span className="contact-icon" aria-hidden="true">✉</span>
              <a href="mailto:f4hec.freddy@gmail.com">f4hec.freddy@gmail.com</a>
            </p>
          </address>
        </section>
        <section className="contact-form-section" aria-label="Send Frederic a message">
          <ContactForm />
        </section>
        <section className="contact-map" aria-label="Map showing the F4HEC location">
          <iframe
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=2+Les+Ferrands,+37800+DRACHE,+France&output=embed"
            title="Map of 2 Les Ferrands, DRACHE, France"
          />
          <a
            href="https://www.google.com/maps?q=2+Les+Ferrands,+37800+DRACHE,+France"
            rel="noreferrer"
            target="_blank"
          >
            Open in Maps
          </a>
        </section>
      </main>
    </>
  );
}
