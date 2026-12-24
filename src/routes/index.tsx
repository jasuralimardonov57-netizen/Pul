import { createFileRoute } from "@tanstack/react-router";

import { TaxtaApp } from "@/components/TaxtaApp";

const title = "TaxtaBot — Hamkorlik taxtalari";
const description = "TaxtaBot — Telegram uchun hamkorlik taxtalari Mini App";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TaxtaApp,
});
