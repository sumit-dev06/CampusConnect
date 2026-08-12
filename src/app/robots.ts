import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://nith-campusconnect.pages.dev";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/results", "/campus", "/login", "/privacy"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
