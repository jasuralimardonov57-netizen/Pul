import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, type ErrorComponentProps } from "@tanstack/react-router";

import { TaxtaApp } from "@/components/TaxtaApp";
import { themeCss } from "@/lib/theme";
import { settingsQuery } from "@/lib/theme-query";

const title = "TaxtaBot — Hamkorlik taxtalari";
const description = "TaxtaBot — Telegram uchun hamkorlik taxtalari Mini App";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery),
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
  component: Home,
  // The app still opens in its built-in colours when the saved ones cannot be loaded.
  errorComponent: HomeError,
  notFoundComponent: HomeFallback,
});

function Home() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  return (
    <>
      <style>{themeCss(settings.theme)}</style>
      <TaxtaApp boardCaption={settings.boardCaption} />
    </>
  );
}

function HomeError({ error }: ErrorComponentProps) {
  console.error(error);
  return <TaxtaApp />;
}

function HomeFallback() {
  return <TaxtaApp />;
}
