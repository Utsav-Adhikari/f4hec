import Image from "next/image";
import Link from "next/link";
import { newsPosts } from "../news-data";
import { readCmsContent } from "../../lib/cms";

export default async function NewsSidebar() {
  const cms = await readCmsContent();
  const cmsRecentPosts = newsPosts.slice(0, 5).map((post) => ({
    ...post,
    ...(cms.news.posts[post.slug] ?? {}),
  }));
  const updatedRecentPosts = [
    ...cmsRecentPosts.map((post) => ({
      title: post.title,
      date: post.date,
      image: post.image,
      imageAlt: post.alt,
      href: `/news/${post.slug}`,
    })),
  ];

  return (
    <aside className="news-sidebar" aria-label="Blog categories and recent posts">
      <section className="news-sidebar-section" aria-labelledby="categories-title">
        <h2 id="categories-title">Categories</h2>
        <ul className="news-category-list">
          <li>
            <span>Travel</span>
            <strong>9</strong>
          </li>
          <li>
            <span>X</span>
            <strong>1</strong>
          </li>
        </ul>
      </section>

      <section className="news-sidebar-section" aria-labelledby="recent-posts-title">
        <h2 id="recent-posts-title">Recent Posts</h2>
        <div className="news-sidebar-post-list">
          {updatedRecentPosts.map((post) => {
            const content = (
              <>
                <h3>{post.title}</h3>
                <time>{post.date}</time>
                {"image" in post && post.image && (
                  <div className="news-sidebar-post-image">
                    <Image
                      alt={post.imageAlt}
                      fill
                      sizes="240px"
                      src={post.image}
                      unoptimized
                    />
                  </div>
                )}
              </>
            );

            return (
              <Link
                className="news-sidebar-post"
                href={post.href}
                key={post.title}
              >
                {content}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="news-sidebar-visitors" aria-label="Website visitors">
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
      </section>
    </aside>
  );
}
