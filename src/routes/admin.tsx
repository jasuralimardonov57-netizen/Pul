import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";

import { ThemeEditor } from "@/components/ThemeEditor";
import { settingsQuery } from "@/lib/theme-query";
import { checkAdminAccess } from "@/lib/theme.functions";

const title = "TaxtaBot — Admin sozlamalari";
const description = "TaxtaBot Mini App ranglari va doska yozuvini admin o‘zgartiradigan sahifa";

export const Route = createFileRoute("/admin")({
  validateSearch: (search: Record<string, unknown>): { t?: string } => {
    const token = search["t"];
    return typeof token === "string" && token ? { t: token } : {};
  },
  loaderDeps: ({ search }) => ({ token: search.t }),
  loader: async ({ context, deps }) => {
    const [access] = await Promise.all([
      checkAdminAccess({ data: deps.token ? { token: deps.token } : {} }),
      context.queryClient.ensureQueryData(settingsQuery),
    ]);
    return access;
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
  errorComponent: AdminLocked,
  notFoundComponent: AdminLocked,
});

function AdminPage() {
  const { allowed } = Route.useLoaderData();
  const { t: token } = Route.useSearch();
  const { data: settings } = useSuspenseQuery(settingsQuery);
  if (!allowed || !token) return <AdminLocked />;
  return <ThemeEditor initial={settings} token={token} />;
}

function AdminLocked() {
  return (
    <div className="tb-app-shell">
      <div className="tb-admin-locked">
        <h1>Bu sahifa faqat admin uchun</h1>
        <p>Sozlamalarni o‘zgartirish uchun Telegramda botga /admin deb yozing va kelgan tugmani bosing. Havola 12 soat ishlaydi.</p>
        <Link to="/">Mini appga qaytish</Link>
      </div>
    </div>
  );
}
