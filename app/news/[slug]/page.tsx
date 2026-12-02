import Image from "next/image";
import { notFound } from "next/navigation";
import SiteHeader from "../../site-header";
import StoryPhotoGallery from "../story-photo-gallery";
import NewsSidebar from "../news-sidebar";
import { newsGalleries, newsPosts, newsVideos } from "../../news-data";
import newsContent from "../../news-content.json";
import { readCmsContent } from "../../../lib/cms";
import { sanitizeNewsHtml } from "../../../lib/news-content";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return newsPosts.map(({ slug }) => ({ slug }));
}

export default async function NewsStoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = newsPosts.find((item) => item.slug === slug);

  if (!post) {
    notFound();
  }

  const gallery = newsGalleries[post.slug];
  const cms = await readCmsContent();
  const cmsPost = cms.news.posts[slug];
  const displayPost = cmsPost
    ? {
        ...post,
        title: cmsPost.title,
        date: cmsPost.date,
        category: cmsPost.category,
        image: cmsPost.image,
        alt: cmsPost.alt,
      }
    : post;
  const galleryImages =
    cmsPost?.galleries && cmsPost.galleries.length > 0
      ? cmsPost.galleries
      : gallery;
  const useCmsMainImage =
    cmsPost?.image != null && cmsPost.image !== post.image;
  const storyContent =
    cmsPost?.content ??
    cms.news.content[post.slug] ??
    newsContent[post.slug as keyof typeof newsContent];

  return (
    <>
      <SiteHeader />
      <main className="news-story-section">
        <div className="news-page-inner">
          <div className="news-page-layout">
            <article className="news-story">
              <header className="news-story-heading">
                <p className="news-eyebrow">{displayPost.category}</p>
                <h1>{displayPost.title}</h1>
                <p className="news-story-date">
                  <time>{displayPost.date}</time>
                </p>
              </header>

              {galleryImages && !useCmsMainImage ? (
                <StoryPhotoGallery
                  images={galleryImages}
                  title={displayPost.title}
                />
              ) : (
                <>
                  {displayPost.image && (
                    <div className="news-story-image">
                      <Image
                        alt={displayPost.alt}
                        fill
                        priority
                        sizes="(max-width: 760px) 100vw, 1000px"
                        src={displayPost.image}
                        unoptimized
                      />
                    </div>
                  )}
                  {useCmsMainImage && galleryImages && (
                    <StoryPhotoGallery
                      images={galleryImages}
                      title={displayPost.title}
                    />
                  )}
                </>
              )}
              {(cmsPost?.video ?? newsVideos[post.slug]) && (
                <div className="news-story-video">
                  <iframe
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    src={cmsPost?.video ?? newsVideos[post.slug]}
                    title={`${displayPost.title} video`}
                  />
                </div>
              )}
              <div
                className="news-story-content"
                dangerouslySetInnerHTML={{
                  __html: sanitizeNewsHtml(storyContent),
                }}
              />
            </article>
            <NewsSidebar />
          </div>
        </div>
      </main>
    </>
  );
}
