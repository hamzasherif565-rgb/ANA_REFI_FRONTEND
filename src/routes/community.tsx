import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { VolunteerSection } from "@/components/volunteers/VolunteerSection";
import { CommunityFeed } from "@/components/CommunityFeed";
export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Community — ANA Refi" },
      {
        name: "description",
        content:
          "Meet the artisans, hosts, and travelers who make ANA Refi's rural Egypt come alive.",
      },
      { property: "og:title", content: "Community — ANA Refi" },
      {
        property: "og:description",
        content: "Meet the artisans, hosts, and travelers of rural Egypt.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommunityPage,
});


function CommunityPage() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-24 sm:px-6 md:pb-10">
      <header className="mb-8 flex items-center gap-3">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-soft">
          <Users className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-foreground sm:text-3xl">{t("community.title")}</h1>
          <p className="text-sm text-muted-foreground">{t("community.subtitle")}</p>
        </div>
      </header>
      <CommunityFeed />
      <VolunteerSection />
    </div>
  );
}
