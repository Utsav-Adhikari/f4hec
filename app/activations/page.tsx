import Image from "next/image";
import Link from "next/link";
import SiteHeader from "../site-header";
import { activations, donors } from "./data";
import { readCmsContent } from "../../lib/cms";

export default async function ActivationsPage() {
  const cms = await readCmsContent();
  const activationRecords = activations.map((activation) => ({
    ...activation,
    ...cms.activations.records[activation.slug],
  }));
  const customSectionFields = Object.entries(cms.activations).filter(
    ([key]) => !["title", "donors", "records"].includes(key),
  );
  const donorRecords =
    Object.keys(cms.activations.donors).length > 0
      ? Object.values(cms.activations.donors)
      : donors;
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section
          className="activations-section"
          aria-label="DX activation locations and donor recognition"
        >
          <div className="activations-inner">
            <h1 className="activations-title">{cms.activations.title}</h1>

            <div className="activations-top">
              <figure className="activation-map">
                <div className="map-frame">
                  <Image
                    alt="World map showing Frederic's DX activation locations, marked by callsign"
                    height={500}
                    priority
                    sizes="(max-width: 640px) 100vw, 68vw"
                    src="/images/activations/activation-map.webp"
                    width={1148}
                  />
                </div>
                <div className="map-attribution">© OpenStreetMap contributors</div>
              </figure>

              <aside className="donors-panel" aria-label="F4HEC donors list">
                <div className="donors-header">F4HEC Donors</div>
                <ul className="donors-list">
                  {donorRecords.map((donor) => (
                    <li className="donor-item" key={donor.callsign}>
                      <div className="donor-name">
                        <strong>{donor.callsign}</strong> - {donor.name}
                      </div>
                      <div className="donor-date">{donor.date}</div>
                    </li>
                  ))}
                </ul>
              </aside>
            </div>

            <div className="activations-grid">
              {activationRecords.map((activation, index) => (
                <Link
                  aria-label={`Read the ${activation.callsign} activation details`}
                  className={`activation-card${activation.featured ? " activation-card--featured" : ""}`}
                  href={`/activations/${activation.slug}`}
                  key={activation.callsign}
                >
                  <div className="activation-photo">
                    {activation.image ? (
                      <Image
                        alt={activation.alt}
                        fill
                        sizes={
                          activation.featured
                            ? "(max-width: 640px) 100vw, (max-width: 900px) 100vw, 50vw"
                            : "(max-width: 640px) 100vw, (max-width: 900px) 50vw, 25vw"
                        }
                        src={activation.image}
                      />
                    ) : (
                      <div aria-hidden="true" className="activation-photo-placeholder" />
                    )}
                    <span className="activation-index">
                      {String(index + 1).padStart(2, "0")} / FIELD LOG
                    </span>
                    <span className="activation-caption">
                      <span className="activation-callsign">
                        {activation.callsign}
                      </span>
                    </span>
                  </div>
                  <div className="activation-card-content">
                    <div className="activation-card-heading">
                      <h2>{activation.callsign}</h2>
                      <span className="activation-view">
                        View details <span aria-hidden="true">↗</span>
                      </span>
                    </div>
                    <p className="activation-location">{activation.location}</p>
                    <p className="activation-dates">
                      <span>Activation dates</span> {activation.dates}
                    </p>
                    <p className="activation-summary">{activation.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
            {customSectionFields.length > 0 ? (
              <dl className="activation-custom-fields" aria-label="Additional DX activation content">
                {customSectionFields.map(([key, value]) => (
                  <div key={key}>
                    <dt>{key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (letter) => letter.toUpperCase())}</dt>
                    <dd>{typeof value === "string" ? value : JSON.stringify(value)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </section>
      </main>
    </>
  );
}
