import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
      images: [
        `${SITE_URL}/media/daria-portrait.jpg`,
        `${SITE_URL}/media/daria-djanemag.jpg`,
        `${SITE_URL}/media/daria-live.jpg`,
        `${SITE_URL}/media/gitex-together.jpg`,
      ],
      videos: [
        {
          title: "DJ Darya at GITEX Global TechCation",
          thumbnail_loc: `${SITE_URL}/media/posters/3.jpg`,
          description: "DJ Darya on the decks at the GITEX Global TechCation booth in Dubai.",
          content_loc: `${SITE_URL}/media/3.mp4`,
        },
      ],
    },
  ];
}
