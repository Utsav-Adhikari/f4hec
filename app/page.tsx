import SiteHeader from "./site-header";
import Image from "next/image";
import HeroSlideshow from "./hero-slideshow";
import Link from "next/link";
import NewsletterForm from "./newsletter-form";
import { newsPosts } from "./news-data";
import newsContent from "./news-content.json";
import { readCmsContent } from "../lib/cms";

export const dynamic = "force-dynamic";

export default async function Home() {
  const cms = await readCmsContent();
  const home = cms.home;
  return (
    <>
      <SiteHeader />

      <main id="top">
        <section
          className="hero"
          aria-label="Photos of Frederic's home, farm, and surroundings"
        >
          <HeroSlideshow />
          <div className="hero-content">
            <p className="eyebrow hero-eyebrow">
              {home.eyebrow}
            </p>
            <h1 id="hero-title">
              {home.title}{" "}
              <em>{home.highlight}</em>
            </h1>
            <p className="hero-description">
              {home.description}
            </p>
            <Link className="button button--light" href="/profile">
              Meet Frederic <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <section className="profile-teaser" aria-label="Frederic's profile">
          <Link className="profile-teaser-link" href="/profile">
            <div className="profile-teaser-photo">
              <Image
                alt="Frederic at his amateur radio station"
                fill
                sizes="112px"
                src="/images/profile/radio.webp"
              />
            </div>
            <div className="profile-teaser-copy">
              <p className="eyebrow">Meet the operator</p>
              <h2>{home.profileTitle} <em>{home.profileHighlight}</em></h2>
              <p>{home.profileDescription}</p>
              <span className="text-link">
                Read Frederic&apos;s profile <span aria-hidden="true">↗</span>
              </span>
            </div>
          </Link>
        </section>

        <section className="intro-strip" aria-label="Travel philosophy">
          <p>Go somewhere new</p>
          <span aria-hidden="true">✳</span>
          <p>Stay a little longer</p>
          <span aria-hidden="true">✳</span>
          <p>Bring the good stories home</p>
        </section>

        <section
          className="field-notes-section"
          id="field-notes"
          aria-labelledby="field-notes-title"
        >
          <div className="field-notes-inner">
            <div className="field-notes-heading">
              <p className="eyebrow">A life between land and airwaves</p>
              <h2 id="field-notes-title">
                Two horizons.<br />
                <em>One curious mind.</em>
              </h2>
              <p className="field-notes-intro">
                {home.fieldNotesIntro}
              </p>
            </div>

            <div className="field-notes-grid">
              <article className="field-note">
                <span className="field-note-number">01 / LAND</span>
                <h3>Rooted in the fields</h3>
                <p>
                  Farming keeps Frederic close to the seasons. Each day begins
                  with the real landscape outside his door.
                </p>
              </article>
              <article className="field-note">
                <span className="field-note-number">02 / SIGNAL</span>
                <h3>Listening beyond home</h3>
                <p>
                  At the radio, a quiet moment can become a conversation with
                  someone thousands of kilometres away.
                </p>
              </article>
              <article className="field-note">
                <span className="field-note-number">03 / DISCOVERY</span>
                <h3>Always another horizon</h3>
                <p>
                  Every new contact carries a place, a voice, and a story.
                  That sense of discovery is what keeps the dial turning.
                </p>
              </article>
            </div>

            <Link className="field-notes-link" href="/profile">
              Get to know Frederic <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <section
          className="recent-posts-section"
          id="recent-posts"
          aria-labelledby="recent-posts-title"
        >
          <div className="recent-posts-inner">
            <div className="recent-posts-heading">
              <p className="eyebrow">From the logbook</p>
              <h2 id="recent-posts-title">Recent posts</h2>
              <p>
                Field notes and stories from Frederic&apos;s radio adventures.
              </p>
            </div>
            <div className="recent-posts-grid">
              {newsPosts.slice(0, 3).map((post) => {
                const cmsPost = cms.news.posts[post.slug];
                const displayPost = cmsPost
                  ? { ...post, ...cmsPost }
                  : post;
                const content =
                  cmsPost?.content ??
                  cms.news.content[post.slug] ??
                  newsContent[post.slug];
                const excerpt =
                  content
                    .split(/\n\s*\n/)
                    .find((paragraph) => paragraph.trim().length > 100) ??
                  content;

                return (
                  <article className="recent-post-card" key={post.slug}>
                    <Link
                      className="recent-post-card-link"
                      href={`/news/${post.slug}`}
                    >
                      <div className="recent-post-image">
                        {displayPost.image && (
                          <Image
                            alt={displayPost.alt}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 900px) 50vw, 25vw"
                            src={displayPost.image}
                            unoptimized
                          />
                        )}
                      </div>
                      <div className="recent-post-content">
                        <span className="recent-post-arrow" aria-hidden="true">
                          ↗
                        </span>
                        <p className="recent-post-meta">
                          {post.category} <span aria-hidden="true">·</span>{" "}
                          {post.date}
                        </p>
                        <h3>{post.title}</h3>
                        <p className="recent-post-summary">{excerpt.trim()}</p>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
            <Link className="news-all-link" href="/news">
              Explore all news <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <section className="home-visitors-section" aria-label="Website visitors">
          <div className="home-visitors-grid">
            <Image
              alt="Visitor statistics by country"
              height={171}
              src="/images/visitors/visitor-world.png"
              width={396}
            />
            <Image
              alt="Visitor statistics by region"
              height={137}
              src="/images/visitors/visitor-region.png"
              width={337}
            />
            <Image
              alt="Visitor statistics for Canada"
              height={137}
              src="/images/visitors/visitor-canada.png"
              width={337}
            />
          </div>
        </section>

        <section className="newsletter-section" id="newsletter">
          <h2>Subscribe to my Newsletter</h2>
          <NewsletterForm />
          <Link
            className="newsletter-contact"
            href="/contact"
          >
            Contact
          </Link>
        </section>
      </main>

    </>
  );
}
