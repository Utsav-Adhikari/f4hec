import Image from "next/image";
import Link from "next/link";
import SiteHeader from "../site-header";
import { newsPosts } from "../news-data";
import NewsSidebar from "./news-sidebar";
import { readCmsContent } from "../../lib/cms";

export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const cms = await readCmsContent();
  const posts = newsPosts.map((post) => ({
    ...post,
    ...(cms.news.posts[post.slug] ?? {}),
  }));
  return (
    <>
      <SiteHeader />
      <main className="news-page">
        <section className="news-archive" aria-labelledby="news-archive-title">
          <div className="news-page-inner">
            <div className="news-page-layout">
              <div className="news-page-main">
                <div className="news-page-heading">
                  <div>
                    <p className="news-eyebrow">THE LOGBOOK</p>
                    <h1 id="news-archive-title">Blog</h1>
                  </div>
                  <p>Dispatches and updates, newest first.</p>
                </div>
                <div className="news-archive-grid">
                  {posts.map((post) => {
                    return (
                      <article className="news-archive-card" key={post.slug}>
                        <Link
                          aria-label={`Read ${post.title}`}
                          className="news-archive-link"
                          href={`/news/${post.slug}`}
                        >
                          {post.image && (
                            <div className="news-archive-image">
                              <Image
                                alt={post.alt}
                                fill
                                sizes="(max-width: 680px) 100vw, (max-width: 1000px) 50vw, 33vw"
                                src={post.image}
                                unoptimized
                              />
                            </div>
                          )}
                          <div className="news-archive-copy">
                            <p className="news-archive-meta">
                              <span>{post.category}</span>
                              <span aria-hidden="true">·</span>
                              <time>{post.date}</time>
                            </p>
                            <h3>{post.title}</h3>
                            <span className="news-read-link">
                              Read story <span aria-hidden="true">↗</span>
                            </span>
                          </div>
                        </Link>
                      </article>
                    );
                  })}
                </div>
              </div>
              <NewsSidebar />
            </div>
          </div>
        </section>

      </main>
    </>
  );
}
