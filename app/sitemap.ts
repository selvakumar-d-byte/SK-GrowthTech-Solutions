import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ["", "/privacy", "/terms", "/refund"].map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified: now,
  }));
}