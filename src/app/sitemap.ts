import type { MetadataRoute } from "next";
import { origin, pages } from "./site";
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.keys(pages).map((path) => ({
    url: origin + path,
    ...(path === "/about" ? { images: [origin + "/rikesh.webp"] } : {}),
  }));
}
