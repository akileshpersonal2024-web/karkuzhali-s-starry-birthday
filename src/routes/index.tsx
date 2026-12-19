import { createFileRoute } from "@tanstack/react-router";

import { Journey } from "@/components/birthday/Journey";
import { FROM_NAME, HER_NAME } from "@/lib/birthday";

const TITLE = `Happy Birthday, ${HER_NAME}`;
const DESCRIPTION = `A little world between the stars, made for ${HER_NAME} by ${FROM_NAME}. It opens at midnight on her birthday.`;

export const Route = createFileRoute("/")({
  // ?preview=<secret code> skips the countdown; see PREVIEW_CODE in src/lib/birthday.ts.
  validateSearch: (search: Record<string, unknown>): { preview?: string } => {
    const preview = search["preview"];
    return typeof preview === "string" && preview ? { preview } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { preview } = Route.useSearch();
  return <Journey {...(preview ? { previewCode: preview } : {})} />;
}
