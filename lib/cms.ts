import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import cmsContent from "../cms-content.json";
import newsContentFallback from "../app/news-content.json";
import {
  newsGalleries,
  newsPosts,
  newsVideos,
} from "../app/news-data";
import {
  activations,
  donors,
} from "../app/activations/data";
import { sanitizeNewsHtml } from "./news-content";
import type { QsoLogsContent } from "./qso-logs";

export type CmsContent = typeof cmsContent & {
  home: typeof cmsContent.home;
  profile: typeof cmsContent.profile;
  news: {
    content: Record<string, string>;
    posts: Record<string, {
      title: string;
      date: string;
      category: string;
      image: string | null;
      alt: string;
      content: string;
      video?: string;
      galleries?: { src: string; alt: string }[];
    }>;
  };
  activations: {
    title: string;
    donors: Record<string, { callsign: string; name: string; date: string }>;
    records: Record<string, {
      slug?: string;
      callsign?: string;
      image?: string;
      images?: string[];
      alt?: string;
      location?: string;
      dates?: string;
      operator?: string;
      dxcc?: string;
      contacts?: string;
      summary?: string;
      notes?: string[];
      qslNotes?: string[];
      descriptionHtml?: string;
      coordinates?: { latitude: number; longitude: number } | null;
      featured?: boolean;
    }>;
  };
  qsl: {
    title: string;
    cards: Record<string, { callsign: string; date: string; src: string; alt: string }>;
  };
  qsoLogs: QsoLogsContent;
};

export async function readCmsContent(): Promise<CmsContent> {
  const filePath = path.join(process.cwd(), "cms-content.json");
  const raw = await fs.readFile(filePath, "utf8");
  const saved = JSON.parse(raw) as CmsContent;
  const savedNews = saved.news ?? { content: {}, posts: {} };
  const savedActivations = saved.activations ?? {
    title: "DX Activations",
    donors: {},
    records: {},
  };
  const savedQsoLogs = saved.qsoLogs ?? { records: [] };

  const fallbackPosts = Object.fromEntries(
    newsPosts.map((post) => [
      post.slug,
      {
        title: post.title,
        date: post.date,
        category: post.category,
        image: post.image,
        alt: post.alt,
        content:
          savedNews.content[post.slug] ??
          newsContentFallback[post.slug as keyof typeof newsContentFallback] ??
          "",
        video: newsVideos[post.slug],
        galleries: newsGalleries[post.slug]
          ? [...newsGalleries[post.slug]]
          : undefined,
      },
    ]),
  );

  const posts = Object.fromEntries(
    Object.entries(fallbackPosts).map(([slug, fallback]) => {
      const post = {
        ...fallback,
        ...(savedNews.posts?.[slug] ?? {}),
      };
      return [slug, { ...post, content: sanitizeNewsHtml(post.content) }];
    }),
  );

  const fallbackActivationRecords = Object.fromEntries(
    activations.map((activation) => [
      activation.slug,
      {
        slug: activation.slug,
        callsign: activation.callsign,
        image: activation.image,
        alt: activation.alt,
        location: activation.location,
        dates: activation.dates,
        operator: activation.operator,
        dxcc: activation.dxcc,
        contacts: activation.contacts,
        summary: activation.summary,
        notes: [...activation.notes],
        qslNotes: [...activation.qslNotes],
        descriptionHtml: activation.descriptionHtml,
        coordinates: activation.coordinates,
        featured: activation.featured,
      },
    ]),
  );

  const activationRecords = Object.fromEntries(
    Object.entries(fallbackActivationRecords).map(([slug, fallback]) => [
      slug,
      {
        ...fallback,
        ...(savedActivations.records?.[slug] ?? {}),
      },
    ]),
  );

  const fallbackDonors = Object.fromEntries(
    donors.map((donor) => [donor.callsign, { ...donor }]),
  );

  return {
    ...saved,
    news: {
      content: {
        ...newsContentFallback,
        ...savedNews.content,
      },
      posts: posts as CmsContent["news"]["posts"],
    },
    activations: {
      ...savedActivations,
      donors:
        Object.keys(savedActivations.donors ?? {}).length > 0
          ? savedActivations.donors
          : (fallbackDonors as CmsContent["activations"]["donors"]),
      records:
        activationRecords as CmsContent["activations"]["records"],
    },
    qsoLogs: savedQsoLogs,
  };
}

export async function writeCmsSection(
  section: "home" | "profile" | "news" | "activations" | "qsl" | "qsoLogs",
  value: unknown,
) {
  const filePath = path.join(process.cwd(), "cms-content.json");
  const content = await readCmsContent();
  const nextContent = {
    ...content,
    [section]: value,
  };
  await fs.writeFile(filePath, JSON.stringify(nextContent, null, 2) + "\n", "utf8");
}

export async function listNewsImages(): Promise<string[]> {
  const directory = path.join(process.cwd(), "public", "images", "news");
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && /\.(avif|gif|jpe?g|png|webp)$/i.test(entry.name))
    .map((entry) => `/images/news/${entry.name}`)
    .sort((a, b) => a.localeCompare(b));
}

export async function listActivationImages(): Promise<string[]> {
  const directory = path.join(process.cwd(), "public", "images", "activations");
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && /\.(avif|gif|jpe?g|png|webp)$/i.test(entry.name))
    .map((entry) => `/images/activations/${entry.name}`)
    .sort((a, b) => a.localeCompare(b));
}
