import Image from "next/image";
import { notFound } from "next/navigation";
import SiteHeader from "../../site-header";
import { activations, donors } from "../data";
import { readCmsContent } from "../../../lib/cms";

export function generateStaticParams() {
  return activations.map(({ slug }) => ({ slug }));
}

export default async function ActivationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const originalActivation = activations.find((item) => item.slug === slug);

  if (!originalActivation) {
    notFound();
  }

  const cms = await readCmsContent();
  const activation = {
    ...originalActivation,
    ...cms.activations.records[slug],
  };
  const donorRecords =
    Object.keys(cms.activations.donors).length > 0
      ? Object.values(cms.activations.donors)
      : donors;
  const knownActivationFields = new Set([
    "slug",
    "callsign",
    "image",
    "images",
    "alt",
    "location",
    "dates",
    "operator",
    "dxcc",
    "contacts",
    "summary",
    "notes",
    "qslNotes",
    "descriptionHtml",
    "coordinates",
    "featured",
  ]);
  const customActivationFields = Object.entries(activation).filter(
    ([key]) => !knownActivationFields.has(key),
  );
  const customSectionFields = Object.entries(cms.activations).filter(
    ([key]) => !["title", "donors", "records"].includes(key),
  );
  const displayedCustomFields = [
    ...customSectionFields,
    ...customActivationFields,
  ].filter(
    ([key, value], index, fields) =>
      fields.findIndex(([candidateKey]) => candidateKey === key) === index &&
      value !== undefined &&
      value !== null &&
      value !== "",
  );

  const mapUrl = activation.coordinates
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${activation.coordinates.longitude - 1}%2C${activation.coordinates.latitude - 0.75}%2C${activation.coordinates.longitude + 1}%2C${activation.coordinates.latitude + 0.75}&layer=mapnik&marker=${activation.coordinates.latitude}%2C${activation.coordinates.longitude}`
    : null;

  return (
    <>
      <SiteHeader />
      <main className="activation-detail-section">
        <article className="activation-detail-inner">
          <header className="activation-detail-heading">
            <p className="activation-detail-eyebrow">FIELD ACTIVATION</p>
            <h1>{activation.callsign}</h1>
            <p>{activation.summary}</p>
          </header>

          <div className="activation-detail-layout">
            <aside className="activation-detail-sidebar" aria-label="F4HEC supporters and visitors">
              <div className="donors-panel">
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
              </div>
              <div className="activation-visitors">
                <p>Visitors</p>
                <Image
                  alt="Visitor statistics"
                  height={137}
                  src="/images/activations/visitors.png"
                  width={316}
                />
              </div>
            </aside>

            <div className="activation-detail-main">
              <div className="activation-detail-overview">
                <div className="activation-detail-photo">
                  {activation.image ? (
                    <Image
                      alt={activation.alt}
                      fill
                      priority
                      sizes="(max-width: 900px) 100vw, 62vw"
                      src={activation.image}
                    />
                  ) : (
                    <div aria-hidden="true" className="activation-detail-photo-placeholder" />
                  )}
                </div>

                <dl className="activation-facts">
                  <div>
                    <dt>Location</dt>
                    <dd>{activation.location}</dd>
                  </div>
                  <div>
                    <dt>Activation dates</dt>
                    <dd>{activation.dates}</dd>
                  </div>
                  <div>
                    <dt>Operator callsign</dt>
                    <dd>{activation.operator}</dd>
                  </div>
                  <div>
                    <dt>DXCC entity</dt>
                    <dd>{activation.dxcc}</dd>
                  </div>
                  <div>
                    <dt>Contact count</dt>
                    <dd>{activation.contacts}</dd>
                  </div>
                </dl>
              </div>

          {mapUrl &&
          slug !== "fpf4hec" &&
          slug !== "kh0f4hec" &&
          slug !== "to5fp" &&
          slug !== "kh2f4hec" &&
          slug !== "muf4hec" &&
          slug !== "mjf4hec" &&
          slug !== "jd1box" ? (
            <section className="activation-map-panel" aria-label="Activation map">
              <div className="activation-map-heading">
                <div>
                  <p className="activation-detail-eyebrow">FIELD POSITION</p>
                  <h2>Find the activation</h2>
                </div>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${activation.coordinates?.latitude}&mlon=${activation.coordinates?.longitude}#map=8/${activation.coordinates?.latitude}/${activation.coordinates?.longitude}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  Open larger map <span aria-hidden="true">↗</span>
                </a>
              </div>
              <iframe
                className="activation-map-embed"
                loading="lazy"
                src={mapUrl}
                title={`Map of ${activation.location}`}
              />
              <p className="activation-map-attribution">
                Map data © OpenStreetMap contributors
              </p>
            </section>
          ) : null}

          <div className="activation-detail-copy">
            {activation.descriptionHtml ? (
              <section className="activation-detail-panel activation-story-panel">
                <p className="activation-detail-eyebrow">FIELD LOG</p>
                <h2>The complete expedition record</h2>
                <div
                  className="activation-rich-copy"
                  dangerouslySetInnerHTML={{
                    __html: activation.descriptionHtml,
                  }}
                />
              </section>
            ) : null}

            <section className="activation-detail-panel">
              <p className="activation-detail-eyebrow">EXPEDITION NOTES</p>
              <h2>From the field</h2>
              <ul>
                {activation.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </section>

            <section className="activation-detail-panel activation-qsl-panel">
              <p className="activation-detail-eyebrow">LOG & CONFIRMATION</p>
              <h2>QSL information</h2>
              {activation.qslNotes.length > 0 ? (
                <ul>
                  {activation.qslNotes.map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              ) : (
                <p>
                  The original activation record does not include QSL
                  instructions.
                </p>
              )}
            </section>
          </div>
          {displayedCustomFields.length > 0 ? (
            <dl className="activation-custom-fields" aria-label="Additional activation content">
              {displayedCustomFields.map(([key, value]) => (
                <div key={key}>
                  <dt>{key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (letter) => letter.toUpperCase())}</dt>
                  <dd>{typeof value === "string" ? value : JSON.stringify(value)}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {slug === "fpf4hec" ? (
            <section className="activation-image-panel" aria-label="FP/F4HEC map">
              <Image
                alt="Map of the FP/F4HEC activation location"
                height={500}
                src="/images/activations/fp-f4hec-map.png"
                width={640}
              />
            </section>
          ) : null}

          {slug === "kh0f4hec" ? (
            <section className="activation-image-panel" aria-label="KH0/F4HEC map">
              <Image
                alt="Map of the KH0/F4HEC activation location"
                height={500}
                src="/images/activations/kh0-f4hec-map.png"
                width={640}
              />
            </section>
          ) : null}

          {slug === "to5fp" ? (
            <section className="activation-image-panel" aria-label="TO5FP map">
              <Image
                alt="Map of the TO5FP activation location"
                height={500}
                src="/images/activations/to5fp-map.png"
                width={640}
              />
            </section>
          ) : null}

          {slug === "kh2f4hec" ? (
            <section className="activation-image-panel" aria-label="KH2/F4HEC map">
              <Image
                alt="Map of the KH2/F4HEC activation location"
                height={500}
                src="/images/activations/kh2-f4hec-map.png"
                width={640}
              />
            </section>
          ) : null}

          {slug === "muf4hec" ? (
            <section className="activation-image-panel" aria-label="MU/F4HEC map">
              <Image
                alt="Map of the MU/F4HEC activation location"
                height={500}
                src="/images/activations/mu-f4hec-map.png"
                width={640}
              />
            </section>
          ) : null}

          {slug === "mjf4hec" ? (
            <section className="activation-image-panel" aria-label="MJ/F4HEC map">
              <Image
                alt="Map of the MJ/F4HEC activation location"
                height={500}
                src="/images/activations/mj-f4hec-map.png"
                width={640}
              />
            </section>
          ) : null}

              {slug === "jd1box" ? (
                <section className="activation-image-panel" aria-label="JD1BOX map">
                  <Image
                    alt="Map of the JD1BOX activation location"
                    height={500}
                    src="/images/activations/jd1box-map.png"
                    width={640}
                  />
                </section>
              ) : null}
            </div>
          </div>
        </article>
      </main>
    </>
  );
}
