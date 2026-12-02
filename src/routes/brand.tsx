import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceManager } from "@/components/workspace-manager";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/brand")({
  head: () =>
    pageHead(
      "BK ब्रांड मैनेजर",
      "BK Brand के प्रोडक्ट आइडिया, रिसर्च, मार्केटिंग योजनाएँ, खर्च और प्रोजेक्ट प्रगति।",
    ),
  component: () => <WorkspaceManager brand />,
});
