"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import ActivationDescriptionEditor from "./activation-description-editor";

type ActionState = {
  error?: string;
  message?: string;
};

type SaveAction = (
  state: ActionState | undefined,
  formData: FormData,
) => Promise<ActionState | undefined>;

type UploadImageAction = (
  formData: FormData,
) => Promise<{ error?: string; path?: string }>;

type PostGalleryImage = {
  src: string;
  alt: string;
};

type Post = {
  title: string;
  date: string;
  category: string;
  image: string | null;
  alt: string;
  content: string;
  video?: string;
  galleries?: PostGalleryImage[];
};

type NewsContent = {
  content: Record<string, string>;
  posts: Record<string, Post>;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function readNewsContent(value: unknown): NewsContent {
  if (!isRecord(value)) return { content: {}, posts: {} };

  const content: Record<string, string> = {};
  if (isRecord(value.content)) {
    for (const [slug, text] of Object.entries(value.content)) {
      if (typeof text === "string") content[slug] = text;
    }
  }

  const posts: Record<string, Post> = {};
  if (isRecord(value.posts)) {
    for (const [slug, rawPost] of Object.entries(value.posts)) {
      if (!isRecord(rawPost)) continue;
      const galleries = Array.isArray(rawPost.galleries)
        ? rawPost.galleries.flatMap((image) =>
            isRecord(image) &&
            typeof image.src === "string" &&
            typeof image.alt === "string"
              ? [{ src: image.src, alt: image.alt }]
              : [],
          )
        : undefined;

      posts[slug] = {
        title: typeof rawPost.title === "string" ? rawPost.title : slug,
        date: typeof rawPost.date === "string" ? rawPost.date : "",
        category: typeof rawPost.category === "string" ? rawPost.category : "",
        image: typeof rawPost.image === "string" ? rawPost.image : null,
        alt: typeof rawPost.alt === "string" ? rawPost.alt : "",
        content: typeof rawPost.content === "string" ? rawPost.content : "",
        ...(typeof rawPost.video === "string" ? { video: rawPost.video } : {}),
        ...(galleries ? { galleries } : {}),
      };
    }
  }

  return { content, posts };
}

function normalizeYouTubeVideoUrl(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";

  try {
    const url = new URL(trimmed);
    let videoId = "";
    if (url.hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (
      url.hostname === "youtube.com" ||
      url.hostname === "www.youtube.com" ||
      url.hostname === "m.youtube.com"
    ) {
      videoId = url.pathname.startsWith("/embed/")
        ? (url.pathname.split("/")[2] ?? "")
        : (url.searchParams.get("v") ?? "");
    }
    return /^[A-Za-z0-9_-]{11}$/.test(videoId)
      ? `https://www.youtube.com/embed/${videoId}`
      : trimmed;
  } catch {
    return trimmed;
  }
}

export default function PostManager({
  value,
  action,
  newsImages,
  uploadImageAction,
}: {
  value: unknown;
  action: SaveAction;
  newsImages: string[];
  uploadImageAction: UploadImageAction;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [news, setNews] = useState(() => readNewsContent(value));
  const [editingSlug, setEditingSlug] = useState("");
  const [availableImages, setAvailableImages] = useState(newsImages);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadStatus, setUploadStatus] = useState("");
  const post = editingSlug ? news.posts[editingSlug] : undefined;

  function updatePost(changes: Partial<Post>) {
    if (!post || !editingSlug) return;
    const updatedPost = { ...post, ...changes };
    setNews((current) => ({
      ...current,
      content: { ...current.content, [editingSlug]: updatedPost.content },
      posts: { ...current.posts, [editingSlug]: updatedPost },
    }));
  }

  async function uploadImages(input: HTMLInputElement) {
    const files = Array.from(input.files ?? []);
    if (files.length === 0 || !post) return;

    setUploading(true);
    setUploadError("");
    setUploadStatus("");
    const uploadedPaths: string[] = [];

    try {
      for (const file of files) {
        const formData = new FormData();
        formData.set("file", file);
        const result = await uploadImageAction(formData);
        if (result.error) {
          setUploadError(result.error);
          break;
        }
        if (!result.path) {
          throw new Error("The image upload completed without returning a path.");
        }
        uploadedPaths.push(result.path);
      }

      if (uploadedPaths.length > 0) {
        const extraGalleryImages = uploadedPaths.slice(1).map((src) => ({
          src,
          alt: post.alt || post.title,
        }));
        updatePost({
          image: uploadedPaths[0],
          galleries: [...(post.galleries ?? []), ...extraGalleryImages],
        });
        setAvailableImages((images) => [...new Set([...images, ...uploadedPaths])]);
        setUploadStatus(`${uploadedPaths.length} image(s) uploaded.`);
      }
    } catch (error) {
      console.error("News image upload failed.", error);
      setUploadError("An image could not be uploaded. Please try again.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  function removeGalleryImage(index: number) {
    if (!post) return;
    updatePost({
      galleries: (post.galleries ?? []).filter((_, imageIndex) => imageIndex !== index),
    });
  }

  return (
    <section className={`post-manager${post ? " post-manager--editing" : ""}`}>
      <header className="post-manager-heading">
        <div>
          <p className="dashboard-eyebrow">Website section</p>
          <h1>{post ? "Edit Post" : "Posts"}</h1>
        </div>
        {post && (
          <button
            className="post-back-button"
            onClick={() => setEditingSlug("")}
            type="button"
          >
            Back to Posts
          </button>
        )}
      </header>

      {post && editingSlug ? (
        <form action={formAction} className="post-edit-form">
          <input name="newsJson" type="hidden" value={JSON.stringify(news)} />
          <div className="post-edit-layout">
            <div className="post-edit-main">
              <label className="post-edit-field">
                Title *
                <input
                  onChange={(event) => updatePost({ title: event.target.value })}
                  required
                  value={post.title}
                />
              </label>
              <div className="post-content-field">
                <span>Content</span>
                <ActivationDescriptionEditor
                  onChange={(content) => updatePost({ content })}
                  value={post.content}
                  existingVideoUrl={post.video}
                />
              </div>
            </div>

            <aside className="post-edit-sidebar">
              <label className="post-edit-field post-image-upload">
                Upload New Images
                <input
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  disabled={uploading}
                  multiple
                  onChange={(event) => void uploadImages(event.currentTarget)}
                  type="file"
                />
              </label>
              <p className="post-image-count">
                {(post.image ? 1 : 0) + (post.galleries?.length ?? 0)} image(s) selected
              </p>

              <div className="post-image-previews">
                {post.image && (
                  <div className="post-image-preview">
                    <Image
                      alt={post.alt || post.title}
                      fill
                      sizes="120px"
                      src={post.image}
                      unoptimized
                    />
                    <button
                      aria-label="Remove main post image"
                      onClick={() => updatePost({ image: null })}
                      type="button"
                    >
                      ×
                    </button>
                  </div>
                )}
                {post.galleries?.map((image, index) => (
                  <div className="post-image-preview" key={`${image.src}-${index}`}>
                    <Image
                      alt={image.alt}
                      fill
                      sizes="120px"
                      src={image.src}
                      unoptimized
                    />
                    <button
                      aria-label={`Remove post image ${index + 1}`}
                      onClick={() => removeGalleryImage(index)}
                      type="button"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {uploading && <p className="post-upload-feedback">Uploading images…</p>}
              {uploadError && (
                <p className="post-upload-feedback post-upload-feedback--error" role="alert">
                  {uploadError}
                </p>
              )}
              {uploadStatus && (
                <p className="post-upload-feedback" role="status">{uploadStatus}</p>
              )}

              <label className="post-edit-field">
                Category
                <input
                  onChange={(event) => updatePost({ category: event.target.value })}
                  value={post.category}
                />
              </label>

              <details className="post-extra-fields">
                <summary>More post details</summary>
                <label className="post-edit-field">
                  Date
                  <input
                    onChange={(event) => updatePost({ date: event.target.value })}
                    value={post.date}
                  />
                </label>
                <label className="post-edit-field">
                  Image description
                  <input
                    onChange={(event) => updatePost({ alt: event.target.value })}
                    value={post.alt}
                  />
                </label>
                <label className="post-edit-field">
                  Video URL
                  <input
                    onChange={(event) =>
                      updatePost({
                        video: normalizeYouTubeVideoUrl(event.target.value),
                      })
                    }
                    value={post.video ?? ""}
                  />
                </label>
                <label className="post-edit-field">
                  Choose an existing image
                  <select
                    onChange={(event) =>
                      updatePost({ image: event.target.value || null })
                    }
                    value={availableImages.includes(post.image ?? "") ? post.image ?? "" : ""}
                  >
                    <option value="">Select an image</option>
                    {availableImages.map((image) => (
                      <option key={image} value={image}>{image}</option>
                    ))}
                  </select>
                </label>
                <label className="post-edit-field">
                  Or enter an image URL
                  <input
                    onChange={(event) =>
                      updatePost({ image: event.target.value || null })
                    }
                    value={post.image ?? ""}
                  />
                </label>
              </details>

              <button
                className="post-update-button"
                disabled={pending || uploading}
                type="submit"
              >
                {pending ? "Updating..." : "Update Listing"}
              </button>
            </aside>
          </div>
          {state?.error && (
            <p className="post-save-feedback post-save-feedback--error" role="alert">
              {state.error}
            </p>
          )}
          {state?.message && (
            <p className="post-save-feedback" role="status">{state.message}</p>
          )}
        </form>
      ) : (
        <div className="post-list-grid">
          {Object.entries(news.posts).map(([slug, item]) => (
            <article className="post-list-card" key={slug}>
              <div className="post-list-image">
                {item.image ? (
                  <Image
                    alt={item.alt || item.title}
                    fill
                    sizes="(max-width: 700px) 100vw, 260px"
                    src={item.image}
                    unoptimized
                  />
                ) : (
                  <span>No image</span>
                )}
              </div>
              <div className="post-list-card-content">
                <h2>{item.title}</h2>
                <p>{item.category}{item.date ? ` · ${item.date}` : ""}</p>
                <button
                  className="post-edit-button"
                  onClick={() => setEditingSlug(slug)}
                  type="button"
                >
                  Edit Post
                </button>
              </div>
            </article>
          ))}
          {Object.keys(news.posts).length === 0 && (
            <p className="post-list-empty">No posts are available to edit.</p>
          )}
        </div>
      )}
    </section>
  );
}
