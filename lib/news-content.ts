import sanitizeHtml from "sanitize-html";

const allowedTags = [
  "a",
  "b",
  "blockquote",
  "br",
  "div",
  "em",
  "font",
  "h1",
  "h4",
  "h5",
  "h6",
  "iframe",
  "pre",
  "h2",
  "h3",
  "img",
  "li",
  "ol",
  "p",
  "s",
  "strong",
  "u",
  "ul",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toHtml(value: string) {
  if (/<\/?(?:a|b|blockquote|br|div|em|h[1-6]|iframe|li|ol|p|pre|s|strong|u|ul)\b/i.test(value)) {
    return value;
  }
  return value
    .split(/\n\s*\n/)
    .filter((paragraph) => paragraph.length > 0)
    .map(
      (paragraph) =>
        `<p>${paragraph
          .split("\n")
          .map(escapeHtml)
          .join("<br>")}</p>`,
    )
    .join("");
}

export function sanitizeNewsHtml(value: string) {
  return sanitizeHtml(toHtml(value), {
    allowedTags,
    allowedAttributes: {
      a: ["href", "target", "rel"],
      div: ["class", "style", "align"],
      font: ["face", "size", "color"],
      h1: ["align"],
      h2: ["align"],
      h3: ["align"],
      h4: ["align"],
      h5: ["align"],
      h6: ["align"],
      p: ["align", "style"],
      img: ["src", "alt", "title", "width", "height"],
      iframe: [
        "src",
        "title",
        "allow",
        "allowfullscreen",
        "loading",
        "referrerpolicy",
      ],
    },
    allowedClasses: {
      div: ["activation-description-video"],
    },
    allowedStyles: {
      div: {
        "text-align": [/^(left|center|right|justify)$/],
      },
      p: {
        "text-align": [/^(left|center|right|justify)$/],
      },
    },
    allowedSchemesByTag: {
      iframe: ["https"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    transformTags: {
      a: sanitizeHtml.simpleTransform(
        "a",
        { rel: "noopener noreferrer" },
        true,
      ),
      iframe: (tagName, attributes) => {
        try {
          const url = new URL(attributes.src ?? "");
          const isYouTube =
            url.protocol === "https:" &&
            (
              url.hostname === "www.youtube.com" ||
              url.hostname === "youtube.com" ||
              url.hostname === "m.youtube.com" ||
              url.hostname === "youtu.be"
            );
          if (!isYouTube) {
              return { tagName: "span", attribs: {} };
          }
        } catch {
            return { tagName: "span", attribs: {} };
        }
        return { tagName, attribs: attributes };
      },
    },
  });
}

export function sanitizeNewsSection(value: unknown): unknown {
  if (!isRecord(value)) return value;

  const content = isRecord(value.content)
    ? Object.fromEntries(
        Object.entries(value.content).map(([slug, text]) => [
          slug,
          typeof text === "string" ? sanitizeNewsHtml(text) : text,
        ]),
      )
    : value.content;
  const posts = isRecord(value.posts)
    ? Object.fromEntries(
        Object.entries(value.posts).map(([slug, post]) => [
          slug,
          isRecord(post) && typeof post.content === "string"
            ? { ...post, content: sanitizeNewsHtml(post.content) }
            : post,
        ]),
      )
    : value.posts;

  return {
    ...value,
    content,
    posts,
  };
}
