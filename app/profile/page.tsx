import Link from "next/link";
import Image from "next/image";
import SiteHeader from "../site-header";
import { readCmsContent } from "../../lib/cms";

const profilePhotos = [
  {
    src: "/images/profile/radio.webp",
    alt: "Frederic at his amateur radio station",
  },
  {
    src: "/images/hero/poppy-field.jpg",
    alt: "A field of red poppies on the Fontaine family farm",
  },
  {
    src: "/images/hero/willow-and-rainbow.jpg",
    alt: "Radio antennas above the farm at dusk",
  },
  {
    src: "/images/hero/field-flowers.jpg",
    alt: "A farmhouse with the French flag flying outside",
  },
  {
    src: "/images/profile/radio-operation.webp",
    alt: "A radio dish silhouetted against the sunset",
  },
  {
    src: "/images/profile/radio-equipment.webp",
    alt: "Frederic visiting an aircraft cockpit",
  },
];

export default async function ProfilePage() {
  const cms = await readCmsContent();
  const profile = cms.profile;
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section
          className="profile-section"
          id="profile"
          aria-labelledby="profile-title"
        >
          <div className="profile-inner">
            <div className="profile-copy">
              <p className="eyebrow">Biography</p>
              <h1 id="profile-title">
                {profile.title} <em>{profile.highlight}</em>
              </h1>
              {profile.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              <Link
                className="text-link"
                href="/contact"
              >
                Get in touch <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <div
              className="profile-gallery"
              aria-label="Photos from Frederic's profile"
            >
              {profilePhotos.map((photo) => (
                <div className="profile-gallery-item" key={photo.src}>
                  <Image
                    alt={photo.alt}
                    className="profile-gallery-image"
                    fill
                    sizes="(max-width: 640px) 45vw, (max-width: 900px) 44vw, 25vw"
                    src={photo.src}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
