import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { WorkHome } from "@/components/work-home";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Alfie Insurance AI | Operations Workspace" },
      {
        name: "description",
        content: "Your AI-native workspace for insurance operations, analysis, and execution.",
      },
      { property: "og:title", content: "Alfie Insurance AI" },
      {
        property: "og:description",
        content: "Understand, analyze, and act across your insurance operations with Alfie.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <AppShell>
      <WorkHome />
    </AppShell>
  );
}
